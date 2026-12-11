import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();

describe('Authentication & Role-Based Access Control', () => {
  let operatorToken = '';
  let sampleOrderId = '';

  beforeAll(async () => {
    const opLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'operator1', password: 'Operator@123' });
    operatorToken = opLogin.body.data.token;

    const existingOrder = await prisma.workOrder.findFirst({ select: { id: true } });
    sampleOrderId = existingOrder?.id ?? '';
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('authenticates seeded Admin and Operator accounts with valid JWTs', async () => {
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'Admin@123' });

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.success).toBe(true);
    expect(adminRes.body.data.token).toBeTruthy();
    expect(adminRes.body.data.user.role).toBe('ADMIN');

    const opRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'operator1', password: 'Operator@123' });

    expect(opRes.status).toBe(200);
    expect(opRes.body.data.user.role).toBe('OPERATOR');
  });

  it('rejects invalid credentials with 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'WrongPassword!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const [ordersRes, dashRes, activityRes] = await Promise.all([
      request(app).get('/api/work-orders'),
      request(app).get('/api/dashboard'),
      request(app).get('/api/activity'),
    ]);

    expect(ordersRes.status).toBe(401);
    expect(dashRes.status).toBe(401);
    expect(activityRes.status).toBe(401);
  });

  it('rejects Operator access to Admin-only endpoints with 403 Forbidden', async () => {
    const [createRes, activityRes, deleteRes] = await Promise.all([
      request(app)
        .post('/api/work-orders')
        .set('Authorization', `Bearer ${operatorToken}`)
        .send({
          orderNumber: 'WO-TEST-403',
          title: 'Unauthorized Create',
          description: 'Should be rejected',
          priority: 'High',
          dueDate: '2026-12-30',
        }),
      request(app)
        .get('/api/activity')
        .set('Authorization', `Bearer ${operatorToken}`),
      request(app)
        .delete(`/api/work-orders/${sampleOrderId}`)
        .set('Authorization', `Bearer ${operatorToken}`),
    ]);

    expect(createRes.status).toBe(403);
    expect(activityRes.status).toBe(403);
    expect(deleteRes.status).toBe(403);
  });
});
