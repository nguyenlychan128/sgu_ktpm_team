// Pure helper: chuyển bộ lọc từ query string thành câu WHERE + tham số.
// Tách riêng để có thể unit-test logic lọc mà không cần database thật,
// đồng thời dùng tham số (@p...) thay vì nối chuỗi (tránh SQL injection).
function toPositiveInt(value, fallback, max) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(Math.floor(n), max);
}

function buildProductFilter({
  page = 1,
  limit = 8,
  keyword = '',
  categoryid = '',
  price = ''
} = {}) {
  const conditions = ['isDelete = 0', 'isHasStock = 1'];
  const params = {};

  const add = (name, value, clause) => {
    params[name] = value;
    conditions.push(clause);
  };

  if (keyword) {
    add('pKeyword', `%${keyword}%`, 'pName LIKE @pKeyword');
  }

  if (categoryid) {
    add('pCategory', String(categoryid), 'CategoryID = @pCategory');
  }

  // Hỗ trợ cả khoảng "100000-200000" (dùng trong test design) và các
  // mã cũ lt100/gt100/eq100 mà frontend Shop.jsx đang gửi.
  const range = /^(\d+)-(\d+)$/.exec(String(price));
  if (range) {
    add('pMinPrice', Number(range[1]), 'pPrice >= @pMinPrice');
    add('pMaxPrice', Number(range[2]), 'pPrice <= @pMaxPrice');
  } else if (price === 'lt100') {
    add('pPrice', 100, 'pPrice < @pPrice');
  } else if (price === 'eq100') {
    add('pPrice', 100, 'pPrice = @pPrice');
  } else if (price === 'gt100') {
    add('pPrice', 100, 'pPrice > @pPrice');
  }

  const safePage = toPositiveInt(page, 1, 100000);
  const safeLimit = toPositiveInt(limit, 8, 100);
  const offset = (safePage - 1) * safeLimit;

  return {
    where: conditions.join(' AND '),
    params,
    page: safePage,
    limit: safeLimit,
    offset
  };
}

module.exports = { buildProductFilter };
