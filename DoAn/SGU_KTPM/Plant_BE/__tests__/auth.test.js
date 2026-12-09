const request = require('supertest');
const express = require('express');
const userRoutes = require('../routes/userRoutes');
const userModel = require('../models/userModel');
const jwt = require('jsonwebtoken');

// Mock the boundary dependencies. Mock comparePassword explicitly: auto-mocking
// utils/hash would make comparePassword return undefined and break the login
// success path while making the failure path pass for the wrong reason.
jest.mock('../models/userModel');
jest.mock('../utils/hash', () => ({
  hashPassword: jest.fn(),
  comparePassword: jest.fn()
}));

const { comparePassword, hashPassword } = require('../utils/hash');

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/api/user', userRoutes);

describe('Authentication Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/user/login - Login successful', () => {
    it('should login successfully with correct credentials', async () => {
      // Mock data
      const mockUser = {
        UserID: 1,
        Name: 'Test User',
        Email: 'test@example.com',
        PasswordHash: '$2b$10$hashedpassword',
        Role: 'User'
      };

      // Mock functions
      userModel.findByEmail.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(true);

      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: 'test@example.com',
          password: 'correctpassword'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('msg', 'Login successful!');
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('role', 'User');
      
      expect(comparePassword).toHaveBeenCalledWith('correctpassword', mockUser.PasswordHash);

      // Verify token is valid and signed with the same secret as the controller
      const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET);
      expect(decoded).toHaveProperty('id', 1);
      expect(decoded).toHaveProperty('email', 'test@example.com');
      expect(decoded).toHaveProperty('role', 'User');
    });
  });

  describe('POST /api/user/login - Login failed with invalid credentials', () => {
    it('should fail login with incorrect password', async () => {
      // Mock data
      const mockUser = {
        UserID: 1,
        Name: 'Test User',
        Email: 'test@example.com',
        PasswordHash: '$2b$10$hashedpassword',
        Role: 'User'
      };

      // Mock functions
      userModel.findByEmail.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(false);

      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('msg', 'Invalid email or password');
      expect(response.body).not.toHaveProperty('token');
      expect(comparePassword).toHaveBeenCalledWith('wrongpassword', mockUser.PasswordHash);
    });
  });

  describe('POST /api/user/login - Unknown email', () => {
    it('should reject login without checking a password when the email does not exist', async () => {
      userModel.findByEmail.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/user/login')
        .send({ email: 'unknown@example.com', password: 'anything' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('msg', 'Invalid email or password');
      expect(comparePassword).not.toHaveBeenCalled();
    });
  });


describe('Register', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should register a new user and store a hashed password', async () => {
    userModel.findByEmail.mockResolvedValue(null);
    userModel.createUser.mockResolvedValue(1);
    hashPassword.mockResolvedValue('hashed-secret');

    const response = await request(app)
      .post('/api/user/register')
      .send({ name: 'Anh Bon', email: 'new@example.com', password: '123456' });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('msg', 'Register successful!');
    expect(hashPassword).toHaveBeenCalledWith('123456');
    expect(userModel.createUser).toHaveBeenCalledWith({
      name: 'Anh Bon',
      email: 'new@example.com',
      passwordHash: 'hashed-secret'
    });
  });

  it('should reject a duplicate email without creating a user', async () => {
    userModel.findByEmail.mockResolvedValue({ UserID: 1, Email: 'dup@example.com' });

    const response = await request(app)
      .post('/api/user/register')
      .send({ name: 'Anh Bon', email: 'dup@example.com', password: '123456' });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('msg', 'email has existed');
    expect(userModel.createUser).not.toHaveBeenCalled();
    expect(hashPassword).not.toHaveBeenCalled();
  });
});});
