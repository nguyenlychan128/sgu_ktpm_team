const request = require('supertest');
const express = require('express');
const orderRoutes = require('../routes/orderRoutes');
const orderModel = require('../models/orderModel');
const { generateTestToken } = require('../__tests__/helpers/testHelper');

// Model được mock: test kiểm tra controller/route, không gọi DB thật.
jest.mock('../models/orderModel');

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/api/orders', orderRoutes);

describe('Order Management Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/orders - Place order', () => {
    const token = generateTestToken({ id: 1, email: 'test@example.com', role: 'User' });
    const baseOrder = {
      items: [
        { productId: 1, quantity: 2, unitPrice: 100000 },
        { productId: 2, quantity: 1, unitPrice: 150000 }
      ],
      // Client có thể gửi sai/lừa totalAmount; backend phải tự tính lại.
      totalAmount: 1,
      customerName: 'Test Customer',
      phoneNumber: '0123456789',
      address: '123 Test Street, Test City'
    };

    it('should recompute total from items and call the atomic model', async () => {
      orderModel.placeOrderAtomic.mockResolvedValue(101);

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(baseOrder);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('orderId', 101);
      expect(orderModel.placeOrderAtomic).toHaveBeenCalledWith({
        userId: 1,
        items: [
          { productId: 1, quantity: 2, unitPrice: 100000 },
          { productId: 2, quantity: 1, unitPrice: 150000 }
        ],
        totalAmount: 350000,
        customerName: 'Test Customer',
        phoneNumber: '0123456789',
        address: '123 Test Street, Test City'
      });
    });

    it.each([
      [{ items: undefined }, 'Items must be a non-empty array'],
      [{ items: [] }, 'Items must be a non-empty array'],
      [{ items: [{ productId: 0, quantity: 1, unitPrice: 10 }] }, 'Invalid productId'],
      [{ items: [{ productId: 1, quantity: -1, unitPrice: 10 }] }, 'Quantity must be a positive integer'],
      [{ items: [{ productId: 1, quantity: 1.5, unitPrice: 10 }] }, 'Quantity must be a positive integer'],
      [{ items: [{ productId: 1, quantity: 1, unitPrice: -5 }] }, 'Invalid unitPrice']
    ])('should reject invalid payload %p with 400', async (extra, msg) => {
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...baseOrder, ...extra });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('msg', msg);
      expect(orderModel.placeOrderAtomic).not.toHaveBeenCalled();
    });

    it('should return 400 when stock is insufficient', async () => {
      const err = new Error('Product 1 does not have enough stock');
      err.code = 'INSUFFICIENT_STOCK';
      orderModel.placeOrderAtomic.mockRejectedValue(err);

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(baseOrder);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('msg', err.message);
    });

    it('should return 500 when the model throws an unexpected error', async () => {
      orderModel.placeOrderAtomic.mockRejectedValue(new Error('DB down'));
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(baseOrder);
      expect(response.status).toBe(500);
    });
  });

  describe('GET /api/order/my-orders - Get user orders', () => {
    it('should retrieve orders for authenticated user', async () => {
      const token = generateTestToken({ id: 1, email: 'test@example.com', role: 'User' });
      
      const mockOrders = {
        data: [
          {
            OrderID: 1,
            TotalAmount: 350000,
            Status: 'Pending',
            CustomerName: 'Test Customer',
            OrderDate: '2025-12-20'
          },
          {
            OrderID: 2,
            TotalAmount: 200000,
            Status: 'Delivered',
            CustomerName: 'Test Customer',
            OrderDate: '2025-12-19'
          }
        ],
        total: 2
      };

      // Mock get orders by user
      orderModel.getOrdersByUser.mockResolvedValue(mockOrders);

      const response = await request(app)
        .get('/api/orders/my-orders')
        .set('Authorization', `Bearer ${token}`)
        .query({ page: 1, limit: 2, status: 'All' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveLength(2);
      expect(response.body).toHaveProperty('total', 2);
      expect(response.body).toHaveProperty('currentPage', 1);
      expect(response.body).toHaveProperty('totalPages', 1);
      
      // Verify the function was called with correct parameters
      expect(orderModel.getOrdersByUser).toHaveBeenCalledWith(1, {
        offset: 0,
        limit: 2,
        status: 'All'
      });
    });
  });

  describe('Authentication boundary - protected order routes', () => {
    it('should reject a request with no token (401) and never touch the model', async () => {
      const response = await request(app).get('/api/orders/my-orders');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('msg', 'No token, authorization denied');
      expect(orderModel.getOrdersByUser).not.toHaveBeenCalled();
    });

    it('should reject a malformed/unsigned token (403)', async () => {
      const response = await request(app)
        .get('/api/orders/my-orders')
        .set('Authorization', 'Bearer not-a-valid-jwt');

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('msg', 'Token is not valid');
      expect(orderModel.getOrdersByUser).not.toHaveBeenCalled();
    });
  });
});
