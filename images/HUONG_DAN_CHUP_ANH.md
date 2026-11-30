# HƯỚNG DẪN CHỤP ẢNH MINH CHỨNG THEO ĐÚNG TIÊU CHUẨN CỦA ĐỀ BÀI

Theo quy chuẩn đánh giá của Bài tập lớn Lập trình Web:
1. **Chụp toàn bộ màn hình (Full-screen):** Bắt buộc phải nhìn thấy rõ:
   - Thanh địa chỉ trình duyệt (hiển thị rõ HTTPS và tên miền thật: `https://site1.thanh59kmt.click` hoặc `https://site2.thanh59kmt.click`).
   - Thanh tác vụ (Taskbar) của Windows hiển thị ngày, giờ hệ thống.
2. **Tuyệt đối nghiêm cấm:** Không cắt xén, không che mờ, không dùng Photoshop chỉnh sửa.

---

### Danh sách các ảnh minh chứng cần lưu vào thư mục này:

1. `anh_1_wsl_docker.png`: Chụp màn hình Terminal/PowerShell hiển thị phiên bản Ubuntu WSL2, lệnh `docker --version`, `docker compose version` và lệnh `docker ps` khi các container đang chạy.
2. `anh_2_cloudflare_tunnel.png`: Chụp giao diện Cloudflare Zero Trust Dashboard hiển thị Tunnel ở trạng thái **HEALTHY** và danh sách Public Hostname (`site1.thanh59kmt.click` và `site2.thanh59kmt.click`).
3. `anh_3_website1_browser.png`: Chụp Full-screen trình duyệt truy cập `https://site1.thanh59kmt.click` hiển thị banner thông tin sinh viên, các card thống kê và bảng dữ liệu sinh viên đã load thành công từ API.
4. `anh_4_website2_browser.png`: Chụp Full-screen trình duyệt truy cập `https://site2.thanh59kmt.click` hiển thị website thứ 2 chạy độc lập chứng minh tính năng Multi-domain.
5. `anh_5_nodered_flow.png`: Chụp màn hình giao diện Node-RED (`http://localhost:1880`) hiển thị Flow xử lý API gồm các node `http in`, `function` và `http response`.
6. `anh_6_curl_api_response.png`: Chụp màn hình Postman hoặc Terminal chạy lệnh `curl -i https://site1.thanh59kmt.click/api/tacke` nhận về JSON thành công (`ok: 1, msg: "thành công"`).
7. `anh_7_phpmyadmin.png`: Chụp giao diện phpMyAdmin (`http://localhost:8080`) kết nối MariaDB.
