process.env.PRODUCT_CACHE_TTL_MS = '60000';

const mockQuery = jest.fn();

jest.mock('mssql', () => ({
  Request: jest.fn().mockImplementation(() => ({
    input: jest.fn().mockReturnThis(),
    query: mockQuery
  }))
}));

const productModel = require('../models/productModel');

describe('Product list cache', () => {
  beforeEach(() => {
    productModel.clearProductCache();
    mockQuery.mockReset();
    // Cặp data/count cho tối đa 3 lần query trong mỗi test.
    for (let i = 0; i < 3; i += 1) {
      mockQuery
        .mockResolvedValueOnce({ recordset: [{ pId: 1, pName: 'Cây Sen Đá' }] })
        .mockResolvedValueOnce({ recordset: [{ Total: 1 }] });
    }
  });

  it('should reuse cached result for identical filters', async () => {
    const filters = { page: 1, limit: 8, keyword: 'sen', categoryid: '', price: '' };

    const first = await productModel.getLimit(filters);
    const second = await productModel.getLimit(filters);

    expect(first).toEqual(second);
    expect(mockQuery).toHaveBeenCalledTimes(2); // 1 data + 1 count
  });

  it('should query again after cache is cleared', async () => {
    const filters = { page: 1, limit: 8, keyword: '', categoryid: '', price: '' };

    await productModel.getLimit(filters);
    expect(mockQuery).toHaveBeenCalledTimes(2);

    productModel.clearProductCache();
    await productModel.getLimit(filters);
    expect(mockQuery).toHaveBeenCalledTimes(4);
  });

  it('should not share cache between different filters', async () => {
    await productModel.getLimit({ page: 1, limit: 8, keyword: 'a', categoryid: '', price: '' });
    await productModel.getLimit({ page: 1, limit: 8, keyword: 'b', categoryid: '', price: '' });
    expect(mockQuery).toHaveBeenCalledTimes(4);
  });
});
