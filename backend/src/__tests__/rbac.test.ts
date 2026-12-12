import request from 'supertest';
const app = require('./rbac-app');

describe('RBAC Middleware', () => {
  it('should deny unauthenticated requests', async () => {
    const response = await request(app).get('/api/admin');
    expect(response.status).toBe(401);
  });
});
