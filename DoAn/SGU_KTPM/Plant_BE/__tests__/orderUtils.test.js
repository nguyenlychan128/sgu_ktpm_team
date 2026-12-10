const { validateAndNormalizeItems, calculateOrderTotal } = require('../utils/order');

describe('Order helpers - validate & total', () => {
  it('should normalize items and ignore client total', () => {
    const result = validateAndNormalizeItems([
      { productId: '1', quantity: '2', unitPrice: '100000' },
      { productId: 2, quantity: 1, price: 150000 }
    ]);

    expect(result.ok).toBe(true);
    expect(result.items).toEqual([
      { productId: 1, quantity: 2, unitPrice: 100000 },
      { productId: 2, quantity: 1, unitPrice: 150000 }
    ]);
    expect(calculateOrderTotal(result.items)).toBe(350000);
  });

  it.each([
    [null],
    [[]],
    [[{ productId: 1, quantity: 0, unitPrice: 10 }]],
    [[{ productId: 1, quantity: 1, unitPrice: NaN }]],
    [[{ productId: 'x', quantity: 1, unitPrice: 10 }]]
  ])('should reject invalid items %p', (items) => {
    expect(validateAndNormalizeItems(items).ok).toBe(false);
  });

  it('should round total to 2 decimals', () => {
    expect(calculateOrderTotal([{ quantity: 3, unitPrice: 10.125 }])).toBeCloseTo(30.375, 5);
  });
});
