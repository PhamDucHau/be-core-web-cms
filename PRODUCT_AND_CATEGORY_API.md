# Product API & Category API

Tài liệu API cho **Product** và **Category** (danh mục sản phẩm).

**Base URL:** `http://localhost:3000`  
**Authentication:** Tất cả endpoint đều yêu cầu JWT. Gửi header:
```http
Authorization: Bearer <accessToken>
```

Lấy token qua `POST /auth/login` (xem USER_API.md).

---

# PHẦN 1 – PRODUCT API

Controller: `GET|POST|PUT|DELETE|PATCH /products`

**Status:** `DRAFT` | `ACTIVE` | `INACTIVE`

---

## 1.1. Create Product – `POST /products`

| Method | Endpoint   | Auth   |
|--------|------------|--------|
| POST   | `/products` | Bearer |

**Request body:**

| Field            | Type    | Bắt buộc | Mô tả |
|------------------|---------|----------|--------|
| sku              | string  | Có       | Mã SKU (unique), 1–50 ký tự |
| name             | string  | Có       | Tên sản phẩm, 1–200 ký tự |
| slug             | string  | Không    | Slug URL (nếu không gửi sẽ tự sinh từ name) |
| description      | string  | Không    | Mô tả đầy đủ (HTML/Markdown) |
| shortDescription | string  | Không    | Mô tả ngắn, tối đa 500 ký tự |
| price            | number  | Có       | Giá gốc, ≥ 0 |
| salePrice        | number  | Không    | Giá khuyến mãi, phải < price |
| currency         | string  | Không    | Mặc định `VND` |
| stockQuantity     | number  | Không    | Tồn kho, mặc định 0 |
| status           | string  | Không    | `DRAFT` \| `ACTIVE` \| `INACTIVE`, mặc định `DRAFT` |
| categoryId       | string  | Không    | ObjectId category |
| brand            | string  | Không    | Thương hiệu |
| thumbnailUrl     | string  | Không    | URL ảnh đại diện |
| images           | string[]| Không    | Danh sách URL ảnh |
| weight           | number  | Không    | Cân nặng (gram), ≥ 0 |
| dimensions       | object  | Không    | `{ length?, width?, height? }` (cm) |
| tags             | string[]| Không    | Tags tìm kiếm |

**Ví dụ request:**
```json
{
  "sku": "SKU-001-BLK-L",
  "name": "Premium Wireless Headphones",
  "slug": "premium-wireless-headphones",
  "description": "Experience crystal-clear audio.",
  "shortDescription": "Premium wireless headphones",
  "price": 2990000,
  "salePrice": 2490000,
  "currency": "VND",
  "stockQuantity": 100,
  "status": "ACTIVE",
  "categoryId": "507f1f77bcf86cd799439012",
  "brand": "Sony",
  "thumbnailUrl": "https://example.com/thumb.jpg",
  "images": ["https://example.com/img1.jpg"],
  "weight": 500,
  "dimensions": { "length": 20, "width": 15, "height": 10 },
  "tags": ["electronics", "audio"]
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "SKU-001-BLK-L",
    "name": "Premium Wireless Headphones",
    "price": 2990000,
    "salePrice": 2490000,
    "stockQuantity": 100,
    "status": "ACTIVE",
    "categoryId": "507f1f77bcf86cd799439012",
    "brand": "Sony",
    "thumbnailUrl": "https://example.com/thumb.jpg",
    "tags": ["electronics", "audio"]
  }'
```

**Response 201:**
```json
{
  "message": "Product created successfully",
  "data": { "_id": "...", "sku": "SKU-001-BLK-L", "name": "...", ... }
}
```

**Lỗi:** `400` validation, `401` chưa đăng nhập, `409` SKU hoặc slug đã tồn tại.

---

## 1.2. Read – Danh sách products – `GET /products`

| Method | Endpoint   | Auth   |
|--------|------------|--------|
| GET    | `/products` | Bearer |

**Query params:**

| Param     | Type   | Mô tả |
|-----------|--------|--------|
| search    | string | Tìm theo name, SKU, description |
| minPrice  | number | Giá tối thiểu |
| maxPrice  | number | Giá tối đa |
| categoryId| string | Lọc theo category ID |
| status    | string | `DRAFT` \| `ACTIVE` \| `INACTIVE` |
| brand     | string | Lọc theo brand |
| isInStock | boolean| Lọc còn hàng / hết hàng |
| tags      | string | Tags cách nhau bởi dấu phẩy |
| page      | string | Số trang hoặc `all` (lấy hết) |
| limit     | number | Số bản ghi/trang (mặc định 10) |
| sortBy    | string | `price` \| `createdAt` \| `name` \| `ratingAverage` \| `stockQuantity` |
| sortOrder | string | `asc` \| `desc` |

**cURL:**
```bash
# Phân trang mặc định
curl -X GET "http://localhost:3000/products?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# Tìm kiếm + filter + sort
curl -X GET "http://localhost:3000/products?search=wireless&minPrice=1000000&maxPrice=5000000&status=ACTIVE&sortBy=price&sortOrder=asc&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# Lấy tất cả
curl -X GET "http://localhost:3000/products?page=all" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "data": [...], "pagination": { "total", "page", "limit", "totalPages", "hasNextPage", "hasPrevPage" } }`

---

## 1.3. Read – Chi tiết product – `GET /products/:id`

| Method | Endpoint       | Auth   |
|--------|----------------|--------|
| GET    | `/products/:id` | Bearer |

**cURL:**
```bash
curl -X GET "http://localhost:3000/products/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:**
```json
{
  "message": "Product retrieved successfully",
  "data": { "_id": "...", "sku": "...", "name": "...", "price": 2990000, ... }
}
```

**Lỗi:** `400` ID không hợp lệ, `401` chưa đăng nhập, `404` không tìm thấy.

---

## 1.4. Update Product – `PUT /products/:id`

| Method | Endpoint       | Auth   |
|--------|----------------|--------|
| PUT    | `/products/:id` | Bearer |

Chỉ gửi các field cần cập nhật (cùng cấu trúc Create, tất cả optional).

**cURL:**
```bash
curl -X PUT "http://localhost:3000/products/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Premium Wireless Headphones (Updated)",
    "price": 2890000,
    "salePrice": 2390000,
    "stockQuantity": 80,
    "status": "ACTIVE"
  }'
```

**Response 200:** `{ "message": "Product updated successfully", "data": { ... } }`

**Lỗi:** `400` validation, `401`, `404`, `409` SKU/slug trùng.

---

## 1.5. Delete Product (soft) – `DELETE /products/:id`

| Method | Endpoint       | Auth   |
|--------|----------------|--------|
| DELETE | `/products/:id` | Bearer |

Soft delete: set `isDeleted: true`, có thể restore.

**cURL:**
```bash
curl -X DELETE "http://localhost:3000/products/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "message": "Product deleted successfully", "id": "507f1f77bcf86cd799439011" }`

---

## 1.6. Restore Product – `PATCH /products/:id/restore`

| Method | Endpoint                    | Auth   |
|--------|-----------------------------|--------|
| PATCH  | `/products/:id/restore`     | Bearer |

**cURL:**
```bash
curl -X PATCH "http://localhost:3000/products/507f1f77bcf86cd799439011/restore" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "message": "Product restored successfully", "data": { ... } }`

---

## 1.7. Update Stock – `PATCH /products/:id/stock`

| Method | Endpoint                  | Auth   |
|--------|---------------------------|--------|
| PATCH  | `/products/:id/stock`     | Bearer |

**Request body:**
```json
{ "quantity": 150 }
```

**cURL:**
```bash
curl -X PATCH "http://localhost:3000/products/507f1f77bcf86cd799439011/stock" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 150}'
```

**Response 200:** `{ "message": "Stock updated successfully", "data": { "_id": "...", "stockQuantity": 150, "isInStock": true } }`

`isInStock` được tính tự động theo `stockQuantity`.

---

## 1.8. Bulk Update Status – `PATCH /products/bulk/status`

| Method | Endpoint                    | Auth   |
|--------|-----------------------------|--------|
| PATCH  | `/products/bulk/status`     | Bearer |

**Request body:**
```json
{
  "ids": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "status": "INACTIVE"
}
```

**cURL:**
```bash
curl -X PATCH "http://localhost:3000/products/bulk/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": ["507f1f77bcf86cd799439011","507f1f77bcf86cd799439012"], "status": "INACTIVE"}'
```

**Response 200:** `{ "message": "Products updated successfully", "modifiedCount": 2 }`

---

# PHẦN 2 – CATEGORY API (Product Category)

Controller: `GET|POST|PUT|DELETE|PATCH /categories`

**Status:** `DRAFT` | `ACTIVE` | `INACTIVE`

Category hỗ trợ cấu trúc cây (parent-child). Root category có `parentId: null`, level = 0.

---

## 2.1. Create Category – `POST /categories`

| Method | Endpoint      | Auth   |
|--------|---------------|--------|
| POST   | `/categories` | Bearer |

**Request body:**

| Field       | Type   | Bắt buộc | Mô tả |
|-------------|--------|----------|--------|
| name        | string | Có       | Tên danh mục, 1–200 ký tự |
| slug        | string | Không    | Slug URL (tự sinh từ name nếu không gửi) |
| description | string | Không    | Mô tả |
| imageUrl    | string | Không    | URL ảnh danh mục |
| parentId    | string | Không    | ObjectId category cha (null/không gửi = root) |
| status      | string | Không    | `DRAFT` \| `ACTIVE` \| `INACTIVE`, mặc định `DRAFT` |
| sortOrder   | number | Không    | Thứ tự hiển thị, ≥ 0, mặc định 0 |

**Ví dụ request:**
```json
{
  "name": "Electronics",
  "slug": "electronics",
  "description": "Electronic devices and accessories",
  "imageUrl": "https://example.com/images/electronics.jpg",
  "parentId": null,
  "status": "ACTIVE",
  "sortOrder": 0
}
```

**cURL:**
```bash
# Root category
curl -X POST http://localhost:3000/categories \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Electronics",
    "slug": "electronics",
    "description": "Electronic devices and accessories",
    "status": "ACTIVE",
    "sortOrder": 0
  }'

# Category con (có parentId)
curl -X POST http://localhost:3000/categories \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Phones",
    "slug": "phones",
    "parentId": "507f1f77bcf86cd799439011",
    "status": "ACTIVE",
    "sortOrder": 1
  }'
```

**Response 201:** `{ "message": "Category created successfully", "data": { "_id": "...", "name": "Electronics", "level": 0, "ancestors": [], ... } }`

**Lỗi:** `400` validation, `401`, `404` parent không tồn tại, `409` slug trùng.

---

## 2.2. Read – Danh sách categories – `GET /categories`

| Method | Endpoint     | Auth   |
|--------|--------------|--------|
| GET    | `/categories`| Bearer |

**Query params:**

| Param         | Type    | Mô tả |
|---------------|---------|--------|
| search        | string  | Tìm theo name, description |
| parentId      | string  | Lọc theo parent (dùng `root` cho category gốc) |
| status        | string  | `DRAFT` \| `ACTIVE` \| `INACTIVE` |
| level         | number  | Cấp (0 = root) |
| page          | string  | Số trang hoặc `all` |
| limit         | number  | Số bản ghi/trang (mặc định 10) |
| sortBy        | string  | `name` \| `createdAt` \| `sortOrder` \| `productCount` |
| sortOrder     | string  | `asc` \| `desc` |
| includeChildren| boolean | Có include children hay không |

**cURL:**
```bash
# Phân trang
curl -X GET "http://localhost:3000/categories?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# Chỉ root
curl -X GET "http://localhost:3000/categories?parentId=root&page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"

# Tìm kiếm + sort
curl -X GET "http://localhost:3000/categories?search=electronics&status=ACTIVE&sortBy=sortOrder&sortOrder=asc" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "data": [...], "pagination": { "total", "page", "limit", "totalPages", "hasNextPage", "hasPrevPage" } }`

---

## 2.3. Read – Cây danh mục – `GET /categories/tree`

| Method | Endpoint           | Auth   |
|--------|--------------------|--------|
| GET    | `/categories/tree` | Bearer |

Trả về category dạng cây (có `children`).

**Query:** `parentId` (optional) – ID parent để lấy cây con; bỏ trống hoặc `root` = cây từ gốc.

**cURL:**
```bash
curl -X GET "http://localhost:3000/categories/tree" \
  -H "Authorization: Bearer $TOKEN"

# Cây con của một category
curl -X GET "http://localhost:3000/categories/tree?parentId=507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "message": "Category tree retrieved successfully", "data": [ { "_id", "name", "slug", "level", "children": [ ... ] }, ... ] }`

---

## 2.4. Read – Chi tiết category – `GET /categories/:id`

| Method | Endpoint          | Auth   |
|--------|-------------------|--------|
| GET    | `/categories/:id` | Bearer |

**cURL:**
```bash
curl -X GET "http://localhost:3000/categories/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "message": "Category retrieved successfully", "data": { "_id", "name", "slug", "description", "imageUrl", "parentId", "level", "ancestors", "productCount", "status", "sortOrder", ... } }`

---

## 2.5. Update Category – `PUT /categories/:id`

| Method | Endpoint          | Auth   |
|--------|-------------------|--------|
| PUT    | `/categories/:id` | Bearer |

Chỉ gửi field cần sửa (cùng cấu trúc Create, tất cả optional).

**cURL:**
```bash
curl -X PUT "http://localhost:3000/categories/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Electronics", "status": "ACTIVE", "sortOrder": 1}'
```

**Response 200:** `{ "message": "Category updated successfully", "data": { ... } }`

**Lỗi:** `400`, `401`, `404`, `409` slug trùng. Đổi `parentId` phải đảm bảo parent tồn tại và không tạo vòng tham chiếu.

---

## 2.6. Delete Category (soft) – `DELETE /categories/:id`

| Method | Endpoint          | Auth   |
|--------|-------------------|--------|
| DELETE | `/categories/:id` | Bearer |

Soft delete: set `isDeleted: true`. **Không xóa được** nếu category còn category con (phải xóa hoặc chuyển con trước).

**cURL:**
```bash
curl -X DELETE "http://localhost:3000/categories/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "message": "Category deleted successfully", "id": "507f1f77bcf86cd799439011" }`

**Lỗi:** `400` khi category có con.

---

## 2.7. Restore Category – `PATCH /categories/:id/restore`

| Method | Endpoint                     | Auth   |
|--------|------------------------------|--------|
| PATCH  | `/categories/:id/restore`    | Bearer |

**cURL:**
```bash
curl -X PATCH "http://localhost:3000/categories/507f1f77bcf86cd799439011/restore" \
  -H "Authorization: Bearer $TOKEN"
```

**Response 200:** `{ "message": "Category restored successfully", "data": { ... } }`

---

# Tóm tắt

| API       | Create | Read (list)     | Read (one)   | Update | Delete (soft) | Khác |
|-----------|--------|-----------------|--------------|--------|----------------|------|
| Product   | POST /products | GET /products   | GET /products/:id | PUT /products/:id | DELETE /products/:id | PATCH :id/restore, PATCH :id/stock, PATCH bulk/status |
| Category  | POST /categories | GET /categories | GET /categories/:id | PUT /categories/:id | DELETE /categories/:id | GET /categories/tree, PATCH :id/restore |

**Ghi chú:**
- Thay `$TOKEN` bằng `accessToken` từ login.
- Thay các ID mẫu (`507f1f77bcf86cd799439011`, ...) bằng ID thật từ hệ thống.
- Port mặc định `3000`; đổi base URL nếu chạy port khác.
