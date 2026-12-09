const request = require('supertest');
const express = require('express');
const productRoutes = require('../routes/productRoutes');
const productModel = require('../models/productModel');
const { buildProductFilter } = require('../utils/productQuery');

jest.mock('../models/productModel');

const app = express();
app.use(express.json());
app.use('/api/product', productRoutes);

// API tests: chỉ kiểm tra controller/route chuyển đúng tham số cho model và
// serialize đúng payload. Không tự filter lại trên dữ liệu do chính test tạo.
describe('Product Search API', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should forward the keyword to the model and return its payload', async () => {
    const payload = {
      data: [{ ProductID: 1, pName: 'Sen Đá', pPrice: 150000 }],
      total: 1
    };
    productModel.getLimit.mockResolvedValue(payload);

    const response = await request(app).get('/api/product').query({
      page: 1, limit: 8, keyword: 'Sen Đá', categoryid: '', price: ''
    });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(payload.data);
    expect(response.body.total).toBe(1);
    expect(productModel.getLimit).toHaveBeenCalledWith({
      offset: 0, limit: 8, keyword: 'Sen Đá', categoryid: '', price: ''
    });
  });

  it('should forward a price range to the model', async () => {
    productModel.getLimit.mockResolvedValue({ data: [], total: 0 });

    const response = await request(app).get('/api/product').query({
      page: 2, limit: 8, keyword: '', categoryid: '2', price: '100000-200000'
    });

    expect(response.status).toBe(200);
    expect(productModel.getLimit).toHaveBeenCalledWith({
      offset: 8, limit: 8, keyword: '', categoryid: '2', price: '100000-200000'
    });
  });

  it('should return 500 when the model throws', async () => {
    productModel.getLimit.mockRejectedValue(new Error('DB down'));
    const response = await request(app).get('/api/product');
    expect(response.status).toBe(500);
  });
});

// Unit tests cho logic lọc thật — chỗ từng bị test tautological bỏ qua.
describe('buildProductFilter', () => {
  it('should build parameterized conditions for keyword and category', () => {
    const f = buildProductFilter({ keyword: 'Sen Đá', categoryid: '2' });

    expect(f.where).toContain('pName LIKE @pKeyword');
    expect(f.where).toContain('CategoryID = @pCategory');
    expect(f.params).toEqual({ pKeyword: '%Sen Đá%', pCategory: '2' });
    // Không được nối giá trị vào câu SQL.
    expect(f.where).not.toContain('Sen');
    expect(f.where).not.toContain("'2'");
  });

  it('should map a price range into min/max parameters', () => {
    const f = buildProductFilter({ price: '100000-200000' });
    expect(f.params).toEqual({ pMinPrice: 100000, pMaxPrice: 200000 });
    expect(f.where).toContain('pPrice >= @pMinPrice');
    expect(f.where).toContain('pPrice <= @pMaxPrice');
  });

  it('should keep the legacy lt100/gt100/eq100 filters working', () => {
    expect(buildProductFilter({ price: 'lt100' }).where).toContain('pPrice < @pPrice');
    expect(buildProductFilter({ price: 'gt100' }).where).toContain('pPrice > @pPrice');
    expect(buildProductFilter({ price: 'eq100' }).where).toContain('pPrice = @pPrice');
  });

  it('should parameterize an injection-like keyword instead of interpolating it', () => {
    const injection = "x' OR 1=1 --";
    const f = buildProductFilter({ keyword: injection });

    expect(f.params.pKeyword).toBe(`%${injection}%`);
    expect(f.where).not.toContain('OR 1=1');
    expect(f.where).toContain('@pKeyword');
  });

  it('should clamp invalid page/limit to safe values', () => {
    const f = buildProductFilter({ page: 0, limit: -5 });
    expect(f.page).toBe(1);
    expect(f.limit).toBe(8);
    expect(f.offset).toBe(0);

    const capped = buildProductFilter({ page: 99999, limit: 1000 });
    expect(capped.limit).toBe(100);
  });
});
