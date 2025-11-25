const request = require('supertest');
const express = require('express');
const userRoutes = require('../../routes/userRoutes');
const productRoutes = require('../../routes/productRoutes');
const categoryRoutes = require('../../routes/categoryRoutes');

// Mock database connection
jest.mock('../../config/db', () => ({
  __esModule: true,
  default: jest.fn()
}));

// Mock models
jest.mock('../../models/userModel', () => ({
  findByEmail: jest.fn(),
  createUser: jest.fn(),
  getAllUser: jest.fn()
}));

jest.mock('../../models/productModel', () => ({
  getAll: jest.fn(),
  getById: jest.fn(),
  getNew: jest.fn()
}));

jest.mock('../../models/categoryModel', () => ({
  getAllCategories: jest.fn()
}));

const app = express();
app.use(express.json());
app.use('/api/user', userRoutes);
app.use('/api/product', productRoutes);
app.use('/api/category', categoryRoutes);

describe('API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('User API', () => {
    test('POST /api/user/register - should register a new user', async () => {
      const userModel = require('../../models/userModel');
      const { hashPassword } = require('../../utils/hash');

      userModel.findByEmail.mockResolvedValue(null);
      jest.spyOn(require('../../utils/hash'), 'hashPassword').mockResolvedValue('hashedpassword');
      userModel.createUser.mockResolvedValue();

      const response = await request(app)
        .post('/api/user/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(201);
      expect(response.body.msg).toBe('Register successful!');
    });

    test('POST /api/user/login - should login with valid credentials', async () => {
      const userModel = require('../../models/userModel');
      const { comparePassword } = require('../../utils/hash');
      const jwt = require('jsonwebtoken');

      const mockUser = {
        UserID: 1,
        Email: 'test@example.com',
        PasswordHash: 'hashedpassword',
        Role: 'user'
      };

      userModel.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(require('../../utils/hash'), 'comparePassword').mockResolvedValue(true);
      jest.spyOn(jwt, 'sign').mockReturnValue('mocktoken');

      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.msg).toBe('Login successful!');
      expect(response.body.token).toBeDefined();
    });

    test('GET /api/user - should get all users', async () => {
      const userModel = require('../../models/userModel');
      const mockUsers = [
        { UserID: 1, Email: 'user1@example.com' },
        { UserID: 2, Email: 'user2@example.com' }
      ];

      userModel.getAllUser.mockResolvedValue(mockUsers);

      const response = await request(app)
        .get('/api/user');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Product API', () => {
    test('GET /api/product - should get products with pagination', async () => {
      const productModel = require('../../models/productModel');
      const mockData = {
        data: [
          { ProductID: 1, pName: 'Product 1' },
          { ProductID: 2, pName: 'Product 2' }
        ],
        total: 2
      };

      productModel.getAll.mockResolvedValue(mockData);

      const response = await request(app)
        .get('/api/product?page=1&limit=8');

      expect(response.status).toBe(200);
      expect(response.body.data).toBeDefined();
      expect(response.body.total).toBe(2);
      expect(response.body.currentPage).toBe(1);
    });
  });

  describe('Category API', () => {
    test('GET /api/category - should get all categories', async () => {
      const categoryModel = require('../../models/categoryModel');
      const mockCategories = [
        { CategoryID: 1, CategoryName: 'Category 1' },
        { CategoryID: 2, CategoryName: 'Category 2' }
      ];

      categoryModel.getAllCategories.mockResolvedValue(mockCategories);

      const response = await request(app)
        .get('/api/category');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});

