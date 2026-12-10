# ✅ Pre-Push Checklist

## 📋 Trước khi push lên GitHub, hãy kiểm tra:

### 1. Dependencies ✅

```bash
cd DoAn/SGU_KTPM/Plant_BE
npm install
```

- [ ] Tất cả dependencies đã được cài đặt
- [ ] Không có lỗi khi install

### 2. Run Tests Locally ✅

```bash
npm test
```

- [ ] Tất cả test PASS ✅ (BE + FE + E2E; hiện 156 test cases + 1 E2E full-stack opt-in)
- [ ] Không có warnings quan trọng
- [ ] Coverage report được tạo trong `coverage/`

### 3. Verify Test Files ✅

- [ ] `__tests__/auth.test.js` - 2 test cases
- [ ] `__tests__/order.test.js` - 2 test cases
- [ ] `__tests__/product.test.js` - 2+ test cases
- [ ] `__tests__/search.test.js` - 2 test cases
- [ ] `__tests__/helpers/testHelper.js` - Helper functions

### 4. Configuration Files ✅

- [ ] `package.json` - Updated với test scripts
- [ ] `jest.config.js` - Jest configuration
- [ ] `.gitignore` - Includes coverage/

### 5. GitHub Actions ✅

- [ ] `.github/workflows/test.yml` - Workflow file tồn tại
- [ ] Workflow syntax đúng (YAML valid)
- [ ] Permissions được set (sẽ config trên GitHub)

### 6. Documentation ✅

- [ ] `TESTING_README.md` - Complete guide
- [ ] `QUICKSTART.md` - Quick start
- [ ] `UNIT_TEST_SUMMARY.md` - Project summary
- [ ] `CART_ARCHITECTURE.md` - Cart architecture
- [ ] `TESTING_QUICK_REFERENCE.md` - Quick reference

### 7. Git Status ✅

```bash
git status
git add .
git commit -m "Add unit tests and GitHub Actions CI/CD"
```

- [ ] All new files added
- [ ] Meaningful commit message
- [ ] No sensitive data (tokens, passwords)

### 8. Push & Verify ✅

```bash
git push origin Tuan
```

Then on GitHub:

- [ ] Go to **Actions** tab
- [ ] Workflow "Unit Tests CI" is running
- [ ] Check workflow logs
- [ ] Verify tests pass on GitHub

---

## 🔧 Expected Test Output

```
PASS  __tests__/auth.test.js
  Authentication Tests
    ✓ POST /api/user/login - Login successful
    ✓ POST /api/user/login - Login failed with invalid credentials
    ✓ POST /api/user/login - Unknown email

PASS  __tests__/order.test.js
  Order Management Tests
    ✓ POST /api/orders - Place order successfully
    ✓ GET /api/orders/my-orders - Get user orders
    ✓ no token -> 401
    ✓ invalid token -> 403

PASS  __tests__/product.test.js
  Product API Tests (for Frontend Cart)
    ✓ GET /api/product - Get all products (FE uses for cart display)
    ✓ GET /api/product/:id - Get product details (FE cart item)
    ✓ should return 404 if product not found

PASS  __tests__/search.test.js
  Product Search Tests
    ✓ GET /api/product - Search products with keyword
    ✓ GET /api/product - Search products with filters

Test Suites: 7 passed, 7 total
Tests:       69 passed, 69 total
Snapshots:   0 total
Time:        X.XXXs
```

---

## 🚨 Common Issues & Fixes

### Issue: `npm test` fails with "Cannot find module"

```bash
rm -rf node_modules package-lock.json
npm install
npm test
```

### Issue: Tests timeout

Update `jest.config.js`:

```javascript
testTimeout: 30000;
```

### Issue: GitHub Actions fail with permission error

1. Go to: **Settings** → **Actions** → **General**
2. Set: **Read and write permissions** ✅
3. Re-run workflow

### Issue: Coverage folder too large

Already in `.gitignore`:

```
coverage/
*.lcov
```

---

## 🎯 Final Checklist

- [ ] ✅ All tests pass locally
- [ ] ✅ All files committed
- [ ] ✅ Pushed to GitHub
- [ ] ✅ GitHub Actions running
- [ ] ✅ Workflow passed (green ✓)
- [ ] 🎉 **DONE!**

---

## 📞 Need Help?

1. Review logs: `npm test -- --verbose`
2. Check documentation: `TESTING_README.md`
3. See architecture: `CART_ARCHITECTURE.md`
4. Review workflow: `.github/workflows/test.yml`

**Good luck! 🚀**
