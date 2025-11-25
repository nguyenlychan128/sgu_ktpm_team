const productController = require('../../controllers/productController');
const productModel = require('../../models/productModel');

// Mock dependencies
jest.mock('../../models/productModel');

describe('Product Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      query: {},
      body: {},
      file: null
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn()
    };
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    test('should get all products with pagination', async () => {
      req.query = { page: '1', limit: '8' };
      
      const mockData = {
        data: [
          { ProductID: 1, pName: 'Product 1' },
          { ProductID: 2, pName: 'Product 2' }
        ],
        total: 2
      };

      productModel.getAll.mockResolvedValue(mockData);

      await productController.getAll(req, res);

      expect(productModel.getAll).toHaveBeenCalledWith({
        offset: 0,
        limit: 8
      });
      expect(res.json).toHaveBeenCalledWith({
        data: mockData.data,
        total: 2,
        currentPage: 1,
        totalPages: 1
      });
    });

    test('should use default pagination values', async () => {
      req.query = {};
      
      const mockData = { data: [], total: 0 };
      productModel.getAll.mockResolvedValue(mockData);

      await productController.getAll(req, res);

      expect(productModel.getAll).toHaveBeenCalledWith({
        offset: 0,
        limit: 8
      });
    });
  });

  describe('getById', () => {
    test('should get product by id', async () => {
      req.params.id = '1';
      const mockProduct = { ProductID: 1, pName: 'Test Product' };

      productModel.getById.mockResolvedValue(mockProduct);

      await productController.getById(req, res);

      expect(productModel.getById).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });

    test('should return 404 if product not found', async () => {
      req.params.id = '999';
      productModel.getById.mockResolvedValue(null);

      await productController.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.send).toHaveBeenCalledWith('Product not found');
    });
  });

  describe('addProduct', () => {
    test('should add a new product', async () => {
      req.body = {
        pName: 'New Product',
        pPrice: '100',
        pDesc: 'Description',
        CategoryID: '1'
      };
      req.file = { filename: 'product.jpg' };

      productModel.addProduct.mockResolvedValue();

      await productController.addProduct(req, res);

      expect(productModel.addProduct).toHaveBeenCalledWith({
        pName: 'New Product',
        pPrice: '100',
        pDesc: 'Description',
        CategoryID: '1',
        ImgURL: 'product.jpg'
      });
      expect(res.json).toHaveBeenCalledWith({ message: 'Add product successfully' });
    });

    test('should use default image if no file uploaded', async () => {
      req.body = {
        pName: 'New Product',
        pPrice: '100',
        pDesc: 'Description',
        CategoryID: '1'
      };
      req.file = null;

      productModel.addProduct.mockResolvedValue();

      await productController.addProduct(req, res);

      expect(productModel.addProduct).toHaveBeenCalledWith({
        pName: 'New Product',
        pPrice: '100',
        pDesc: 'Description',
        CategoryID: '1',
        ImgURL: 'default.jpg'
      });
    });
  });

  describe('deleteProduct', () => {
    test('should delete a product', async () => {
      req.params.id = '1';
      productModel.deleteProduct.mockResolvedValue();

      await productController.deleteProduct(req, res);

      expect(productModel.deleteProduct).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith({ message: 'Delete product successfully' });
    });
  });
});

