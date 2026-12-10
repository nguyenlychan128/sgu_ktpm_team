const request = require('supertest');
const express = require('express');
const orderRoutes = require('../routes/orderRoutes');
const productRoutes = require('../routes/productRoutes');
const userRoutes = require('../routes/userRoutes');
const inventoryRoutes = require('../routes/inventoryRoutes');
const orderModel = require('../models/orderModel');
const productModel = require('../models/productModel');
const userModel = require('../models/userModel');
const inventoryModel = require('../models/inventoryModel');
const { generateTestToken } = require('../__tests__/helpers/testHelper');

jest.mock('../models/orderModel');
jest.mock('../models/inventoryModel');
jest.mock('../models/productModel');
jest.mock('../models/userModel');

const app = express();
app.use(express.json());
app.use('/api/orders', orderRoutes);
app.use('/api/product', productRoutes);
app.use('/api/user', userRoutes);
app.use('/api/inventory', inventoryRoutes);

const userToken = generateTestToken({ id: 1, email: 'user@example.com', role: 'User' });
const adminToken = generateTestToken({ id: 9, email: 'admin@example.com', role: 'Admin' });
const auth = (token) => ['Authorization', `Bearer ${token}`];

beforeEach(() => jest.clearAllMocks());

describe('Phân quyền - Order', () => {
  it('no token -> 401 cho GET /all-orders', async () => {
    const res = await request(app).get('/api/orders/all-orders');
    expect(res.status).toBe(401);
  });

  it('user thường -> 403 cho GET /all-orders', async () => {
    const res = await request(app).get('/api/orders/all-orders').set(...auth(userToken));
    expect(res.status).toBe(403);
    expect(orderModel.getAllOrder).not.toHaveBeenCalled();
  });

  it('admin -> 200 cho GET /all-orders', async () => {
    orderModel.getAllOrder.mockResolvedValue([]);
    const res = await request(app).get('/api/orders/all-orders').set(...auth(adminToken));
    expect(res.status).toBe(200);
  });

  it('user chỉ được huỷ đơn hàng của chính mình', async () => {
    orderModel.getOrderOwner.mockResolvedValue({ UserID: 1 });
    orderModel.updateStatus.mockResolvedValue(true);

    const res = await request(app)
      .put('/api/orders/update-status/1')
      .set(...auth(userToken))
      .send({ status: 'Cancel' });

    expect(res.status).toBe(200);
    expect(orderModel.updateStatus).toHaveBeenCalledWith('1', 'Cancel');
  });

  it('user không được đổi trạng thái khác (403)', async () => {
    const res = await request(app)
      .put('/api/orders/update-status/1')
      .set(...auth(userToken))
      .send({ status: 'Delivered' });
    expect(res.status).toBe(403);
    expect(orderModel.updateStatus).not.toHaveBeenCalled();
  });

  it('user không được huỷ đơn hàng của người khác (403)', async () => {
    orderModel.getOrderOwner.mockResolvedValue({ UserID: 2 });
    const res = await request(app)
      .put('/api/orders/update-status/1')
      .set(...auth(userToken))
      .send({ status: 'Cancel' });
    expect(res.status).toBe(403);
  });

  it('admin được đổi mọi trạng thái hợp lệ', async () => {
    orderModel.updateStatus.mockResolvedValue(true);
    const res = await request(app)
      .put('/api/orders/update-status/1')
      .set(...auth(adminToken))
      .send({ status: 'Delivered' });
    expect(res.status).toBe(200);
    expect(orderModel.updateStatus).toHaveBeenCalledWith('1', 'Delivered');
  });

  it('trạng thái không hợp lệ -> 400 (kiểm tra trước phân quyền)', async () => {
    const res = await request(app)
      .put('/api/orders/update-status/1')
      .set(...auth(adminToken))
      .send({ status: 'Whatever' });
    expect(res.status).toBe(400);
  });

  // State-transition / boundary: chỉ đúng 5 trạng thái, case-sensitive,
  // không chấp nhận rỗng / null / undefined / khoảng trắng.
  it.each(['Pending', 'Confirm', 'Delivering', 'Delivered', 'Cancel'])(
    'trạng thái hợp lệ %s -> 200 cho admin',
    async (status) => {
      orderModel.updateStatus.mockResolvedValue(true);
      const res = await request(app)
        .put('/api/orders/update-status/1')
        .set(...auth(adminToken))
        .send({ status });
      expect(res.status).toBe(200);
    }
  );

  it.each(['pending', 'PENDING', 'Pending ', '', null, undefined, 'PendingX', 'Cancelled'])(
    'trạng thái không hợp lệ %p -> 400',
    async (status) => {
      const res = await request(app)
        .put('/api/orders/update-status/1')
        .set(...auth(adminToken))
        .send({ status });
      expect(res.status).toBe(400);
      expect(orderModel.updateStatus).not.toHaveBeenCalled();
    }
  );

  it('user xem chi tiết đơn hàng của mình -> 200 với đúng sản phẩm và giá', async () => {
    orderModel.getOrderOwner.mockResolvedValue({ UserID: 1 });
    orderModel.getOrderDetail.mockResolvedValue([
      { OrderDetailID: 1, ProductID: 1, Quantity: 2, UnitPrice: 150000, SubTotal: 300000, pName: 'Cây Sen Đá', pPrice: 150000 }
    ]);
    const res = await request(app).get('/api/orders/order-detail/1').set(...auth(userToken));
    expect(res.status).toBe(200);
    expect(res.body[0]).toMatchObject({ pName: 'Cây Sen Đá', pPrice: 150000, Quantity: 2, SubTotal: 300000 });
  });

  it('user không xem được chi tiết đơn hàng người khác -> 403', async () => {
    orderModel.getOrderOwner.mockResolvedValue({ UserID: 2 });
    const res = await request(app).get('/api/orders/order-detail/1').set(...auth(userToken));
    expect(res.status).toBe(403);
    expect(orderModel.getOrderDetail).not.toHaveBeenCalled();
  });

  it('admin xem chi tiết mọi đơn hàng', async () => {
    orderModel.getOrderDetail.mockResolvedValue([]);
    const res = await request(app).get('/api/orders/order-detail/1').set(...auth(adminToken));
    expect(res.status).toBe(200);
    expect(orderModel.getOrderOwner).not.toHaveBeenCalled();
  });
});

describe('Phân quyền - Product (chỉ admin)', () => {
  it('no token -> 401', async () => {
    expect((await request(app).delete('/api/product/1')).status).toBe(401);
  });

  it('user thường -> 403 cho update/delete/add/soft', async () => {
    const put = await request(app).put('/api/product/1').set(...auth(userToken)).send({});
    const del = await request(app).delete('/api/product/1').set(...auth(userToken));
    const add = await request(app).post('/api/product/add').set(...auth(userToken));
    const soft = await request(app).put('/api/product/1/soft').set(...auth(userToken));
    [put, del, add, soft].forEach((r) => expect(r.status).toBe(403));
    expect(productModel.updateProduct).not.toHaveBeenCalled();
    expect(productModel.deleteProduct).not.toHaveBeenCalled();
  });

  it('admin -> 200 cho PUT /:id và DELETE /:id', async () => {
    productModel.updateProduct.mockResolvedValue(true);
    productModel.deleteProduct.mockResolvedValue(true);

    const put = await request(app).put('/api/product/1').set(...auth(adminToken)).send({ pName: 'Cây' });
    const del = await request(app).delete('/api/product/1').set(...auth(adminToken));

    expect(put.status).toBe(200);
    expect(del.status).toBe(200);
  });

  it('sản phẩm đọc công khai không bị chặn', async () => {
    productModel.getAll.mockResolvedValue({ data: [], total: 0 });
    const res = await request(app).get('/api/product/all');
    expect(res.status).toBe(200);
  });
});

describe('Phân quyền - User & Inventory', () => {
  it('GET /api/user chỉ admin', async () => {
    expect((await request(app).get('/api/user')).status).toBe(401);
    expect((await request(app).get('/api/user').set(...auth(userToken))).status).toBe(403);

    userModel.getAllUser.mockResolvedValue([]);
    const res = await request(app).get('/api/user').set(...auth(adminToken));
    expect(res.status).toBe(200);
  });

  it('admin thêm/sửa/xóa tồn kho -> 200 và gọi đúng model', async () => {
    inventoryModel.addInventory.mockResolvedValue(true);
    inventoryModel.updateInventory.mockResolvedValue(true);
    inventoryModel.deleteInventory.mockResolvedValue(true);

    const add = await request(app)
      .post('/api/inventory/add')
      .set(...auth(adminToken))
      .send({ ProductID: 1, Quantity: 50 });
    const update = await request(app)
      .put('/api/inventory/1')
      .set(...auth(adminToken))
      .send({ Quantity: 40 });
    const del = await request(app)
      .delete('/api/inventory/1')
      .set(...auth(adminToken));

    expect(add.status).toBe(200);
    expect(update.status).toBe(200);
    expect(del.status).toBe(200);
    expect(inventoryModel.addInventory).toHaveBeenCalledWith({ ProductID: 1, Quantity: 50 });
    expect(inventoryModel.updateInventory).toHaveBeenCalledWith('1', 40);
    expect(inventoryModel.deleteInventory).toHaveBeenCalledWith('1');
  });

  it('GET /api/inventory chỉ admin; POST /api/inventory/stock vẫn công khai', async () => {
    expect((await request(app).get('/api/inventory').set(...auth(userToken))).status).toBe(403);

    inventoryModel.getAllInventory.mockResolvedValue([]);
    expect((await request(app).get('/api/inventory').set(...auth(adminToken))).status).toBe(200);

    inventoryModel.getStockByProductId.mockResolvedValue({ Quantity: 10 });
    const stock = await request(app).post('/api/inventory/stock').send({ items: [] });
    expect(stock.status).toBe(200); // không token vẫn ok
  });
});
