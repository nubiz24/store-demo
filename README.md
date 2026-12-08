# GMJ Sport — Cửa hàng đồ thể thao nam (React Native + Spring Boot + MySQL)

Dự án demo cửa hàng đồ thể thao nam, với 14 sản phẩm thuộc 5 danh mục gồm áo, quần, giày, dụng cụ tập và phụ kiện thể thao.

| Nghiệp vụ | Màn hình app | API |
|---|---|---|
| Đăng nhập / Đăng ký | `LoginScreen`, `RegisterScreen` | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` |
| Danh sách sản phẩm (tìm kiếm, lọc danh mục, sắp xếp, tải thêm) | `HomeScreen` | `GET /api/products`, `GET /api/categories` |
| Chi tiết sản phẩm | `ProductDetailScreen` | `GET /api/products/{id}` |
| Thêm / sửa / xoá giỏ hàng | `CartScreen` + badge ở tab | `GET\|POST\|PUT\|DELETE /api/cart...` |
| Thông tin khách + đăng xuất | `ProfileScreen` | `GET /api/auth/me` |

```
store-demo/
├── backend/                     # Spring Boot 3.5 (Java 21), JWT auth, JPA
│   ├── mvnw.cmd / mvnw          # Maven wrapper (không cần cài Maven)
│   └── src/main/
│       ├── java/com/gmj/store/  # controller / service / repository / entity / dto / web / config
│       └── resources/
│           ├── application.yml  # mặc định H2(MySQL mode) + profile "mysql"
│           └── db/schema-mysql.sql
├── mobile/                      # Expo SDK 58 (React Native 0.88) — chạy được trên Expo Go
│   ├── App.js
│   └── src/{api,components,context,navigation,screens,theme.js,utils}
├── docker-compose.mysql.yml     # MySQL 8 (tuỳ chọn)
├── start-backend.ps1            # chạy backend
└── start-mobile.ps1             # chạy Expo
```

Backend dùng tầng `controller` để nhận request HTTP và gọi `service` xử lý nghiệp vụ. `AuthController`, `ProductController`, `CategoryController`, `CartController` và `AdminController` phụ trách các nhóm API tương ứng. Xác thực và xử lý lỗi HTTP dùng chung nằm trong `web`.

## 1. Cài môi trường trên Windows

1. **Cài JDK 21 cho backend.** Chọn gói JDK cho Windows phù hợp với máy. Nếu dùng bộ cài Temurin `.msi`, bật các tùy chọn thêm Java vào `PATH` và đặt `JAVA_HOME`. `JAVA_HOME` trỏ tới thư mục gốc của JDK chứa `bin\javac.exe`. [Tải Temurin JDK 21](https://adoptium.net/temurin/releases?version=21) · [Hướng dẫn cài Temurin trên Windows](https://adoptium.net/installation/windows/)
2. **Cài Node.js và npm cho mobile.** Chọn Node.js 22 LTS (tối thiểu `22.13.0`), tải bộ cài Windows `.msi` và giữ tùy chọn cài npm. [Tải Node.js](https://nodejs.org/en/download/) · [Yêu cầu Node.js của Expo SDK](https://docs.expo.dev/versions/latest/#each-expo-sdk-version-depends-on-a-react-native-version)
3. **Cài Expo Go trên điện thoại.** Chọn bản tương thích với **Expo SDK 58** và kết nối điện thoại cùng mạng Wi-Fi với máy tính. Nếu dùng Android emulator, cài Android Studio và tạo thiết bị ảo theo hướng dẫn Expo. [Tải Expo Go](https://expo.dev/go) · [Cài Android emulator](https://docs.expo.dev/get-started/set-up-your-environment/?device=simulated&platform=android)

Mở PowerShell mới sau khi cài để kiểm tra môi trường.

```powershell
java -version
javac -version
$env:JAVA_HOME
node --version
npm.cmd --version
```

Nếu máy có nhiều bản Java, kiểm tra lại bằng `.\mvnw.cmd -v` trong thư mục `backend`. Dòng `Java version` của Maven phải là 21.

Lần cài thư viện đầu tiên cần Internet. Dự án có sẵn Maven Wrapper để tải Maven. Khi chạy backend, Maven tự tải thư viện Java khai báo trong `backend/pom.xml`. Chế độ demo mặc định dùng H2 nhúng. Docker Desktop chỉ cần cho cách chạy MySQL bằng container.

## 2. Khởi động backend và app

Mở thư mục `store-demo` trong VS Code hoặc PowerShell. Mỗi terminal bên dưới bắt đầu ở thư mục gốc có `README.md`, `backend` và `mobile`.

### Terminal 1 — Backend

```powershell
Set-Location .\backend
.\mvnw.cmd spring-boot:run
```

Giữ terminal này mở. Khi log hiện `Tomcat started on port 8080` và `Started StoreApplication`, mở `http://localhost:8080/api/products` để kiểm tra. Với dữ liệu demo, JSON có `totalElements: 14`. H2 lưu dữ liệu trong bộ nhớ. Backend tạo lại dữ liệu mẫu ở mỗi lần khởi động.

### Terminal 2 — Cài thư viện mobile và chạy Metro

Ở lần đầu hoặc sau khi `package-lock.json` thay đổi, chạy `npm.cmd ci` để cài Expo, React Native, React Navigation và các thư viện mobile theo phiên bản trong lockfile. [Tài liệu npm ci](https://docs.npmjs.com/cli/commands/npm-ci/)

```powershell
Set-Location .\mobile
npm.cmd ci
```

Sau khi cài thành công, khởi động Metro từ thư mục `mobile`. Dùng lại lệnh này mỗi lần mở dự án.

```powershell
npm.cmd start -- --lan
```

### Mở app và đăng nhập

1. Trên Android, mở **Expo Go** rồi quét mã QR trong Terminal 2. Bạn cũng có thể nhập địa chỉ `exp://…` mà Metro hiển thị, thường ở cổng `8081`. Với Android emulator đang chạy, nhấn `a` trong Terminal 2. [Cách mở app trên thiết bị](https://docs.expo.dev/get-started/start-developing/#open-the-app-on-your-device)
2. Đăng nhập bằng **`demo@shopgmj.com`** và mật khẩu **`123456`**. Màn hình đăng nhập đã điền sẵn tài khoản này. Mở danh sách sản phẩm và thử thêm một món vào giỏ.
3. Khi kết thúc, nhấn `Ctrl+C` ở từng terminal để dừng Metro và backend.

Trên iPhone, chạy `npx.cmd expo login` từ `mobile`, đăng nhập cùng tài khoản trong Expo Go rồi quét QR bằng Camera. [Hướng dẫn Expo Go trên iOS](https://docs.expo.dev/get-started/set-up-your-environment/?platform=ios&device=physical&mode=expo-go)

### Mở trang quản trị trên PC

1. Với bản demo H2, chạy `.\start-backend.ps1` từ thư mục gốc. Lần đầu, script tạo mật khẩu riêng trong `backend/.env.admin-local`. Tệp này được Git bỏ qua.
2. Trên PC chạy backend, mở `http://localhost:8080/admin/` trong trình duyệt. Đăng nhập bằng `admin@shopgmj.com` và giá trị sau `gmj.admin.password=` trong tệp trên.
3. Dùng bảng sản phẩm để tìm kiếm, lọc theo danh mục hoặc trạng thái, rồi chọn **Chỉnh sửa** để cập nhật giá bán, tồn kho hoặc ẩn sản phẩm khỏi cửa hàng.

Khi chạy bằng Maven trực tiếp hoặc dùng MySQL, có thể cấu hình `GMJ_ADMIN_PASSWORD` và tùy chọn `GMJ_ADMIN_EMAIL` trong môi trường của backend. Trang admin được phục vụ cùng backend và dùng phiên đăng nhập riêng của trình duyệt.

## 3. Kiểm tra kết nối và xử lý lỗi

App mặc định lấy IP backend từ địa chỉ Expo Go và gọi API qua cổng `8080`.
Để lấy IP máy tính, chạy `ipconfig` rồi xem dòng `IPv4 Address` của kết nối Wi-Fi.
Nếu máy có nhiều card mạng và app chọn sai IP, dừng Metro, đặt địa chỉ API trong terminal `mobile` rồi chạy lại.

```powershell
$env:EXPO_PUBLIC_API_BASE_URL = 'http://192.168.1.20:8080'  # Đổi thành IP của máy chạy backend
npm.cmd start -- --lan
```

Với Android emulator chuẩn, có thể dùng `http://10.0.2.2:8080` để gọi backend trên máy Windows.
Nếu dùng `npx.cmd expo start --tunnel`, đặt `EXPO_PUBLIC_API_BASE_URL` thành URL backend mà điện thoại truy cập được. Tunnel Expo chỉ chuyển tiếp Metro.

| Triệu chứng | Cách kiểm tra |
|---|---|
| `java`, `javac` hoặc `node` không được nhận diện | Mở terminal mới. Kiểm tra thư mục `bin` của JDK và thư mục Node.js có trong `PATH`. Nếu Maven chạy sai Java, kiểm tra `JAVA_HOME` và chạy lại `.\mvnw.cmd -v` trong `backend`. |
| Expo Go báo sai SDK | Cài Expo Go tương thích với SDK 58 từ trang Expo Go ở bước 1. |
| Quét QR nhưng không tải app | Kiểm tra điện thoại và máy tính cùng Wi-Fi, thử mở `http://<IP-Wi-Fi>:8081/status` trên trình duyệt điện thoại. Kết quả mong đợi là `packager-status:running`. |
| App mở được nhưng đăng nhập hoặc tải sản phẩm thất bại | Mở `http://<IP-Wi-Fi>:8080/api/products` trên trình duyệt điện thoại. Nếu máy tính mở được qua `localhost` nhưng điện thoại không vào được, kiểm tra địa chỉ Wi-Fi và quyền truy cập của Windows Firewall cho Java trên mạng đang dùng. |
| Cổng `8080` hoặc `8081` đã được sử dụng | Chạy `Get-NetTCPConnection -LocalPort 8080,8081 -State Listen` để xem PID, rồi kiểm tra phiên backend hoặc Metro đang chạy trước khi khởi động phiên mới. |

Để kiểm tra Metro có thực sự tạo được bundle Android, gọi URL `launchAsset.url` trong
manifest Expo Go. Thay địa chỉ dưới đây bằng IP Wi-Fi của máy chạy Expo.

```powershell
$metro = 'http://192.168.1.20:8081'
$manifest = Invoke-RestMethod -Uri "$metro/" -Headers @{
    'expo-platform' = 'android'
    'expo-protocol-version' = '0'
    'Accept' = 'application/expo+json'
}
curl.exe --fail --silent --show-error --output NUL --write-out 'HTTP %{http_code}, %{size_download} bytes\n' $manifest.launchAsset.url
```

Kết quả mong đợi là `HTTP 200` với bundle có kích thước lớn hơn 0 byte.

## 4. Chạy với MySQL (tùy chọn)

### Cách A — Dùng Docker Desktop

Cài và mở Docker Desktop. Chạy `docker compose version` để kiểm tra Docker Compose. Các lệnh sau bắt đầu ở thư mục gốc `store-demo`. Nếu đang chạy backend với H2, dừng phiên đó trước khi chạy profile `mysql`. [Cài Docker Desktop trên Windows](https://docs.docker.com/desktop/setup/install/windows-install/)

```powershell
docker compose -f docker-compose.mysql.yml up -d
docker compose -f docker-compose.mysql.yml logs --tail 30 mysql
```

Khi log MySQL báo `ready for connections` ở cổng `3306`, chạy backend. Profile `mysql` có sẵn URL và tài khoản khớp với `docker-compose.mysql.yml`.

```powershell
Set-Location .\backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

### Cách B — Dùng MySQL đã cài

Chạy các lệnh trong thư mục `backend`. Thay thông tin đăng nhập bằng tài khoản MySQL có quyền tạo cơ sở dữ liệu và bảng, hoặc cấp quyền trên cơ sở dữ liệu `gmj_store` đã tạo sẵn.

```powershell
$env:MYSQL_URL  = "jdbc:mysql://localhost:3306/gmj_store?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true"
$env:MYSQL_USER = "root"
$env:MYSQL_PASSWORD = "mật-khẩu-của-anh"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

Bảng + dữ liệu mẫu tự tạo (`ddl-auto=update` + `DataSeeder`). Nếu muốn provisioning thủ công, chạy
[backend/src/main/resources/db/schema-mysql.sql](./backend/src/main/resources/db/schema-mysql.sql).

Khi mở cơ sở dữ liệu demo từ phiên bản cửa hàng điện tử, backend nhận diện và ngừng bán các sản phẩm mẫu cũ rồi thêm danh mục thể thao. Các tài khoản và dòng giỏ hàng đã có vẫn dùng được. Sản phẩm mẫu cũ trong giỏ hiển thị là không có sẵn và có thể xóa khỏi giỏ.

## 5. Test backend

Từ thư mục gốc `store-demo`, chạy bộ test tích hợp dùng H2.

```powershell
Set-Location .\backend
.\mvnw.cmd test
```

`StoreApiFlowTest` cover luồng: đăng ký → đăng nhập → sai mật khẩu (401) → trùng email (409)
→ validate field → xem danh sách/chi tiết → thêm/cập nhật/xoá giỏ → chặn truy cập khi chưa login (401).

## 6. API contract (rút gọn)

```jsonc
// POST /api/auth/register  { fullName, email, password }
// POST /api/auth/login     { email, password }
{ "token": "<jwt>", "user": { "id": 1, "fullName": "...", "email": "...", "createdAt": "..." } }

// GET /api/products?q=&categoryId=&sort=price_asc|price_desc|rating_desc|name_asc&page=0&size=10
{ "items": [ { "id": 1, "name": "Áo chạy bộ nam Pace", "price": 329000, "stock": 42,
               "imageUrl": "/images/catalog/ao-chay-pace.jpg", "badge": "BÁN CHẠY", "rating": 4.9,
               "category": { "id": 1, "name": "Áo thể thao" } } ],
  "page": 0, "size": 10, "totalElements": 14, "totalPages": 2, "last": false }

// GET /api/products/{id} -> detail có thêm description

// Giỏ hàng (cần header: Authorization: Bearer <token>)
// GET  /api/cart
// POST /api/cart/items            { productId, quantity }
// PUT  /api/cart/items/{itemId}   { quantity }
// DELETE /api/cart/items/{itemId}
// DELETE /api/cart
{ "items": [ { "id": 3, "productId": 1, "name": "Áo chạy bộ nam Pace", "price": 329000,
               "quantity": 2, "stock": 42, "lineTotal": 658000, "imageUrl": "/images/catalog/ao-chay-pace.jpg" } ],
  "itemCount": 1, "totalAmount": 658000 }

// Lỗi
{ "timestamp": "...", "status": 409, "error": "CONFLICT",
  "message": "Email này đã được đăng ký...", "fieldErrors": {} }
```

## 7. Ghi chú / việc có thể làm tiếp

- `checkout` (đặt đơn) chưa làm — app có nút "Đặt hàng" chỉ hiện dialog demo.
- Ảnh sản phẩm mẫu phục vụ cùng backend ở `/images/catalog/`. App lấy địa chỉ ảnh dựa trên URL API và hỗ trợ cả URL ảnh tuyệt đối.
- JWT lưu qua `expo-secure-store`; secret đang là giá trị dev trong `application.yml` — đổi `GMJ_JWT_SECRET` khi deploy.
- Giá serialize là số nguyên VND; nếu cần decimal thì đổi `precision/scale` của `product.price`.
