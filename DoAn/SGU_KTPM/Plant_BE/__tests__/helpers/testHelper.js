// Test helpers and mocks
const jwt = require('jsonwebtoken');

// Mock database connection
const mockDb = {
  query: jest.fn(),
  connect: jest.fn(),
  close: jest.fn()
};

// Generate test JWT token
const generateTestToken = (payload = { id: 1, email: 'test@example.com', role: 'User' }) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'secretkey', { expiresIn: '1h' });
};

// Mock user data
const mockUser = {
  UserID: 1,
  Name: 'Test User',
  Email: 'test@example.com',
  PasswordHash: '$2b$10$YourHashedPasswordHere',
  Role: 'User'
};

const mockAdmin = {
  UserID: 2,
  Name: 'Admin User',
  Email: 'admin@example.com',
  PasswordHash: '$2b$10$YourHashedPasswordHere',
  Role: 'Admin'
};

// Mock product data
const mockProduct = {
  ProductID: 1,
  pName: 'Test Plant',
  pPrice: 100000,
  pDesc: 'A beautiful test plant',
  CategoryID: 1,
  ImgURL: 'test-image.jpg',
  isDelete: 0
};

// Mock order data
const mockOrder = {
  OrderID: 1,
  UserID: 1,
  TotalAmount: 200000,
  Status: 'Pending',
  CustomerName: 'Test Customer',
  PhoneNumber: '0123456789',
  Address: '123 Test Street'
};

module.exports = {
  mockDb,
  generateTestToken,
  mockUser,
  mockAdmin,
  mockProduct,
  mockOrder
};
