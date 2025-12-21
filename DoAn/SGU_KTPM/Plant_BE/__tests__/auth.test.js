const request = require('supertest');
const express = require('express');
const userRoutes = require('../routes/userRoutes');
const userModel = require('../models/userModel');
const { hashPassword } = require('../utils/hash');
const jwt = require('jsonwebtoken');

// Mock the models
jest.mock('../models/userModel');
jest.mock('../utils/hash');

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
      
      // Mock bcrypt comparePassword to return true
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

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
      
      // Verify token is valid
      const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET || 'secretkey');
      expect(decoded).toHaveProperty('id', 1);
      expect(decoded).toHaveProperty('email', 'test@example.com');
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
      
      // Mock bcrypt comparePassword to return false
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('msg', 'Invalid email or password');
      expect(response.body).not.toHaveProperty('token');
    });
  });
});
