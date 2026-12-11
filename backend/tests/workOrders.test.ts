import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();

describe('Work Orders Validation, Scoping & Status Transitions', () => {
  let adminToken = '';
  let operator1Token = '';
  let operator2Token = '';
  let operator1Id = '';
  let createdOrderId = '';
  const testOrderNumber = `WO-TEST-${Date.now()}`;

  beforeAll(async () => {
    const [adminRes, op1Res, op2Res] = await Promise.all([
      request(app).post('/api/auth/login').send({ username: 'admin', password: 'Admin@123' }),
      request(app)
        .post('/api/auth/login')
        .send({ username: 'operator1', password: 'Operator@123' }),
      request(app)
        .post('/api/auth/login')
        .send({ username: 'operator2', password: 'Operator@123' }),
    ]);

    adminToken = adminRes.body.data.token;
    operator1Token = op1Res.body.data.token;
    operator2Token = op2Res.body.data.token;
    operator1Id = op1Res.body.data.user.id;
  });

  afterAll(async () => {
    if (createdOrderId) {
      await prisma.activityLog.deleteMany({
        where: { orderNumber: testOrderNumber },
      });
      await prisma.workOrder.deleteMany({
        where: { id: createdOrderId },
      });
    }
    await prisma.$disconnect();
  });

  it('validates required fields and rejects invalid due dates with 400', async () => {
    const invalidDateRes = await request(app)
      .post('/api/work-orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        orderNumber: 'WO-INVALID-DATE',
        title: 'Invalid Date Order',
        description: 'Testing invalid calendar date',
        priority: 'High',
        dueDate: '2026-02-31',
        assignedToId: operator1Id,
      });

    expect(invalidDateRes.status).toBe(400);

    const missingOperatorRes = await request(app)
      .post('/api/work-orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        orderNumber: 'WO-NO-OP',
        title: 'Unassigned Order Attempt',
        priority: 'High',
        dueDate: '2026-12-25',
      });

    expect(missingOperatorRes.status).toBe(400);

    const missingFieldsRes = await request(app)
      .post('/api/work-orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        orderNumber: '',
        title: 'A',
      });

    expect(missingFieldsRes.status).toBe(400);
  });

  it('creates a work order and prevents duplicate order numbers with 409', async () => {
    const createRes = await request(app)
      .post('/api/work-orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        orderNumber: testOrderNumber,
        title: 'Automated Test Hydraulic Check',
        description: 'Verify valve seal integrity under pressure',
        priority: 'High',
        dueDate: '2026-12-25',
        assignedToId: operator1Id,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.orderNumber).toBe(testOrderNumber);
    expect(createRes.body.data.status).toBe('Pending');
    createdOrderId = createRes.body.data.id;

    const duplicateRes = await request(app)
      .post('/api/work-orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        orderNumber: testOrderNumber,
        title: 'Duplicate Order Attempt',
        description: 'Should fail with 409 Conflict',
        priority: 'Low',
        dueDate: '2026-12-26',
        assignedToId: operator1Id,
      });

    expect(duplicateRes.status).toBe(409);
  });

  it('scopes list results to assigned operator and enforces pagination', async () => {
    const res = await request(app)
      .get('/api/work-orders?page=1&limit=5')
      .set('Authorization', `Bearer ${operator1Token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.pagination.limit).toBe(5);
    expect(res.body.data.items.length).toBeLessThanOrEqual(5);
    for (const item of res.body.data.items) {
      expect(item.assignedToId).toBe(operator1Id);
    }
  });

  it('blocks non-assigned operators and non-status edits by operators with 403', async () => {
    const otherOperatorRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${operator2Token}`)
      .send({ status: 'In Progress' });

    expect(otherOperatorRes.status).toBe(403);

    const editTitleRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${operator1Token}`)
      .send({ title: 'Attempted Tamper', status: 'In Progress' });

    expect(editTitleRes.status).toBe(403);
  });

  it('enforces linear status transitions Pending -> In Progress -> Completed', async () => {
    // Skip Pending -> Completed should fail
    const skipRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${operator1Token}`)
      .send({ status: 'Completed' });
    expect(skipRes.status).toBe(400);

    // Valid: Pending -> In Progress
    const inProgressRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${operator1Token}`)
      .send({ status: 'In Progress' });
    expect(inProgressRes.status).toBe(200);
    expect(inProgressRes.body.data.status).toBe('In Progress');

    // Backward: In Progress -> Pending should fail
    const backwardRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${operator1Token}`)
      .send({ status: 'Pending' });
    expect(backwardRes.status).toBe(400);

    // Valid: In Progress -> Completed
    const completedRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${operator1Token}`)
      .send({ status: 'Completed' });
    expect(completedRes.status).toBe(200);
    expect(completedRes.body.data.status).toBe('Completed');

    // Backward from Completed should fail
    const reopenRes = await request(app)
      .patch(`/api/work-orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'In Progress' });
    expect(reopenRes.status).toBe(400);
  });
});
