// Logic thuần cho đơn hàng: validate + tính lại tổng ở backend.
// Không tin `totalAmount` do client gửi lên.
function validateAndNormalizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, msg: 'Items must be a non-empty array' };
  }

  const normalized = [];
  for (const item of items) {
    const productId = Number(item && item.productId);
    const quantity = Number(item && item.quantity);
    const unitPrice = Number(item && (item.unitPrice !== undefined ? item.unitPrice : item.price));

    if (!Number.isInteger(productId) || productId < 1) {
      return { ok: false, msg: 'Invalid productId' };
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { ok: false, msg: 'Quantity must be a positive integer' };
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return { ok: false, msg: 'Invalid unitPrice' };
    }

    normalized.push({ productId, quantity, unitPrice });
  }
  return { ok: true, items: normalized };
}

function calculateOrderTotal(items) {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

module.exports = { validateAndNormalizeItems, calculateOrderTotal };
