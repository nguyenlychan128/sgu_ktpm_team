const request = require('supertest');
const express = require('express');
const productRoutes = require('../routes/productRoutes');
const productModel = require('../models/productModel');

// Mock the models
jest.mock('../models/productModel');

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/api/product', productRoutes);

describe('Product Search Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/product - Search products with keyword', () => {
    it('should search products by keyword successfully', async () => {
      const mockSearchResults = {
        data: [
          {
            ProductID: 1,
            pName: 'Cây Sen Đá',
            pPrice: 150000,
            pDesc: 'Cây cảnh đẹp',
            CategoryID: 1,
            ImgURL: 'sen-da.jpg',
            isDelete: 0
          },
          {
            ProductID: 3,
            pName: 'Sen Đá Mini',
            pPrice: 80000,
            pDesc: 'Cây sen đá nhỏ xinh',
            CategoryID: 1,
            ImgURL: 'sen-da-mini.jpg',
            isDelete: 0
          }
        ],
        total: 2
      };

      // Mock product search with keyword
      productModel.getLimit.mockResolvedValue(mockSearchResults);

      const response = await request(app)
        .get('/api/product')
        .query({ 
          page: 1, 
          limit: 8, 
          keyword: 'Sen Đá',
          categoryid: '',
          price: ''
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveLength(2);
      expect(response.body).toHaveProperty('total', 2);
      
      // Verify all products contain the keyword in name
      response.body.data.forEach(product => {
        expect(product.pName.toLowerCase()).toContain('sen');
      });
      
      // Verify the function was called with correct search parameters
      expect(productModel.getLimit).toHaveBeenCalledWith({
        offset: 0,
        limit: 8,
        keyword: 'Sen Đá',
        categoryid: '',
        price: ''
      });
    });
  });

  describe('GET /api/product - Search products with filters', () => {
    it('should filter products by category and price range', async () => {
      const mockFilteredResults = {
        data: [
          {
            ProductID: 5,
            pName: 'Cây Lưỡi Hổ',
            pPrice: 120000,
            pDesc: 'Cây cảnh trong nhà',
            CategoryID: 2,
            CategoryName: 'Cây Trong Nhà',
            ImgURL: 'luoi-ho.jpg',
            isDelete: 0
          },
          {
            ProductID: 6,
            pName: 'Cây Kim Tiền',
            pPrice: 150000,
            pDesc: 'Cây phong thủy',
            CategoryID: 2,
            CategoryName: 'Cây Trong Nhà',
            ImgURL: 'kim-tien.jpg',
            isDelete: 0
          }
        ],
        total: 2
      };

      // Mock product filter by category and price
      productModel.getLimit.mockResolvedValue(mockFilteredResults);

      const response = await request(app)
        .get('/api/product')
        .query({ 
          page: 1, 
          limit: 8, 
          keyword: '',
          categoryid: '2',
          price: '100000-200000'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveLength(2);
      expect(response.body).toHaveProperty('total', 2);
      
      // Verify all products are in correct category
      response.body.data.forEach(product => {
        expect(product.CategoryID).toBe(2);
        expect(product.pPrice).toBeGreaterThanOrEqual(100000);
        expect(product.pPrice).toBeLessThanOrEqual(200000);
      });
      
      // Verify the function was called with correct filter parameters
      expect(productModel.getLimit).toHaveBeenCalledWith({
        offset: 0,
        limit: 8,
        keyword: '',
        categoryid: '2',
        price: '100000-200000'
      });
    });
  });
});
