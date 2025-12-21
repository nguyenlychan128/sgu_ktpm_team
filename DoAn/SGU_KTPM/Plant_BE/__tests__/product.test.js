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

describe('Product API Tests (for Frontend Cart)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/product - Get all products (FE uses for cart display)', () => {
    it('should retrieve paginated list of products for frontend cart', async () => {
      const mockProducts = {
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
            ProductID: 2,
            pName: 'Cây Xương Rồng',
            pPrice: 200000,
            pDesc: 'Cây dễ trồng',
            CategoryID: 1,
            ImgURL: 'xuong-rong.jpg',
            isDelete: 0
          }
        ],
        total: 10
      };

      // Mock get products with limit
      productModel.getLimit.mockResolvedValue(mockProducts);

      const response = await request(app)
        .get('/api/product')
        .query({ page: 1, limit: 8, keyword: '', categoryid: '', price: '' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveLength(2);
      expect(response.body).toHaveProperty('total', 10);
      expect(response.body).toHaveProperty('currentPage', 1);
      expect(response.body).toHaveProperty('totalPages', 2);
      
      // Verify the function was called with correct parameters
      expect(productModel.getLimit).toHaveBeenCalledWith({
        offset: 0,
        limit: 8,
        keyword: '',
        categoryid: '',
        price: ''
      });
    });
  });

  describe('GET /api/product/:id - Get product details (FE cart item)', () => {
    it('should retrieve product details for adding to frontend cart', async () => {
      const mockProduct = {
        ProductID: 1,
        pName: 'Cây Sen Đá',
        pPrice: 150000,
        pDesc: 'Cây cảnh đẹp, dễ chăm sóc',
        CategoryID: 1,
        CategoryName: 'Cây Cảnh',
        ImgURL: 'sen-da.jpg',
        isDelete: 0,
        StockQuantity: 50
      };

      // Mock get product by ID
      productModel.getById.mockResolvedValue(mockProduct);

      const response = await request(app)
        .get('/api/product/1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('ProductID', 1);
      expect(response.body).toHaveProperty('pName', 'Cây Sen Đá');
      expect(response.body).toHaveProperty('pPrice', 150000);
      expect(response.body).toHaveProperty('StockQuantity', 50);
      
      // Verify the function was called with correct ID
      expect(productModel.getById).toHaveBeenCalledWith('1');
    });

    it('should return 404 if product not found', async () => {
      // Mock product not found
      productModel.getById.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/product/999');

      expect(response.status).toBe(404);
      expect(response.text).toBe('Product not found');
    });
  });
});
