const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server'); // if server exports app, or require the Express app

// NOTE: For isolated tests use a separate test DB or in-memory MongoDB (mongodb-memory-server recommended).
describe('Auth', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost/todo-test');
  });
  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  test('register + login flow', async () => {
    const agent = request.agent(app);
    // register
    await agent.post('/register').send({ username: 'alice', password: 'pass123' }).expect(302);
    // access protected route
    const res = await agent.get('/tasks').expect(200);
    expect(res.text).toContain('Todo App');
  });
});