# TỔNG HỢP HÌNH ẢNH MINH CHỨNG THỰC TẾ — BÀI TẬP LỚN LẬP TRÌNH WEB

- **Sinh viên thực hiện:** Mông Chí Thành
- **Mã sinh viên:** K235480106066
- **Lớp:** 59KMT
- **Học phần:** Lập trình Web
- **Tên miền triển khai:**
  - Website 1: `https://thanh59kmt.click`
  - Website 2: `https://thanhkmt.click`
  - Endpoint API: `https://thanh59kmt.click/api/tacke`

> **Quy chuẩn hình ảnh:** Toàn bộ ảnh được chụp toàn màn hình (**Full-screen**) vào sáng ngày **03/12/2026**, hiển thị đầy đủ thanh địa chỉ trình duyệt (URL tên miền thật), thanh tác vụ (Taskbar) cùng ngày giờ hệ thống, không chỉnh sửa cắt ghép.

---

## I. MINH CHỨNG BÀI TẬP 1: HẠ TẦNG MÁY CHỦ & ĐA TÊN MIỀN (MULTI-DOMAIN)

### 1. Hệ điều hành Linux (WSL2 Ubuntu 24.04), Docker & 05 Container Microservices
![Minh chứng hệ điều hành WSL2 và Docker](images/anh_1_wsl_docker.png)

### 2. Website 2 hoạt động độc lập qua tên miền thật (`https://thanhkmt.click`)
![Minh chứng Website 2 chạy độc lập](images/anh_4_website2_browser.png)

### 3. Giao diện quản trị cơ sở dữ liệu phpMyAdmin kết nối MariaDB (`http://localhost:8080`)
![Minh chứng phpMyAdmin và MariaDB](images/anh_7_phpmyadmin.png)

---

## II. MINH CHỨNG BÀI TẬP 2: XÂY DỰNG & TÍCH HỢP RESTFUL API

### 4. Luồng xử lý RESTful API trên Node-RED (`http in` -> `function` -> `http response`)
![Minh chứng Node-RED Flow](images/anh_5_nodered_flow.png)

### 5. Phản hồi JSON chuẩn từ Endpoint API (`https://thanh59kmt.click/api/tacke`)
![Minh chứng phản hồi JSON API](images/anh_6_curl_api_response.png)

### 6. Website 1 tích hợp JavaScript Fetch API hiển thị dữ liệu trực quan (`https://thanh59kmt.click`)
![Minh chứng Website 1 gọi API thành công](images/anh_3_website1_browser.png)
