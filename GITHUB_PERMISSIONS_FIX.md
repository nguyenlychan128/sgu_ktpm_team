# 🔧 GitHub Actions Permissions Setup

## ⚠️ Lỗi "Create issue on test failure" - Cách khắc phục

Nếu GitHub Actions bị lỗi ở bước "Create issue on test failure", đó là do **thiếu permissions**.

---

## ✅ Cách sửa (2 bước)

### Bước 1: Cấu hình Workflow Permissions

1. Vào GitHub repository của bạn
2. Click **Settings** (tab Settings)
3. Bên trái, click **Actions** → **General**
4. Scroll xuống phần **"Workflow permissions"**
5. Chọn: **"Read and write permissions"** ✅
6. Check vào: **"Allow GitHub Actions to create and approve pull requests"** ✅
7. Click **Save**

### Bước 2: Bật Issues (nếu chưa bật)

1. Vẫn ở **Settings**
2. Scroll xuống phần **"Features"**
3. Đảm bảo **"Issues"** được check ✅
4. Click **Save changes** (nếu có)

---

## 📸 Screenshots hướng dẫn

### Workflow Permissions

```
Settings → Actions → General → Workflow permissions

○ Read repository contents and packages permissions
● Read and write permissions  ← Chọn cái này

☑ Allow GitHub Actions to create and approve pull requests  ← Check vào
```

### Features

```
Settings → General → Features

☑ Restrict editing to collaborators only
☑ Issues  ← Đảm bảo được check
☑ Preserve this repository
☐ Sponsorships
☑ Discussions
☑ Projects
```

---

## 🔍 Kiểm tra sau khi sửa

### Test lại workflow:

```bash
# Tạo một commit nhỏ để trigger workflow
git commit --allow-empty -m "test: trigger workflow to verify permissions"
git push origin Tuan
```

### Hoặc chạy thủ công:

1. Vào tab **Actions**
2. Click vào workflow **"Unit Tests CI"**
3. Click nút **"Run workflow"**
4. Chọn branch **"Tuan"**
5. Click **"Run workflow"**

---

## ✅ Kết quả mong đợi

Sau khi sửa permissions, nếu tests **FAIL**, workflow sẽ:

1. ✅ Chạy tests
2. ✅ Upload coverage reports
3. ✅ **Tạo GitHub Issue tự động** (không lỗi nữa)
4. ❌ Fail workflow (để prevent merge)

Nếu tests **PASS**:

1. ✅ Chạy tests
2. ✅ Upload coverage reports
3. ✅ Workflow success (màu xanh)
4. ✅ Safe to merge

---

## 🐛 Nếu vẫn gặp lỗi

### Lỗi: "Resource not accessible by integration"

**Nguyên nhân:** GITHUB_TOKEN không có quyền tạo issues

**Giải pháp:**

1. Check lại Workflow permissions (Bước 1 ở trên)
2. Đảm bảo chọn **"Read and write permissions"**
3. Save và retry workflow

### Lỗi: "Validation Failed: assignees"

**Nguyên nhân:** User không phải collaborator, không thể assign

**Giải pháp:** Đã được sửa trong workflow mới (đã remove `assignees`)

### Lỗi: "Issues are disabled for this repository"

**Nguyên nhân:** Issues chưa được bật

**Giải pháp:** Follow Bước 2 ở trên để bật Issues

---

## 📝 Giải thích về Permissions

### GITHUB_TOKEN

GitHub Actions tự động tạo một token (`GITHUB_TOKEN`) cho mỗi workflow run.

**Default permissions (cũ):**

- ❌ Chỉ đọc repository
- ❌ Không thể tạo issues
- ❌ Không thể comment

**Sau khi set "Read and write":**

- ✅ Đọc repository
- ✅ Tạo & update issues
- ✅ Comment vào issues/PRs
- ✅ Upload artifacts

---

## 🎯 Checklist cuối cùng

Trước khi push/retry workflow, đảm bảo:

- [ ] Workflow permissions = **"Read and write"** ✅
- [ ] Allow create PRs = **Checked** ✅
- [ ] Issues = **Enabled** ✅
- [ ] Workflow file đã được update (removed assignees)
- [ ] Tests pass locally:
  ```bash
  cd DoAn/SGU_KTPM/Plant_BE && npm test
  cd ../Plant_FE && npm test
  ```

---

## 🔄 Retry workflow

Sau khi sửa permissions:

### Cách 1: Re-run failed jobs

1. Vào tab **Actions**
2. Click vào workflow run bị fail
3. Click **"Re-run failed jobs"**

### Cách 2: Push commit mới

```bash
git add .
git commit -m "fix: update workflow permissions"
git push origin Tuan
```

---

## ✨ Kết quả

Sau khi setup đúng, workflow sẽ hoạt động như sau:

```
┌─────────────────────────────────┐
│  Push code to GitHub            │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  GitHub Actions Trigger         │
│  - test-backend (Node 18 & 20)  │
│  - test-frontend (Cart tests)   │
└────────────┬────────────────────┘
             │
             ├─── Tests PASS ─────────┐
             │                        │
             │                        ▼
             │              ┌──────────────────┐
             │              │ ✅ Success       │
             │              │ Upload coverage  │
             │              │ Workflow green   │
             │              └──────────────────┘
             │
             └─── Tests FAIL ─────────┐
                                      │
                                      ▼
                            ┌──────────────────┐
                            │ ❌ Failure       │
                            │ Upload coverage  │
                            │ ✅ Create Issue  │ ← Không lỗi nữa!
                            │ Workflow red     │
                            └──────────────────┘
```

---

**🎉 Xong! Workflow sẽ chạy ngon lành!**
