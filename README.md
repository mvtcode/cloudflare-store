# Cloudflare Store - Upload Demo

Project demo để test upload file lên Cloudflare Images và Cloudflare R2 sử dụng presigned URLs.

## Tính năng

- ✅ **Cloudflare Images**: Direct upload URL cho ảnh
- ✅ **Cloudflare R2**: Presigned PUT URL cho file bất kỳ
- ✅ **Express.js** server với API endpoints
- ✅ **Frontend** đơn giản để test upload

## Cài đặt

1. **Clone project**:
   ```bash
   git clone https://github.com/mvtcode/cloudflare-store.git
   cd cloudflare-store
   ```

2. **Cài đặt dependencies**:
   ```bash
   npm ci
   ```

3. **Cấu hình Cloudflare**:
   - Copy file template:
   ```bash
   cp env.template .env
   ```
   
   - Cập nhật file `.env` với thông tin Cloudflare thực tế:
   ```env
   PORT=3000
   
   # Cloudflare Images
   CF_ACCOUNT_ID=your_account_id
   CF_IMAGES_API_TOKEN=your_api_token
   
   # Cloudflare R2 (S3 compatible)
   R2_BUCKET=your_bucket_name
   R2_ENDPOINT=https://your_account_id.r2.cloudflarestorage.com
   R2_ACCESS_KEY=your_account_key
   R2_SECRET_KEY=your_account_secret_key
   ```

## Lấy thông tin Cloudflare

### 1. Cloudflare Images API Token
1. Vào [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Copy **Account ID** từ sidebar bên phải
3. Tạo **Images API Token**:
   - Vào [API Tokens](https://dash.cloudflare.com/profile/api-tokens)
   - Click **"Create Token"**
   - Chọn **"Use template"** → **"Read and write to Cloudflare Stream and Images"**
   - Account Resources: `Include - All accounts` (hoặc chọn account cụ thể)
   - Click **"Continue to summary"** → **"Create Token"**
   - **Copy token** (chỉ hiển thị 1 lần!)

### 2. Cloudflare R2 Credentials
1. Vào [Cloudflare Dashboard](https://dash.cloudflare.com) → **R2 Object Storage**
2. Tạo bucket mới (nếu chưa có)
3. Tạo **R2 API Token**:
   - Vào [R2 API Tokens](https://dash.cloudflare.com/?to=/:account/r2/api-tokens)
   - Click **"Create account API Token"**
   - Permissions: **Object Read & Write**
   - Account Resources: `Include - All accounts` (hoặc chọn account cụ thể)
   - Click **"Create API Token"**
   - **Copy Access Key ID và Secret Access Key** (chỉ hiển thị 1 lần!)

### 3. R2 Endpoint URL
- Format: `https://<your_account_id>.r2.cloudflarestorage.com`
- Thay `<your_account_id>` bằng Account ID thực tế

### 4. Cấu hình CORS cho R2 (Quan trọng!)
Để upload file lên R2 từ browser, bạn cần cấu hình CORS:

1. **Vào R2 Dashboard**:
   - [Cloudflare Dashboard](https://dash.cloudflare.com) → **R2 Object Storage**
   - Chọn bucket của bạn

2. **Cấu hình CORS**:
   - Vào **Settings** → **CORS policy**
   - Click **"Add CORS policy"**
   - Cấu hình như sau:

   ```json
   [
     {
       "AllowedOrigins": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

3. **Hoặc cấu hình CORS cụ thể cho domain**:
   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

4. **Lưu cấu hình** và đợi vài phút để có hiệu lực

**Lưu ý**: Không cấu hình CORS sẽ gây lỗi khi upload từ browser!

## Chạy project

```bash
npm start
```

Server sẽ chạy tại `http://localhost:3000`

## API Endpoints

### 1. Cloudflare Images - Direct Upload
```
POST /api/images/direct-upload
```
- Tạo direct upload URL cho Cloudflare Images
- Trả về `uploadURL` và `id` để client upload trực tiếp

### 2. Cloudflare R2 - Presigned PUT URL
```
POST /api/r2/presign
Body: { "key": "uploads/file.jpg", "contentType": "image/jpeg" }
```
- Tạo presigned PUT URL cho R2
- Trả về `url`, `method`, `key` để client upload

## Cách sử dụng

1. **Upload ảnh lên Cloudflare Images**:
   - Chọn file ảnh
   - Click "Upload to Images"
   - File sẽ được upload trực tiếp lên Cloudflare Images

2. **Upload file lên R2**:
   - Chọn file bất kỳ
   - Nhập key (ví dụ: `uploads/document.pdf`)
   - Click "Upload to R2"
   - File sẽ được upload lên R2 bucket

## Cấu trúc project

```
cloudflare-store/
├── server.js              # Express server với API endpoints
├── public/
│   └── index.html         # Frontend demo
├── package.json           # Dependencies
├── .env                   # Environment variables (tạo từ .env.example)
└── README.md             # Documentation
```

## Dependencies

- **express**: Web server
- **@aws-sdk/client-s3**: S3 client cho R2
- **@aws-sdk/s3-request-presigner**: Tạo presigned URLs
- **node-fetch**: HTTP client
- **dotenv**: Load environment variables

## Troubleshooting

### Lỗi "Missing CF config in .env"
- Kiểm tra file `.env` có tồn tại không
- Đảm bảo `CF_ACCOUNT_ID` và `CF_IMAGES_API_TOKEN` đã được set

### Lỗi "CF Images API error"
- Kiểm tra Account ID có đúng không
- Kiểm tra API Token có quyền Images:Edit không
- Đảm bảo Cloudflare Images đã được enable cho account

### Lỗi "Missing R2 config in .env"
- Kiểm tra các biến R2 trong file `.env`
- Đảm bảo R2 credentials có quyền Read & Write

### Lỗi upload "Must be uploaded as a form"
- Đây là lỗi từ Cloudflare API, thường do endpoint không đúng
- Server đã được cấu hình để sử dụng endpoint v1 thay vì v2

### Lỗi CORS khi upload R2
- **Lỗi**: `Access to fetch at 'https://...' from origin 'http://localhost:3000' has been blocked by CORS policy`
- **Giải pháp**: Cấu hình CORS cho R2 bucket như hướng dẫn ở trên
- **Kiểm tra**: Vào R2 Dashboard → Settings → CORS policy để xem cấu hình hiện tại

### Lỗi "The request signature we calculated does not match"
- Kiểm tra R2 credentials có đúng không
- Đảm bảo R2_ACCESS_KEY và R2_SECRET_KEY đã được set đúng
- Kiểm tra R2_ENDPOINT có đúng format không

## License

MIT

## Author

Email: [macvantan@gmail.com](mailto:macvantan@gmail.com)

Fb: [fb/mvt.hp.star](https://www.facebook.com/mvt.hp.star)

Skype: [trai_12a1](skype:trai_12a1?chat)