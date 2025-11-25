# Testing Documentation

Dự án này sử dụng testing framework để đảm bảo chất lượng code và kiểm thử phần mềm.

## Backend Testing

### Framework
- **Jest**: Testing framework cho Node.js
- **Supertest**: Testing HTTP assertions cho API endpoints

### Test Scripts
```bash
npm test              # Chạy tất cả tests
npm run test:watch     # Chạy tests ở chế độ watch
npm run test:coverage  # Chạy tests với coverage report
```

### Test Structure
```
Plant_BE/
├── __tests__/
│   ├── utils/
│   │   └── hash.test.js          # Unit tests cho hash utilities
│   ├── controllers/
│   │   ├── userController.test.js    # Unit tests cho user controller
│   │   └── productController.test.js # Unit tests cho product controller
│   └── integration/
│       └── api.test.js           # Integration tests cho API endpoints
└── jest.config.js                # Jest configuration
```

### Test Types

#### 1. Unit Tests
- Test từng function/component riêng lẻ
- Mock dependencies để test logic
- Ví dụ: `hash.test.js`, `userController.test.js`

#### 2. Integration Tests
- Test API endpoints end-to-end
- Test tương tác giữa các modules
- Ví dụ: `api.test.js`

## Frontend Testing

### Framework
- **Vitest**: Testing framework cho Vite projects
- **React Testing Library**: Testing utilities cho React components
- **jsdom**: DOM environment cho testing

### Test Scripts
```bash
npm test              # Chạy tất cả tests
npm run test:ui       # Chạy tests với UI
npm run test:coverage # Chạy tests với coverage report
```

### Test Structure
```
Plant_FE/
├── src/
│   ├── test/
│   │   └── setup.js              # Test setup configuration
│   ├── components/
│   │   └── __tests__/
│   │       └── Header.test.jsx   # Component tests
│   └── contexts/
│       └── __tests__/
│           ├── AuthContext.test.jsx  # Context tests
│           └── CartContext.test.jsx  # Context tests
└── vite.config.js               # Vitest configuration
```

### Test Types

#### 1. Component Tests
- Test React components rendering
- Test user interactions
- Test component behavior
- Ví dụ: `Header.test.jsx`

#### 2. Context Tests
- Test React Context providers
- Test state management
- Ví dụ: `AuthContext.test.jsx`, `CartContext.test.jsx`

## GitHub Actions CI/CD

Workflow tự động chạy tests khi:
- Push code lên các nhánh: `main`, `develop`, `Buu`
- Tạo Pull Request
- Chạy thủ công từ GitHub UI

### Workflow Steps

1. **Backend Tests**
   - Install dependencies
   - Run unit tests
   - Run tests with coverage
   - Upload coverage artifacts

2. **Frontend Tests**
   - Install dependencies
   - Run ESLint
   - Run unit tests
   - Run tests with coverage
   - Upload coverage artifacts
   - Build frontend

3. **Docker Compose Tests**
   - Build containers
   - Start containers
   - Verify containers running
   - Stop containers

## Coverage Reports

Coverage reports được tạo sau mỗi lần chạy tests và upload lên GitHub Actions artifacts:
- Backend coverage: `backend-coverage`
- Frontend coverage: `frontend-coverage`

## Best Practices

1. **Write tests first** (TDD) khi có thể
2. **Test edge cases** và error handling
3. **Mock external dependencies** (database, API calls)
4. **Keep tests simple** và dễ đọc
5. **Run tests locally** trước khi push
6. **Maintain high coverage** (>80% là mục tiêu)

## Running Tests Locally

### Backend
```bash
cd DoAn/SGU_KTPM/Plant_BE
npm install
npm test
```

### Frontend
```bash
cd DoAn/SGU_KTPM/Plant_FE
npm install
npm test
```

## Troubleshooting

### Backend tests fail
- Kiểm tra database connection mock
- Đảm bảo tất cả dependencies đã được mock
- Kiểm tra Jest configuration

### Frontend tests fail
- Kiểm tra jsdom environment setup
- Đảm bảo React Testing Library được cấu hình đúng
- Kiểm tra Vitest configuration trong `vite.config.js`

