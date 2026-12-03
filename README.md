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
  - **Website 1 (Gọi API Node-RED):** `https://thanh59kmt.click`
  - **Website 2 (Multi-domain độc lập):** `https://thanhkmt.click`
  - **Endpoint RESTful API:** `https://thanh59kmt.click/api/tacke` (và `https://thanh59kmt.click/api/dssv`)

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
    
    Nginx -->|Host: thanh59kmt.click| Site1
    Nginx -->|Host: thanhkmt.click| Site2
    Nginx -->|location /api/ -> proxy_pass| NodeRed
    NodeRed -->|Query / Lưu trữ| MariaDB
    PMA -->|Quản trị CSDL| MariaDB
```

### Các thành phần chính trong hệ thống:
1. **Nginx Web Server & Reverse Proxy (`btl_nginx`):** Đóng vai trò làm điểm tiếp nhận duy nhất (Entry point) từ mạng nội bộ, phân loại yêu cầu dựa trên `Host` header để định tuyến đến các Virtual Host độc lập, đồng thời reverse proxy các yêu cầu `/api/` về container Node-RED.
2. **Node-RED Backend API (`btl_nodered`):** Thiết kế luồng xử lý dữ liệu trực quan bằng các node `http in`, `function` và `http response`, trả về định dạng chuẩn JSON cho client. Có bảo mật đăng nhập `adminAuth` bằng mã băm `bcrypt`.
3. **MariaDB & phpMyAdmin (`btl_mariadb`, `btl_phpmyadmin`):** Cung cấp cơ sở dữ liệu quan hệ MariaDB 10.11 lưu trữ thông tin hệ thống (`btl_web_db`) và công cụ quản trị trực quan qua giao diện web tại cổng `8080`.
4. **Cloudflare Tunnel (`btl_cloudflared`):** Thiết lập kết nối đường hầm mã hóa outbound an toàn từ container ra Internet, miễn nhiễm với tấn công quét cổng (không cần mở cổng router - No Port Forwarding) và tự cấp chứng chỉ HTTPS chuẩn quốc tế.

---

## 2. BÀI TẬP 1: XÂY DỰNG HẠ TẦNG VÀ TRIỂN KHAI ĐA TÊN MIỀN

### 2.1. Thiết lập môi trường Linux OS (WSL2 Ubuntu 24.04)
- **Hệ điều hành lựa chọn:** Ubuntu 24.04 LTS chạy trên Windows Subsystem for Linux 2 (WSL2).
- **Lý do lựa chọn:** WSL2 cung cấp nhân Linux thực sự (Real Linux Kernel) với hiệu năng I/O cao, tích hợp mượt mà với Windows và hỗ trợ Docker Engine + Docker Compose nguyên bản.

Kiểm tra trạng thái hệ điều hành và Docker:
```bash
docker --version && docker compose version && docker ps
```

### 2.2. Điều phối dịch vụ bằng Docker & Docker Compose
Toàn bộ 05 dịch vụ được điều phối đồng thời thông qua tệp `docker-compose.yml` đặt tại thư mục gốc dự án:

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

Hệ thống cấu hình 02 tệp cấu hình độc lập trong thư mục `nginx/conf.d/`:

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
- Trên trang quản trị **Cloudflare Zero Trust** (*Networks* > *Tunnels*), khởi tạo Tunnel ID `7ecef4a4-8a54-47c9-8aab-37e017835b8a`.
- Khai báo 02 Public Hostnames trỏ về dịch vụ Nginx trong mạng nội bộ Docker:
  - **Hostname 1:** `thanh59kmt.click` -> Service Type: `HTTP`, URL: `http://nginx:80`.
  - **Hostname 2:** `thanhkmt.click` -> Service Type: `HTTP`, URL: `http://nginx:80`.
- Biến `TUNNEL_TOKEN` được bảo mật trong tệp `.env` (không đẩy lên GitHub) để container `btl_cloudflared` tự động kết nối ổn định.

### 2.5. Minh chứng kết quả vận hành Bài tập 1

#### Hình 1.1: Môi trường Linux (WSL2 Ubuntu 24.04), Docker & 05 Container Microservices đang chạy
![Minh chứng hệ điều hành WSL2 và Docker](images/anh_1_wsl_docker.png)

#### Hình 1.2: Website 2 hoạt động độc lập trên tên miền thật (`https://thanhkmt.click`)
![Minh chứng Website 2](images/anh_4_website2_browser.png)

#### Hình 1.3: Giao diện quản trị cơ sở dữ liệu MariaDB qua phpMyAdmin (`http://localhost:8080`)
![Minh chứng phpMyAdmin và MariaDB](images/anh_7_phpmyadmin.png)

### 2.6. Tổng kết và bài học kinh nghiệm (Bài tập 1)
- **Lỗi kỹ thuật đã gặp phải:**
  1. *Lỗi xung đột cổng và quản lý nhiều container cũ:* Ban đầu các container cũ và dịch vụ khác chiếm cổng trên máy host khiến dịch vụ không thể bind port. **Cách khắc phục:** Kiểm tra bằng `docker ps -a`, đặt tên container tường minh (`btl_nginx`, `btl_nodered`, `btl_mariadb`, `btl_phpmyadmin`, `btl_cloudflared`) và cô lập toàn bộ trong mạng bridge riêng `btl_web_network`.
  2. *Lỗi định tuyến Virtual Host khi đi qua Cloudflare Tunnel:* Ban đầu khi truy cập tên miền thứ 2 thì Nginx vẫn trả về nội dung Website 1 do chưa định nghĩa chuẩn `server_name` và thiếu `Host` header. **Cách khắc phục:** Khai báo chính xác `server_name thanh59kmt.click` (trong `site1.conf`) và `server_name thanhkmt.click` (trong `site2.conf`), kiểm tra trực tiếp qua `curl -H 'Host: ...'` và cấu hình Public Hostname trỏ thẳng về `http://nginx:80`.
  3. *Cơ chế ngủ đông (auto-shutdown) của WSL2:* Khi đóng hết cửa sổ Terminal WSL2 trên Windows, sau khoảng 8 giây Windows tự dừng máy ảo WSL2 làm các container tắt theo. **Cách khắc phục:** Luôn duy trì ít nhất một phiên Terminal Ubuntu WSL2 mở trong suốt quá trình vận hành.
- **Kiến thức rút ra:**
  - Nắm vững cơ chế Name-based Virtual Host của Nginx dựa trên trường `Host` trong HTTP Request Header để chạy độc lập nhiều website trên cùng 01 địa chỉ IP và 01 cổng 80.
  - Hiểu rõ mô hình Zero Trust Tunnel của Cloudflare: tạo đường hầm mã hóa outbound an toàn từ mạng nội bộ ra Internet mà không cần mở cổng Router (No Port Forwarding), tự động cấp phát SSL/TLS (HTTPS).

---

## 3. BÀI TẬP 2: XÂY DỰNG VÀ TÍCH HỢP DỊCH VỤ RESTFUL API

### 3.1. Thiết kế và phát triển Backend API trên Node-RED
- **Công cụ:** Node-RED phiên bản mới nhất chạy trong container Docker `btl_nodered` (bảo mật `adminAuth` bằng bcrypt hash trong `settings.js`).
- **Endpoint triển khai:** `GET /api/tacke` và `GET /api/dssv`
- **Cấu trúc luồng (Flow):**
  - Node `http in`: Lắng nghe yêu cầu HTTP GET tại đường dẫn `/api/tacke` và `/api/dssv`.
  - Node `function`: Thực hiện thuật toán xử lý dữ liệu danh sách sinh viên:
    - Khởi tạo danh sách sinh viên gồm các thuộc tính: `id`, `name`, `mssv`, `class`, `money`, `status`.
    - Hỗ trợ bộ lọc động theo tham số truy vấn (`?status=...`) và sắp xếp theo số tiền (`?sort=asc|desc`).
    - Dùng `Array.prototype.reduce()` tính tổng quỹ tiền và tổng số lượng sinh viên tự động.
    - Đóng gói dữ liệu phản hồi chuẩn JSON kèm thông tin định danh sinh viên thực hiện.
  - Node `http response`: Thiết lập mã trạng thái `200 OK` cùng Header `Content-Type: application/json; charset=utf-8`.

Đoạn mã xử lý trong Node `function`:
```javascript
// Dữ liệu gốc danh sách sinh viên
let students = [
    { id: 1, name: "Mông Chí Thành", mssv: "K235480106066", class: "59KMT", money: 666600, status: "Đã đóng" },
    { id: 2, name: "Cốp", mssv: "K235480106044", class: "59KMT", money: 123000, status: "Chưa đóng" },
    { id: 3, name: "David", mssv: "K235480106088", class: "59KMT", money: 456000, status: "Đã đóng" },
    { id: 4, name: "Nguyễn Văn An", mssv: "K235480106001", class: "59KMT", money: 250000, status: "Đã đóng" },
    { id: 5, name: "Trần Thị Bích", mssv: "K235480106015", class: "59KMT", money: 300000, status: "Đã đóng" },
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
Khi Frontend chạy trên giao thức bảo mật `https://thanh59kmt.click`, nếu gọi trực tiếp đến API trên cổng `1880` qua `http://...:1880/api/` sẽ lập tức gặp 2 lỗi bảo mật nghiêm trọng:
1. **Lỗi Mixed Content:** Trình duyệt chặn tất cả yêu cầu HTTP không mã hóa xuất phát từ một trang HTTPS.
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
Nhờ đó, Client chỉ cần gọi đường dẫn tương đối `/api/tacke`. Nginx thay mặt Client chuyển tiếp yêu cầu tới container `nodered:1880` qua mạng nội bộ Docker. Phía trình duyệt nhận diện đây là cùng nguồn (Same-Origin) chạy trên HTTPS, loại bỏ 100% lỗi CORS và Mixed Content.

### 3.3. Lập trình giao diện Frontend tích hợp Fetch API
Giao diện Website 1 thể hiện đầy đủ thông tin sinh viên thực hiện và ứng dụng `fetch()` gửi yêu cầu bất đồng bộ:

```javascript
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
        renderTable(data.dssv);
        updateStats();
    } catch (error) {
        console.error('Lỗi gọi API:', error);
    }
}
```

### 3.4. Minh chứng kết quả vận hành Bài tập 2

#### Hình 2.1: Giao diện Flow lập trình RESTful API trên Node-RED (`http://localhost:1880`)
![Minh chứng Node-RED Flow](images/anh_5_nodered_flow.png)

#### Hình 2.2: Phản hồi JSON chuẩn từ Endpoint `https://thanh59kmt.click/api/tacke`
![Minh chứng phản hồi JSON API](images/anh_6_curl_api_response.png)

#### Hình 2.3: Giao diện Website 1 gọi API và hiển thị trực quan dữ liệu sinh viên (`https://thanh59kmt.click`)
![Minh chứng Website 1 chạy trên domain thật](images/anh_3_website1_browser.png)

*(Xem thêm trang tổng hợp ảnh minh chứng tại: [MINH_CHUNG.md](MINH_CHUNG.md))*

### 3.5. Tổng kết và bài học kinh nghiệm (Bài tập 2)
- **Lỗi kỹ thuật đã gặp phải:**
  1. *Lỗi cú pháp trong Node Function & thiếu kết nối HTTP Response:* Ở bản thử nghiệm đầu tiên, cú pháp JavaScript lỗi trong node Function làm luồng Node-RED không biên dịch được, khiến request bị treo. **Cách khắc phục:** Viết chuẩn cú pháp ECMAScript, thiết lập tường minh `msg.statusCode = 200`, `msg.headers` và nối đầu ra tới node `http response`.
  2. *Lỗi 502 Bad Gateway tạm thời khi khởi động lại Node-RED:* Trong 3–5 giây đầu khi `btl_nodered` nạp palette nodes, truy vấn `/api/tacke` sẽ gặp lỗi 502 từ Nginx. **Cách khắc phục:** Theo dõi `docker logs btl_nodered` đợi thông báo `Started flows` hoàn tất rồi mới gửi yêu cầu kiểm thử.
  3. *Lỗi lệch đường dẫn (Trailing Slash) trong `proxy_pass`:* Khi thiếu dấu `/` cuối trong `proxy_pass http://nodered:1880/api/;`, Nginx ghép sai URI khiến Node-RED trả về `404 Cannot GET`. **Cách khắc phục:** Đồng bộ chính xác dấu `/` giữa `location /api/`, `proxy_pass http://nodered:1880/api/;` và đường dẫn trong node `http in`.
- **Kiến thức rút ra:**
  - Làm chủ kỹ thuật Reverse Proxy: Nginx đóng vai trò API Gateway giúp ẩn kín các cổng nội bộ (Node-RED 1880, MariaDB 3306) và nâng cao an toàn hệ thống.
  - Hiểu sâu cơ chế Same-Origin Policy (SOP), CORS, Mixed Content và cách xử lý bài bản ở tầng kiến trúc Web Server thay vì cấu hình lỏng lẻo ở ứng dụng.

---

## 4. HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG TỪ ĐẦU (DEPLOYMENT GUIDE)

### Bước 1: Sao chép mã nguồn và thiết lập biến môi trường
```bash
git clone https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT.git
cd BaiTapWeb_MongChiThanh_59KMT

cp .env.example .env
# Mở .env và điền TUNNEL_TOKEN của bạn từ Cloudflare Zero Trust
```

### Bước 2: Khởi chạy toàn bộ hệ thống bằng Docker Compose
```bash
docker compose up -d
docker compose ps
```

### Bước 3: Kiểm tra hoạt động
1. **Website 1 (Frontend + API):** `https://thanh59kmt.click`
2. **Website 2 (Multi-domain độc lập):** `https://thanhkmt.click`
3. **Endpoint RESTful API:** `https://thanh59kmt.click/api/tacke` và `https://thanh59kmt.click/api/dssv`
4. **Node-RED Editor:** `http://localhost:1880`
5. **phpMyAdmin:** `http://localhost:8080`
