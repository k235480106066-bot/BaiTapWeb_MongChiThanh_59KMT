# BÀI TẬP LỚN: PHÁT TRIỂN ỨNG DỤNG TRÊN NỀN WEB

- **Trường:** Trường Đại học Kỹ thuật Công nghiệp (TNUT) — Khoa Điện tử — Bộ môn Công nghệ thông tin
- **Giảng viên hướng dẫn:** ThS. Đỗ Duy Cốp
- **Sinh viên thực hiện:** Mông Chí Thành
- **Mã sinh viên:** K235480106066
- **Lớp:** K59KMT (Khoá 59) — Ngành: Kỹ thuật máy tính
- **Kho lưu trữ GitHub (Public):** [https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT](https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT)
- **Tên miền thực tế triển khai:**
  - **Website 1 (Tích hợp RESTful API Node-RED):** `https://thanh59kmt.click`
  - **Website 2 (Multi-domain Hosting độc lập):** `https://thanhkmt.click`
  - **Endpoint RESTful API:** `https://thanh59kmt.click/api/tacke` (và `/api/dssv`)

---

## MỤC LỤC
1. [Chương 1: Tổng quan về phát triển ứng dụng trên nền web](#chương-1-tổng-quan-về-phát-triển-ứng-dụng-trên-nền-web)
2. [Chương 2: Triển khai hạ tầng dịch vụ web với Docker Compose và Nginx Virtual Host (Bài tập 1)](#chương-2-triển-khai-hạ-tầng-dịch-vụ-web-với-docker-compose-và-nginx-virtual-host)
3. [Chương 3: Xây dựng và tích hợp API trên nền tảng Node-RED với giao diện Web (Bài tập 2)](#chương-3-xây-dựng-và-tích-hợp-api-trên-nền-tảng-node-red-với-giao-diện-web)
4. [Chương 4: Kết luận và đề xuất](#chương-4-kết-luận-và-đề-xuất)

---

## Chương 1: Tổng quan về phát triển ứng dụng trên nền web

Hệ thống được triển khai theo mô hình kiến trúc Client – Server kết hợp vi dịch vụ (Microservices) chạy trên Docker Compose:

```mermaid
flowchart TD
    Client["Client / Trình duyệt người dùng (Internet)"]
    CF["Cloudflare Edge Network (HTTPS/TLS tự động)"]
    Tunnel["Cloudflare Tunnel (btl_cloudflared)"]
    Nginx["Nginx Web Server & Reverse Proxy (btl_nginx :80)"]
    Site1["Website 1 (html/site1)"]
    Site2["Website 2 (html/site2)"]
    NodeRed["Node-RED API Engine (btl_nodered :1880)"]
    MariaDB["MariaDB 10.11 (btl_mariadb :3306)"]
    PMA["phpMyAdmin (btl_phpmyadmin :8080)"]

    Client -->|HTTPS| CF
    CF -->|Zero Trust Tunnel| Tunnel
    Tunnel -->|HTTP :80| Nginx
    Nginx -->|Host: thanh59kmt.click| Site1
    Nginx -->|Host: thanhkmt.click| Site2
    Nginx -->|location /api/ -> proxy_pass| NodeRed
    NodeRed --> MariaDB
    PMA --> MariaDB
```

---

## Chương 2: Triển khai hạ tầng dịch vụ web với Docker Compose và Nginx Virtual Host

### 2.1. Cài đặt môi trường Linux (WSL2 Ubuntu 24.04) và Docker Compose
Kiểm tra hệ điều hành Ubuntu 24.04.5 LTS trên WSL2 và phiên bản Docker Engine (v29.1.3) cùng Docker Compose (v2.40.3):

![Hình 2.1: Hệ điều hành Linux Ubuntu 24.04 LTS trên WSL2](images/hinh_2_1_ubuntu_wsl.png)
*Hình 2.1: Giao diện môi trường hệ điều hành Linux Ubuntu 24.04 LTS chạy trên WSL2*

![Hình 2.2: Phiên bản Docker và Docker Compose](images/hinh_2_2_docker_version.png)
*Hình 2.2: Kết quả kiểm tra phiên bản Docker Engine và Docker Compose trên Terminal*

### 2.2. Triển khai cụm 05 dịch vụ bằng Docker Compose (`docker-compose.yml`)
Khởi chạy đồng bộ 05 dịch vụ: `btl_nginx`, `btl_nodered`, `btl_mariadb`, `btl_phpmyadmin`, `btl_cloudflared` trên mạng nội bộ `btl_web_network`.

![Hình 2.3: Nội dung tệp docker-compose.yml](images/hinh_2_3_docker_compose.png)
*Hình 2.3: Nội dung tệp cấu hình `docker-compose.yml` trên Terminal Ubuntu*

### 2.3. Cấu hình Cloudflare Tunnel và Nginx Virtual Host chạy 02 website với 02 tên miền thực
- **Cloudflare Zero Trust Tunnel (`Thanh_KMT01` – ID `7ecef4a4-8a54-47c9-8aab-37e017835b8a`):** Trỏ `thanh59kmt.click` và `thanhkmt.click` về `http://nginx:80`.

![Hình 2.4: Cấu hình Public Hostnames trên Cloudflare Zero Trust](images/hinh_2_4_cloudflare_routes.png)
*Hình 2.4: Cấu hình Public Hostnames (`thanh59kmt.click` và `thanhkmt.click`) trên giao diện Cloudflare Zero Trust*

![Hình 2.5: Cấu hình Nginx Virtual Host](images/hinh_2_5_nginx_vhost.png)
*Hình 2.5: Nội dung các tệp cấu hình Nginx Virtual Host (`site1.conf` và `site2.conf`)*

### 2.4. Kết quả vận hành thực tế Bài tập 1

![Hình 2.6: Kết quả docker ps hiển thị 5 container đang Up](images/anh_1_wsl_docker.png)
*Hình 2.6: Kết quả lệnh `docker ps` hiển thị đồng bộ 05 container ở trạng thái Up*

![Hình 2.7: Truy cập Website 1 qua tên miền thật](images/anh_3_website1_browser.png)
*Hình 2.7: Kết quả truy cập thực tế Website 1 trên trình duyệt tại `https://thanh59kmt.click`*

![Hình 2.8: Truy cập Website 2 độc lập qua tên miền thật](images/anh_4_website2_browser.png)
*Hình 2.8: Kết quả truy cập thực tế Website 2 độc lập trên trình duyệt tại `https://thanhkmt.click`*

![Hình 2.9: phpMyAdmin kết nối MariaDB](images/anh_7_phpmyadmin.png)
*Hình 2.9: Giao diện quản trị phpMyAdmin (`http://localhost:8080`) kết nối MariaDB 10.11*

### 2.5. Tổng kết và bài học kinh nghiệm (Bài tập 1)
- **Lỗi định tuyến nhầm Virtual Host giữa 02 tên miền:** Ban đầu `site2.conf` dùng `server_name domain2.com` chưa khớp Host Header từ Cloudflare. Khắc phục bằng cách cập nhật tường minh `server_name thanhkmt.click` và kiểm thử bằng `curl -H 'Host: thanhkmt.click' http://localhost/`.
- **Lỗi xác thực Cloudflare Tunnel & bảo mật Token:** Tách `TUNNEL_TOKEN` ra tệp `.env` (chặn bằng `.gitignore`, cung cấp `.env.example` mẫu trên GitHub) và xác minh kết nối qua `docker logs btl_cloudflared`.
- **Cơ chế ngủ đông WSL2:** Windows tự tạm dừng WSL2 sau ~8 giây nếu đóng hết cửa sổ Terminal Ubuntu; cần duy trì một phiên Terminal mở trong quá trình kiểm thử.

---

## Chương 3: Xây dựng và tích hợp API trên nền tảng Node-RED với giao diện Web

### 3.1. Thiết kế luồng xử lý RESTful API trả về JSON trên Node-RED
Xây dựng Flow gồm các node `http in` (`GET /api/tacke` và `/api/dssv`) → `function` (lọc trạng thái, sắp xếp số tiền, tính tổng quỹ bằng `reduce()`) → `http response` (`200 OK`, `application/json; charset=utf-8`). Trình biên tập Node-RED được bảo vệ đăng nhập `adminAuth` mã hóa `bcrypt` trong `nodered/settings.js`.

![Hình 3.1: Sơ đồ luồng Flow trên Node-RED](images/anh_5_nodered_flow.png)
*Hình 3.1: Sơ đồ luồng (Flow) xử lý RESTful API trên giao diện Node-RED (`http://localhost:1880`)*

![Hình 3.2: Chi tiết thuật toán trong Node Function](images/hinh_3_2_nodered_function.png)
*Hình 3.2: Cửa sổ cấu hình chi tiết thuật toán JavaScript trong Node Function*

### 3.2. Cấu hình Nginx Reverse Proxy định tuyến `/api/` tới Node-RED
Cấu hình `location /api/ { proxy_pass http://nodered:1880/api/; ... }` trong `nginx/conf.d/site1.conf` giúp trình duyệt gọi đường dẫn tương đối `/api/tacke` trên cùng tên miền HTTPS `thanh59kmt.click`, loại bỏ hoàn toàn lỗi **CORS** và **Mixed Content**.

![Hình 3.3: Cấu hình Nginx /api/ và kiểm tra nginx -t](images/hinh_3_3_nginx_api_test.png)
*Hình 3.3: Cấu hình Nginx bổ sung khối `location /api/` và kết quả kiểm tra cú pháp `docker exec btl_nginx nginx -t`*

![Hình 3.4: Kết quả JSON trả về từ Endpoint /api/tacke](images/anh_6_curl_api_response.png)
*Hình 3.4: Kết quả dữ liệu JSON trả về khi truy cập trực tiếp `https://thanh59kmt.click/api/tacke` trên trình duyệt*

### 3.3. Tích hợp JavaScript Fetch API trên trang HTML và kiểm thử DevTools

![Hình 3.5: Giao diện Website 1 hiển thị dữ liệu từ API](images/anh_3_website1_browser.png)
*Hình 3.5: Giao diện Website 1 tại `https://thanh59kmt.click` hiển thị trực quan dữ liệu nhận từ API Node-RED*

![Hình 3.6: Kiểm tra gói tin GET /api/tacke 200 OK trong DevTools Network](images/hinh_3_6_devtools_network.png)
*Hình 3.6: Kiểm tra gói tin gọi API `GET /api/tacke` đạt trạng thái `200 OK` trong tab Network (DevTools F12)*

### 3.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)
- **Lỗi cú pháp Node Function & thiếu nối tới `http response`:** Chuẩn hóa cú pháp JavaScript, gán rõ `msg.statusCode = 200`, `msg.headers` và nối đầu ra tới `http response` để tránh treo request.
- **Lỗi `502 Bad Gateway` tạm thời sau khi restart Node-RED:** Chờ `Started flows` trong `docker logs btl_nodered` hoàn tất (3–5 giây) rồi mới gửi request kiểm thử.
- **Lỗi dấu gạch chéo cuối URI (Trailing Slash) trong `proxy_pass`:** Đồng bộ chính xác `location /api/` với `proxy_pass http://nodered:1880/api/;` để tránh lỗi `404 Cannot GET`.

---

## Chương 4: Kết luận và đề xuất

### Hướng dẫn khởi chạy hệ thống
```bash
git clone https://github.com/k235480106066-bot/BaiTapWeb_MongChiThanh_59KMT.git
cd BaiTapWeb_MongChiThanh_59KMT
cp .env.example .env
# Điền TUNNEL_TOKEN của bạn vào tệp .env
docker compose up -d
docker ps
```
