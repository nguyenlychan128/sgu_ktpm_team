# GitHub Actions Setup Guide

## 🔐 Cấu hình Permissions

Để GitHub Actions có thể tạo Issues tự động, bạn cần đảm bảo permissions được cấu hình đúng:

### Bước 1: Kiểm tra Repository Settings

1. Vào repository của bạn trên GitHub
2. Chọn **Settings** > **Actions** > **General**
3. Scroll xuống phần **Workflow permissions**
4. Chọn một trong hai options:
   - **Read and write permissions** (Recommended) - Cho phép workflow tạo issues
   - Hoặc tick vào **Allow GitHub Actions to create and approve pull requests**

### Bước 2: Verify GITHUB_TOKEN

File workflow đã được cấu hình sử dụng `${{ secrets.GITHUB_TOKEN }}` - đây là token tự động được GitHub cung cấp.

**Không cần** tạo Personal Access Token riêng!

### Bước 3: Test Workflow

1. Push code lên branch `Tuan`, `main`, hoặc `develop`
2. Vào tab **Actions**
3. Chờ workflow chạy xong
4. Kiểm tra kết quả

## 🧪 Test Workflow Locally (Optional)

Bạn có thể test workflow locally bằng [act](https://github.com/nektos/act):

```bash
# Install act
# Windows (với chocolatey)
choco install act-cli

# Run workflow locally
cd sgu_ktpm_team
act push -W .github/workflows/test.yml
```

## 📋 Checklist

- [ ] Đã cài đặt dependencies: `npm install`
- [ ] Tests chạy thành công local: `npm test`
- [ ] Đã commit tất cả files cần thiết
- [ ] Đã push lên GitHub
- [ ] Đã kiểm tra Workflow permissions trong Settings
- [ ] Workflow đã chạy thành công trên GitHub Actions

## 🐛 Troubleshooting

### Issue không được tạo tự động

**Nguyên nhân**: Thiếu permissions

**Giải pháp**:

1. Vào **Settings** > **Actions** > **General**
2. Chọn **Read and write permissions**
3. Click **Save**
4. Re-run failed workflow

### Workflow fail với lỗi "npm ci"

**Nguyên nhân**: Thiếu hoặc conflict trong `package-lock.json`

**Giải pháp**:

```bash
cd DoAn/SGU_KTPM/Plant_BE
rm -rf node_modules package-lock.json
npm install
git add package-lock.json
git commit -m "Update package-lock.json"
git push
```

## 📞 Support

Nếu vẫn gặp vấn đề, check:

1. Logs trong Actions tab
2. GitHub Issues đã tạo
3. File TESTING_README.md

---

**Note**: GitHub Actions free tier cho phép:

- 2,000 minutes/month cho private repos
- Unlimited cho public repos
