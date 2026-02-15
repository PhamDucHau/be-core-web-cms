# User API

Tài liệu API quản lý User: Create, Read, Update, Delete.

**Base URL:** `http://localhost:3000` (đổi port nếu server chạy khác)

**Authentication:** Hầu hết endpoint dùng JWT. Gửi header:
```http
Authorization: Bearer <accessToken>
```

Lấy token qua **Login** (xem bên dưới).

---

## 1. Login (lấy token)

Dùng để lấy `accessToken` cho các API cần bảo mật.

| Method | Endpoint     | Auth |
|--------|--------------|------|
| POST   | `/auth/login` | Không |

**Request body:**

| Field    | Type   | Bắt buộc | Mô tả     |
|----------|--------|----------|-----------|
| email    | string | Có       | Email user |
| password | string | Có       | Mật khẩu   |

**Ví dụ request:**
```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Ví dụ response 200:**
```json
{
  "user": { "_id": "...", "name": "...", "email": "..." },
  "token": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "your_password"}'
```

**Lưu token vào biến (dùng cho các lệnh sau):**
```bash
export TOKEN="<dán accessToken vào đây>"
```

---

## 2. Create User

Có hai cách tạo user:

- **Đăng ký công khai (không cần token):** `POST /auth/create`
- **Admin tạo user (cần token):** `POST /users`

### 2.1. Đăng ký user – `POST /auth/create`

| Method | Endpoint        | Auth |
|--------|-----------------|------|
| POST   | `/auth/create`  | Không |

**Request body – Tạo bằng email/password:**
| Field             | Type    | Bắt buộc | Mô tả                |
|-------------------|---------|----------|----------------------|
| name              | string  | Có       | Tên user             |
| email             | string  | Có       | Email (unique)        |
| password          | string  | Có*      | Mật khẩu (*nếu không có uid) |
| securityConfirmed | boolean | Không    | Mặc định false       |

**Request body – Tạo bằng Firebase UID:**
| Field   | Type   | Bắt buộc | Mô tả        |
|---------|--------|----------|-------------|
| name    | string | Có       | Tên user    |
| email   | string | Có       | Email       |
| uid     | string | Có       | Firebase UID |

**cURL – Tạo bằng password:**
```bash
curl -X POST http://localhost:3000/auth/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nguyễn Văn A",
    "email": "nguyenvana@example.com",
    "password": "password123",
    "securityConfirmed": true
  }'
```

**cURL – Tạo bằng Firebase UID:**
```bash
curl -X POST http://localhost:3000/auth/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Trần Thị B",
    "email": "tranthib@example.com",
    "uid": "firebase_uid_123",
    "securityConfirmed": false
  }'
```

---

### 2.2. Admin tạo user – `POST /users`

| Method | Endpoint  | Auth      |
|--------|-----------|-----------|
| POST   | `/users`  | Bearer JWT |

**Request body:**
| Field             | Type    | Bắt buộc | Mô tả                |
|-------------------|---------|----------|----------------------|
| name              | string  | Có       | Tên user             |
| email             | string  | Có       | Email (unique)        |
| password          | string  | Không*   | Mật khẩu (*bắt buộc nếu không có uid) |
| uid               | string  | Không    | Firebase UID (nếu có thì không cần password) |
| role              | string  | Không    | ObjectId của Role    |
| securityConfirmed | boolean | Không    | Mặc định false       |

**cURL:**
```bash
# Tạo user có password + role
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nguyễn Văn A",
    "email": "nguyenvana@example.com",
    "password": "password123",
    "role": "694440447fe786abf5ec226f",
    "securityConfirmed": true
  }'

# Tạo user với Firebase UID (không password)
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Trần Thị B",
    "email": "tranthib@example.com",
    "uid": "firebase_uid_123",
    "role": "694440447fe786abf5ec226f",
    "securityConfirmed": false
  }'
```

**Response 201:** Trả về document user (có `_id`, `name`, `email`, `role` populated, v.v.).

**Lỗi thường gặp:**
- `400` – Email đã tồn tại, UID đã tồn tại, hoặc Role không tồn tại.

---

## 3. Read User

### 3.1. Danh sách user – `GET /users`

| Method | Endpoint  | Auth      |
|--------|-----------|-----------|
| GET    | `/users`  | Bearer JWT |

**Query params:**
| Param   | Type   | Mô tả |
|---------|--------|-------|
| page    | string | Số trang (vd: `1`) hoặc `all` để lấy hết |
| limit   | number | Số bản ghi mỗi trang (mặc định 10) |
| search  | string | Tìm theo tên hoặc email |
| role    | string | ObjectId role để lọc theo role |

**Ví dụ response 200 (có phân trang):**
```json
{
  "data": [
    {
      "_id": "69444176d6cb417e5daee433",
      "name": "Nguyễn Văn A",
      "email": "nguyenvana@example.com",
      "role": { "_id": "694440447fe786abf5ec226f", "name": "Admin" },
      "securityConfirmed": true,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

**cURL:**
```bash
# Phân trang
curl -X GET "http://localhost:3000/users?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Lấy tất cả
curl -X GET "http://localhost:3000/users?page=all" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Tìm kiếm
curl -X GET "http://localhost:3000/users?search=Nguyen&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Lọc theo role
curl -X GET "http://localhost:3000/users?role=694440447fe786abf5ec226f&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

---

### 3.2. Chi tiết user theo ID – `GET /users/:id`

| Method | Endpoint     | Auth      |
|--------|--------------|-----------|
| GET    | `/users/:id` | Bearer JWT |

**cURL:**
```bash
curl -X GET "http://localhost:3000/users/69444176d6cb417e5daee433" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Response 200:** Một document user (có role populated).

**Response 404:** `"Không tìm thấy user"`.

---

## 4. Update User – `PUT /users/:id`

| Method | Endpoint     | Auth      |
|--------|--------------|-----------|
| PUT    | `/users/:id` | Bearer JWT |

**Request body (tất cả field đều optional, chỉ gửi field cần đổi):**
| Field             | Type    | Mô tả                |
|-------------------|---------|----------------------|
| name              | string  | Tên user             |
| email             | string  | Email (phải unique)   |
| password          | string  | Mật khẩu mới         |
| uid               | string  | Firebase UID         |
| role              | string  | ObjectId Role        |
| securityConfirmed | boolean | Trạng thái xác thực  |

**cURL:**
```bash
# Đổi tên và email
curl -X PUT "http://localhost:3000/users/69444176d6cb417e5daee433" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Hậu Phạm Đức", "email": "newemail@example.com"}'

# Đổi mật khẩu
curl -X PUT "http://localhost:3000/users/69444176d6cb417e5daee433" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"password": "newpassword123"}'

# Đổi role
curl -X PUT "http://localhost:3000/users/69444176d6cb417e5daee433" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role": "694440447fe786abf5ec226f"}'

# Đổi securityConfirmed
curl -X PUT "http://localhost:3000/users/69444176d6cb417e5daee433" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"securityConfirmed": true}'
```

**Response 200:** User đã cập nhật (role populated).

**Lỗi:** `404` nếu không tìm thấy user; `400` nếu email/uid trùng hoặc role không tồn tại.

---

## 5. Delete User – `DELETE /users/:id`

| Method | Endpoint     | Auth      |
|--------|--------------|-----------|
| DELETE | `/users/:id` | Bearer JWT |

Xóa vĩnh viễn user khỏi database.

**cURL:**
```bash
curl -X DELETE "http://localhost:3000/users/69444176d6cb417e5daee433" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Response 200:**
```json
{
  "message": "Xóa user thành công",
  "id": "69444176d6cb417e5daee433"
}
```

**Response 404:** `"Không tìm thấy user"`.

---

## Tóm tắt

| Hành động | Method | Endpoint        | Auth   |
|-----------|--------|-----------------|--------|
| Login     | POST   | `/auth/login`   | Không  |
| Create (đăng ký) | POST | `/auth/create`  | Không  |
| Create (admin)  | POST | `/users`        | Bearer |
| Read list | GET    | `/users`        | Bearer |
| Read one  | GET    | `/users/:id`    | Bearer |
| Update    | PUT    | `/users/:id`    | Bearer |
| Delete    | DELETE | `/users/:id`    | Bearer |

**Ghi chú:**
- Thay `$TOKEN` bằng giá trị `token.accessToken` từ response login.
- Thay `69444176d6cb417e5daee433`, `694440447fe786abf5ec226f` bằng ID thật từ hệ thống.
- Port mặc định `3000`; đổi base URL nếu chạy port khác.
