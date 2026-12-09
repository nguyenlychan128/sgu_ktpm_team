const request = require('supertest');
const express = require('express');
const orderRoutes = require('../routes/orderRoutes');
const orderModel = require('../models/orderModel');
const inventoryModel = require('../models/inventoryModel');
const { generateTestToken } = require('../__tests__/helpers/testHelper');

// Mock the models
jest.mock('../models/orderModel');
jest.mock('../models/inventoryModel');

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/api/orders', orderRoutes);

describe('Order Management Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/order - Place order successfully', () => {
    it('should create a new order successfully', async () => {
      const token = generateTestToken({ id: 1, email: 'test@example.com', role: 'User' });
      
      const orderData = {
        items: [
          { productId: 1, quantity: 2, price: 100000 },
          { productId: 2, quantity: 1, price: 150000 }
        ],
        totalAmount: 350000,
        customerName: 'Test Customer',
        phoneNumber: '0123456789',
        address: '123 Test Street, Test City'
      };

      // Mock order creation
      orderModel.createOrder.mockResolvedValue(101); // OrderID = 101
      orderModel.addOrderDetail.mockResolvedValue(true);
      inventoryModel.reduceStock.mockResolvedValue(true);

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send(orderData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('msg', 'Order placed successfully!');
      expect(response.body).toHaveProperty('orderId', 101);
      
      // Verify order was created
      expect(orderModel.createOrder).toHaveBeenCalledWith({
        userId: 1,
        totalAmount: 350000,
        customerName: 'Test Customer',
        phoneNumber: '0123456789',
        address: '123 Test Street, Test City'
      });
      
      // Verify order details were added
      expect(orderModel.addOrderDetail).toHaveBeenCalledTimes(2);
      
      // Verify inventory was reduced
      expect(inventoryModel.reduceStock).toHaveBeenCalledTimes(2);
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
