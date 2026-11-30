# BÁO CÁO BÀI TẬP LỚN: HỌC PHẦN LẬP TRÌNH WEB

---

## THÔNG TIN SINH VIÊN VÀ HỌC PHẦN
- **Họ và tên:** Mông Chí Thành
- **Mã sinh viên:** K235480106066
- **Lớp:** 59KMT
- **Học phần:** Lập trình Web
- **Đề tài:** Xây dựng hạ tầng máy chủ, triển khai đa tên miền (Multi-domain Hosting) và phát triển dịch vụ RESTful API tích hợp Frontend
- **Kho lưu trữ GitHub (Public):** [https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT](https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT)
- **Tên miền thực tế triển khai:**
  - **Website 1 (Gọi API Node-RED):** `https://site1.thanh59kmt.click` (hoặc `https://thanh59kmt.click`)
  - **Website 2 (Multi-domain độc lập):** `https://site2.thanh59kmt.click` (hoặc `https://thanhkmt.click`)

---

## MỤC LỤC
1. [TỔNG QUAN KIẾN TRÚC HỆ THỐNG](#1-tổng-quan-kiến-trúc-hệ-thống)
2. [BÀI TẬP 1: XÂY DỰNG HẠ TẦNG VÀ TRIỂN KHAI ĐA TÊN MIỀN](#2-bài-tập-1-xây-dựng-hạ-tầng-và-triển-khai-đa-tên-miền)
   - [2.1. Thiết lập môi trường Linux OS (WSL2 Ubuntu 24.04)](#21-thiết-lập-môi-trường-linux-os-wsl2-ubuntu-2404)
   - [2.2. Điều phối dịch vụ bằng Docker & Docker Compose](#22-điều-phối-dịch-vụ-bằng-docker--docker-compose)
   - [2.3. Cấu hình Nginx Virtual Host cho 02 Website](#23-cấu-hình-nginx-virtual-host-cho-02-website)
   - [2.4. Xuất bản Internet bảo mật qua Cloudflare Tunnel](#24-xuất-bản-internet-bảo-mật-qua-cloudflare-tunnel)
   - [2.5. Minh chứng kết quả vận hành Bài tập 1](#25-minh-chứng-kết-quả-vận-hành-bài-tập-1)
   - [2.6. Tổng kết và bài học kinh nghiệm (Bài tập 1)](#26-tổng-kết-và-bài-học-kinh-nghiệm-bài-tập-1)
3. [BÀI TẬP 2: XÂY DỰNG VÀ TÍCH HỢP DỊCH VỤ RESTFUL API](#3-bài-tập-2-xây-dựng-và-tích-hợp-dịch-vụ-restful-api)
   - [3.1. Thiết kế và phát triển Backend API trên Node-RED](#31-thiết-kế-và-phát-triển-backend-api-trên-node-red)
   - [3.2. Cấu hình định tuyến Nginx Reverse Proxy triệt tiêu lỗi CORS & Mixed Content](#32-cấu-hình-định-tuyến-nginx-reverse-proxy-triệt-tiêu-lỗi-cors--mixed-content)
   - [3.3. Lập trình giao diện Frontend tích hợp Fetch API](#33-lập-trình-giao-diện-frontend-tích-hợp-fetch-api)
   - [3.4. Minh chứng kết quả vận hành Bài tập 2](#34-minh-chứng-kết-quả-vận-hành-bài-tập-2)
   - [3.5. Tổng kết và bài học kinh nghiệm (Bài tập 2)](#35-tổng-kết-và-bài-học-kinh-nghiệm-bài-tập-2)
4. [HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG TỪ ĐẦU (DEPLOYMENT GUIDE)](#4-hướng-dẫn-khởi-chạy-hệ-thống-từ-đầu-deployment-guide)

---

## 1. TỔNG QUAN KIẾN TRÚC HỆ THỐNG

Dự án được xây dựng trên mô hình kiến trúc Microservices cô lập hóa bằng Docker Container, vận hành trên nền tảng Linux (Ubuntu 24.04 LTS trên WSL2).

```mermaid
flowchart TD
    Client["Client / Trình duyệt người dùng (Internet)"]
    CF["Cloudflare Edge Network (SSL / TLS Auto HTTPS)"]
    Tunnel["Cloudflare Tunnel (cloudflared container)"]
    Nginx["Nginx Reverse Proxy (Port 80)"]
    Site1["Website 1 (html/site1)"]
    Site2["Website 2 (html/site2)"]
    NodeRed["Node-RED API Engine (Port 1880)"]
    MariaDB["MariaDB Database (Port 3306)"]
    PMA["phpMyAdmin (Port 8080)"]

    Client -->|HTTPS Request| CF
    CF -->|Zero Trust Tunnel| Tunnel
    Tunnel -->|HTTP :80| Nginx
    
    Nginx -->|Host: site1.thanh59kmt.click| Site1
    Nginx -->|Host: site2.thanh59kmt.click| Site2
    Nginx -->|location /api/ -> proxy_pass| NodeRed
    NodeRed -->|Query / Lưu trữ| MariaDB
    PMA -->|Quản trị CSDL| MariaDB
```

### Các thành phần chính trong hệ thống:
1. **Nginx Web Server & Reverse Proxy:** Đóng vai trò làm điểm tiếp nhận duy nhất (Entry point) từ mạng nội bộ, phân loại yêu cầu dựa trên `Host` header để định tuyến đến các Virtual Host độc lập, đồng thời reverse proxy các yêu cầu `/api/` về container Node-RED.
2. **Node-RED Backend API:** Thiết kế luồng xử lý dữ liệu trực quan bằng các node `http in`, `function` và `http response`, trả về định dạng chuẩn JSON cho client.
3. **MariaDB & phpMyAdmin:** Cung cấp cơ sở dữ liệu quan hệ lưu trữ thông tin hệ thống và công cụ quản trị trực quan qua giao diện web.
4. **Cloudflare Tunnel (`cloudflared`):** Thiết lập kết nối đường hầm mã hóa outbound an toàn từ container ra Internet, miễn nhiễm với tấn công quét cổng (không cần mở cổng router - No Port Forwarding) và tự cấp chứng chỉ HTTPS chuẩn quốc tế.

---

## 2. BÀI TẬP 1: XÂY DỰNG HẠ TẦNG VÀ TRIỂN KHAI ĐA TÊN MIỀN

### 2.1. Thiết lập môi trường Linux OS (WSL2 Ubuntu 24.04)
- **Hệ điều hành lựa chọn:** Ubuntu 24.04.1 LTS chạy trên Windows Subsystem for Linux (WSL2).
- **Lý do lựa chọn:** WSL2 cung cấp nhân Linux thực sự (Real Linux Kernel) với hiệu năng I/O cao, tích hợp mượt mà với môi trường Windows của máy tính cá nhân và hỗ trợ Docker một cách tối ưu.

Kiểm tra trạng thái hệ điều hành và Docker:
```bash
wsl --status
docker --version
docker compose version
```

### 2.2. Điều phối dịch vụ bằng Docker & Docker Compose
Toàn bộ các dịch vụ được điều phối thông qua tệp `docker-compose.yml` đặt tại thư mục gốc dự án:

```yaml
services:
  nginx:
    image: nginx:alpine
    container_name: btl_nginx
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./html:/usr/share/nginx/html:ro
    networks:
      - btl_network
    depends_on:
      - nodered

  nodered:
    image: nodered/node-red:latest
    container_name: btl_nodered
    restart: unless-stopped
    user: "root"
    ports:
      - "1880:1880"
    volumes:
      - ./nodered:/data
    environment:
      - TZ=Asia/Ho_Chi_Minh
    networks:
      - btl_network
    depends_on:
      - mariadb

  mariadb:
    image: mariadb:10.11
    container_name: btl_mariadb
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD:-root_password_59kmt}
      MYSQL_DATABASE: ${DB_NAME:-btl_web_db}
      MYSQL_USER: ${DB_USER:-student_thanh}
      MYSQL_PASSWORD: ${DB_PASSWORD:-thanh_password_123}
    ports:
      - "3306:3306"
    volumes:
      - mariadb_data:/var/lib/mysql
    networks:
      - btl_network

  phpmyadmin:
    image: phpmyadmin/phpmyadmin:latest
    container_name: btl_phpmyadmin
    restart: unless-stopped
    environment:
      PMA_HOST: mariadb
      PMA_PORT: 3306
    ports:
      - "8080:80"
    networks:
      - btl_network
    depends_on:
      - mariadb

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: btl_cloudflared
    restart: unless-stopped
    command: tunnel --no-autoupdate run
    environment:
      - TUNNEL_TOKEN=${TUNNEL_TOKEN}
    networks:
      - btl_network

networks:
  btl_network:
    name: btl_web_network
    driver: bridge

volumes:
  mariadb_data:
    name: btl_mariadb_data
```

### 2.3. Cấu hình Nginx Virtual Host cho 02 Website

Hệ thống cấu hình 02 tệp cấu hình riêng biệt trong thư mục `nginx/conf.d/`:

#### Cấu hình Website 1 (`nginx/conf.d/site1.conf`):
```nginx
server {
    listen 80 default_server;
    server_name site1.thanh59kmt.click thanh59kmt.click localhost;

    root /usr/share/nginx/html/site1;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Reverse proxy cho API
    location /api/ {
        proxy_pass http://nodered:1880/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### Cấu hình Website 2 (`nginx/conf.d/site2.conf`):
```nginx
server {
    listen 80;
    server_name site2.thanh59kmt.click thanhkmt.click site2.local;

    root /usr/share/nginx/html/site2;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 2.4. Xuất bản Internet bảo mật qua Cloudflare Tunnel
- Trên trang quản trị **Cloudflare Zero Trust** (mục *Networks* > *Tunnels*), khởi tạo một Tunnel mới.
- Đặt cấu hình Public Hostname trỏ về cụm máy chủ nội bộ:
  - **Hostname 1:** `site1.thanh59kmt.click` -> Service Type: `HTTP`, URL: `nginx:80` (hoặc `http://localhost:80`).
  - **Hostname 2:** `site2.thanh59kmt.click` -> Service Type: `HTTP`, URL: `nginx:80` (hoặc `http://localhost:80`).
- Lấy `TUNNEL_TOKEN` và điền vào tệp cấu hình `.env` để container `cloudflared` tự động kết nối mà không cần login tay.

### 2.5. Minh chứng kết quả vận hành Bài tập 1

#### Minh chứng 1: Khởi động cụm container thành công trên Linux/WSL
![Minh chứng hệ điều hành và Docker](images/anh_1_wsl_docker.png)
*(Ghi chú: Ảnh chụp Full-screen màn hình Terminal với lệnh `wsl`, `docker ps` hiển thị đầy đủ ngày giờ hệ thống và thanh Taskbar).*

#### Minh chứng 2: Cấu hình Cloudflare Tunnel kết nối thành công
![Minh chứng Cloudflare Tunnel](images/anh_2_cloudflare_tunnel.png)
*(Ghi chú: Ảnh chụp Full-screen trang Cloudflare Zero Trust hiển thị Tunnel trạng thái HEALTHY cùng 2 hostname).*

#### Minh chứng 3: Website 2 hoạt động độc lập trên tên miền phụ thật
![Minh chứng Website 2](images/anh_4_website2_browser.png)
*(Ghi chú: Ảnh chụp Full-screen trình duyệt truy cập `https://site2.thanh59kmt.click` chứng minh phân định tên miền chính xác).*

### 2.6. Tổng kết và bài học kinh nghiệm (Bài tập 1)
- **Lỗi kỹ thuật đã gặp phải:**
  1. *Lỗi xung đột cổng (Port collision):* Ban đầu các dịch vụ nội bộ như MariaDB (3306) hoặc Nginx (80) bị xung đột với dịch vụ đang chạy sẵn trên máy chủ (như SQL Server `1433` hoặc dịch vụ IIS). **Cách khắc phục:** Kiểm tra kỹ các cổng chiếm dụng bằng `netstat` và điều chỉnh cổng host hoặc ánh xạ thích hợp, giữ cho Nginx quản lý cổng 80 công khai duy nhất.
  2. *Lỗi định tuyến Virtual Host trong Nginx:* Khi truy cập domain phụ thứ 2 thì Nginx vẫn trả về nội dung của trang 1. **Cách khắc phục:** Tìm ra nguyên nhân do cờ `default_server` và tiêu đề `Host` gửi qua Cloudflare Tunnel không được giữ nguyên. Đã cấu hình thêm `HTTP Host Header: site2.thanh59kmt.click` trong phần cài đặt Tunnel của Cloudflare để Nginx phân biệt chính xác.
- **Kiến thức rút ra:**
  - Nắm vững cơ chế hoạt động của Virtual Host trong Web Server: dựa vào trường `Host` trong HTTP Request Header để phân luồng website trên cùng một địa chỉ IP duy nhất.
  - Hiểu rõ nguyên lý hoạt động của Cloudflare Tunnel: tạo kết nối bảo mật outbound từ máy chủ nội bộ tới mạng biên của Cloudflare, giúp triển khai ứng dụng ra Internet an toàn mà không cần mở cổng modem mạng (No Port Forwarding), hỗ trợ SSL/TLS tự động.

---

## 3. BÀI TẬP 2: XÂY DỰNG VÀ TÍCH HỢP DỊCH VỤ RESTFUL API

### 3.1. Thiết kế và phát triển Backend API trên Node-RED
- **Công cụ:** Node-RED phiên bản mới nhất chạy trong container Docker `btl_nodered`.
- **Endpoint yêu cầu:** `/api/tacke`
- **Phương thức:** `GET`
- **Cấu trúc luồng (Flow):**
  - Node `http in`: Lắng nghe yêu cầu HTTP GET tại đường dẫn `/api/tacke`.
  - Node `function`: Thực hiện thuật toán xử lý dữ liệu:
    - Khởi tạo danh sách sinh viên gồm các thuộc tính: mã SV, họ tên, lớp, số tiền đã đóng, trạng thái.
    - Xử lý các tham số truy vấn (Query parameters) như lọc theo trạng thái (`status`), sắp xếp theo số tiền (`sort=asc` hoặc `sort=desc`).
    - Tính toán tổng số lượng sinh viên và tổng số tiền quỹ thu được.
    - Gắn siêu dữ liệu định danh sinh viên thực hiện (`Mông Chí Thành - K235480106066 - 59KMT`).
  - Node `http response`: Thiết lập mã trạng thái `200 OK` cùng Header `Content-Type: application/json; charset=utf-8`.

Đoạn mã xử lý trong Node `function`:
```javascript
// Dữ liệu gốc danh sách sinh viên
let students = [
    { id: 1, name: "Mông Chí Thành", mssv: "K235480106066", class: "59KMT", money: 500000, status: "Đã đóng" },
    { id: 2, name: "Nguyễn Văn An", mssv: "K235480106001", class: "59KMT", money: 250000, status: "Đã đóng" },
    { id: 3, name: "Trần Thị Bích", mssv: "K235480106015", class: "59KMT", money: 300000, status: "Đã đóng" },
    { id: 4, name: "Cốp", mssv: "K235480106044", class: "59KMT", money: 123000, status: "Chưa đóng" },
    { id: 5, name: "David", mssv: "K235480106088", class: "59KMT", money: 456000, status: "Đã đóng" },
    { id: 6, name: "Phạm Hoàng Long", mssv: "K235480106052", class: "59KMT", money: 350000, status: "Đã đóng" }
];

// Xử lý bộ lọc nếu Client truyền Query Params
let query = msg.req.query || {};
if (query.status) {
    students = students.filter(s => s.status.toLowerCase() === query.status.toLowerCase());
}

if (query.sort === 'asc') {
    students.sort((a, b) => a.money - b.money);
} else if (query.sort === 'desc') {
    students.sort((a, b) => b.money - a.money);
}

// Tính toán thống kê dữ liệu
let totalMoney = students.reduce((sum, item) => sum + item.money, 0);

// Chuẩn bị payload phản hồi theo đúng cấu trúc đề bài
msg.statusCode = 200;
msg.headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache'
};

msg.payload = {
    ok: 1,
    msg: "thành công",
    dssv: students,
    thong_ke: {
        tong_sinh_vien: students.length,
        tong_so_tien: totalMoney
    },
    sinh_vien_thuc_hien: {
        ho_ten: "Mông Chí Thành",
        mssv: "K235480106066",
        lop: "59KMT",
        hoc_phan: "Lập trình Web"
    },
    timestamp: new Date().toISOString()
};

return msg;
```

### 3.2. Cấu hình định tuyến Nginx Reverse Proxy triệt tiêu lỗi CORS & Mixed Content
Khi Frontend chạy trên giao thức bảo mật `https://site1.thanh59kmt.click`, nếu gọi trực tiếp đến API trên cổng `1880` qua `http://...:1880/api/` sẽ lập tức gặp 2 lỗi bảo mật nghiêm trọng:
1. **Lỗi Mixed Content:** Trình duyệt hiện đại chặn tất cả các yêu cầu HTTP không an toàn xuất phát từ một trang HTTPS.
2. **Lỗi CORS (Cross-Origin Resource Sharing):** Do khác cổng (port) hoặc khác tên miền.

**Giải pháp kỹ thuật:** Cấu hình khối `location /api/` ngay bên trong Virtual Host của Website 1:
```nginx
location /api/ {
    proxy_pass http://nodered:1880/api/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```
Nhờ đó, Client chỉ cần gọi đường dẫn tương đối `/api/tacke`. Nginx sẽ thay mặt Client chuyển tiếp yêu cầu tới container `nodered:1880` qua mạng nội bộ Docker. Phía trình duyệt hoàn toàn nhận diện đây là cùng một nguồn (Same-Origin) chạy trên HTTPS, loại bỏ 100% lỗi CORS và Mixed Content!

### 3.3. Lập trình giao diện Frontend tích hợp Fetch API
Giao diện Website 1 được thiết kế chuyên nghiệp, chứa đầy đủ thông tin sinh viên thực hiện và ứng dụng Fetch API để gửi yêu cầu bất đồng bộ:

```javascript
// Trích đoạn mã Fetch API trong html/site1/app.js
async function fetchApiData() {
    try {
        const response = await fetch('/api/tacke', {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        
        // Render dữ liệu nhận được lên giao diện
        renderTable(data.dssv);
        updateStats(data.thong_ke);
    } catch (error) {
        console.error('Lỗi gọi API:', error);
    }
}
```

### 3.4. Minh chứng kết quả vận hành Bài tập 2

#### Minh chứng 1: Giao diện Flow lập trình trên Node-RED
![Minh chứng Node-RED Flow](images/anh_5_nodered_flow.png)
*(Ghi chú: Ảnh chụp màn hình Node-RED Editor hiển thị 3 node http in, function và http response liên kết với nhau).*

#### Minh chứng 2: Kiểm tra Endpoint API trả về JSON chuẩn
![Minh chứng cURL API](images/anh_6_curl_api_response.png)
*(Ghi chú: Chụp màn hình Terminal chạy `curl -i https://site1.thanh59kmt.click/api/tacke` nhận về JSON đúng yêu cầu).*

#### Minh chứng 3: Website 1 hiển thị dữ liệu trực quan từ API
![Minh chứng Website 1 chạy trên domain thật](images/anh_3_website1_browser.png)
*(Ghi chú: Ảnh chụp Full-screen trình duyệt truy cập `https://site1.thanh59kmt.click`, thấy rõ thanh URL HTTPS, thông tin sinh viên Mông Chí Thành - K235480106066, thẻ thống kê và bảng dữ liệu).*

### 3.5. Tổng kết và bài học kinh nghiệm (Bài tập 2)
- **Lỗi kỹ thuật đã gặp phải:**
  1. *Lỗi Mixed Content và CORS:* Ban đầu Frontend thử kết nối trực tiếp đến Node-RED qua cổng 1880 trên giao thức HTTP, trình duyệt lập tức chặn và báo lỗi `Blocked loading mixed active content`. **Cách khắc phục:** Định tuyến toàn bộ qua Nginx Reverse Proxy tại `/api/`, chuyển tiếp nội bộ tới container `nodered:1880`.
  2. *Lỗi mất dấu gạch chéo cuối URL (Trailing Slash) trong proxy_pass:* Khi cấu hình `proxy_pass http://nodered:1880/api;` (thiếu dấu `/` ở cuối), Nginx đã ghép sai đường dẫn làm Node-RED trả về 404 Cannot GET. **Cách khắc phục:** Bổ sung chính xác dấu `/` thành `proxy_pass http://nodered:1880/api/;` để Nginx chuẩn hóa đúng URI.
- **Kiến thức rút ra:**
  - Làm chủ kỹ thuật Reverse Proxy: Nginx không chỉ là một web server tĩnh mà còn là một Gateway mạnh mẽ giúp giấu kín các cổng dịch vụ nội bộ (Node-RED 1880, MariaDB 3306), tăng cường an ninh mạng.
  - Hiểu sâu sắc cơ chế bảo mật Same-Origin Policy (SOP), Cross-Origin Resource Sharing (CORS) và giải pháp khắc phục ở tầng kiến trúc mạng thay vì cấu hình lỏng lẻo ở tầng ứng dụng.
  - Rèn luyện kỹ năng xây dựng API RESTful và thao tác với Fetch API/JSON trong JavaScript hiện đại.

---

## 4. HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG TỪ ĐẦU (DEPLOYMENT GUIDE)

### Bước 1: Sao chép mã nguồn và thiết lập biến môi trường
```bash
git clone https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT.git
cd BaiTapWeb_MongChiThanh_59KMT

# Tạo tệp cấu hình môi trường từ mẫu
cp .env.example .env

# Mở tệp .env và điền TUNNEL_TOKEN của bạn từ Cloudflare Zero Trust
nano .env
```

### Bước 2: Khởi chạy toàn bộ hệ thống bằng Docker Compose
```bash
docker compose up -d
```

### Bước 3: Kiểm tra trạng thái hoạt động của các Container
```bash
docker compose ps
```
Đảm bảo cả 5 container: `btl_nginx`, `btl_nodered`, `btl_mariadb`, `btl_phpmyadmin`, `btl_cloudflared` đều ở trạng thái `Up` (Running).

### Bước 4: Kiểm tra hoạt động
1. Truy cập **Website 1**: `https://site1.thanh59kmt.click` (Kiểm tra gọi API và hiển thị bảng sinh viên).
2. Truy cập **Website 2**: `https://site2.thanh59kmt.click` (Kiểm tra độc lập đa tên miền).
3. Truy cập quản trị **Node-RED**: `http://localhost:1880`
4. Truy cập quản trị cơ sở dữ liệu **phpMyAdmin**: `http://localhost:8080`
