import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();

describe('Dashboard Counts & Audit History Preservation', () => {
  let adminToken = '';
  let operator1Id = '';
  const auditOrderNumber = `WO-AUDIT-${Date.now()}`;

  beforeAll(async () => {
    const [adminRes, opRes] = await Promise.all([
      request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'Admin@123' }),
      request(app)
        .post('/api/auth/login')
        .send({ username: 'operator1', password: 'Operator@123' }),
    ]);
    adminToken = adminRes.body.data.token;
    operator1Id = opRes.body.data.user.id;
  });

  afterAll(async () => {
    await prisma.activityLog.deleteMany({
      where: { orderNumber: auditOrderNumber },
    });
    await prisma.workOrder.deleteMany({
      where: { orderNumber: auditOrderNumber },
    });
    await prisma.$disconnect();
  });

  it('returns accurate dashboard counts matching database state', async () => {
    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(dashRes.status).toBe(200);
    const { total, pending, inProgress, completed, overdue } = dashRes.body.data;
    expect(total).toBe(pending + inProgress + completed);
    expect(total).toBeGreaterThanOrEqual(15);
    expect(overdue).toBeGreaterThanOrEqual(1);
  });

  it('preserves activity audit history even after a work order is deleted', async () => {
    const createRes = await request(app)
      .post('/api/work-orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        orderNumber: auditOrderNumber,
        title: 'Audit Trail Verification Order',
        description: 'Created and deleted to verify audit preservation',
        priority: 'Medium',
        dueDate: '2026-12-28',
        assignedToId: operator1Id,
      });

    expect(createRes.status).toBe(201);
    const orderId = createRes.body.data.id;

    const deleteRes = await request(app)
      .delete(`/api/work-orders/${orderId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteRes.status).toBe(200);

    const activityRes = await request(app)
      .get('/api/activity')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(activityRes.status).toBe(200);
    expect(activityRes.body.data.length).toBeLessThanOrEqual(10);
    expect(activityRes.body.pagination).toMatchObject({
      page: 1,
      limit: 10,
    });
    expect(activityRes.body.pagination.total).toBeGreaterThanOrEqual(2);

    const relatedEntries = activityRes.body.data.filter(
      (entry: { orderNumber: string }) => entry.orderNumber === auditOrderNumber
    );

    expect(relatedEntries.length).toBe(2);
    expect(relatedEntries.map((e: { action: string }) => e.action)).toEqual([
      'DELETED',
      'CREATED',
    ]);
    for (const entry of relatedEntries) {
      expect(entry.workOrderId).toBeNull();
      expect(entry.actorName).toBeTruthy();
      expect(entry.createdAt).toBeTruthy();
    }
  });
});
