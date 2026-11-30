// State lưu trữ dữ liệu
let rawData = null;
let studentsList = [];

// Khởi chạy khi tài liệu tải xong
document.addEventListener('DOMContentLoaded', () => {
    // Hiển thị domain hiện tại
    const domainEl = document.getElementById('current-domain');
    domainEl.textContent = window.location.host || 'localhost';

    // Đăng ký sự kiện
    document.getElementById('btn-refresh').addEventListener('click', fetchApiData);
    document.getElementById('search-input').addEventListener('input', applyFilters);
    document.getElementById('filter-status').addEventListener('change', applyFilters);
    document.getElementById('filter-sort').addEventListener('change', applyFilters);
    document.getElementById('btn-copy-curl').addEventListener('click', copyCurlCommand);

    // Tải dữ liệu lần đầu
    fetchApiData();
});

// Hàm gọi API qua Reverse Proxy Nginx
async function fetchApiData() {
    const loadingEl = document.getElementById('loading-spinner');
    const errorEl = document.getElementById('error-message');
    const tableContainer = document.getElementById('table-container');
    const statusBadge = document.getElementById('api-status-badge');
    const jsonEl = document.getElementById('json-raw');
    const timeEl = document.getElementById('response-time');

    loadingEl.style.display = 'block';
    errorEl.style.display = 'none';
    tableContainer.style.display = 'none';
    statusBadge.textContent = 'Đang tải...';
    statusBadge.className = 'stat-number status-badge';

    const startTime = performance.now();

    try {
        // Đường dẫn tương đối qua Nginx Reverse Proxy: /api/tacke
        // Tránh hoàn toàn lỗi CORS và Mixed Content (HTTP/HTTPS)
        const response = await fetch('/api/tacke', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        const duration = Math.round(performance.now() - startTime);
        timeEl.textContent = `Thời gian phản hồi: ${duration} ms`;

        if (!response.ok) {
            throw new Error(`HTTP error! Mã trạng thái: ${response.status}`);
        }

        const data = await response.json();
        rawData = data;
        studentsList = data.dssv || [];

        // Hiển thị JSON thô
        jsonEl.textContent = JSON.stringify(data, null, 2);

        // Cập nhật thẻ trạng thái
        statusBadge.textContent = `${data.msg} (200 OK)`;
        statusBadge.className = 'stat-number status-badge status-online';

        // Cập nhật các thẻ thống kê
        updateStats();

        // Áp dụng bộ lọc và render bảng
        applyFilters();

        loadingEl.style.display = 'none';
        tableContainer.style.display = 'block';

    } catch (error) {
        console.error('Lỗi khi gọi API:', error);
        loadingEl.style.display = 'none';
        errorEl.style.display = 'block';
        document.getElementById('error-detail').textContent = error.message;

        statusBadge.textContent = 'Mất kết nối';
        statusBadge.className = 'stat-number status-badge status-offline';
        jsonEl.textContent = JSON.stringify({ error: error.message }, null, 2);
    }
}

// Cập nhật các chỉ số thống kê
function updateStats() {
    const totalStudentsEl = document.getElementById('stat-total-students');
    const totalMoneyEl = document.getElementById('stat-total-money');

    if (!studentsList.length) {
        totalStudentsEl.textContent = '0';
        totalMoneyEl.textContent = '0 đ';
        return;
    }

    const totalMoney = studentsList.reduce((sum, item) => sum + (Number(item.money) || 0), 0);
    totalStudentsEl.textContent = studentsList.length;
    totalMoneyEl.textContent = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalMoney);
}

// Lọc và sắp xếp dữ liệu trên giao diện
function applyFilters() {
    const searchVal = document.getElementById('search-input').value.trim().toLowerCase();
    const statusVal = document.getElementById('filter-status').value;
    const sortVal = document.getElementById('filter-sort').value;

    let filtered = [...studentsList];

    // Lọc theo từ khóa tìm kiếm (tên hoặc mssv)
    if (searchVal) {
        filtered = filtered.filter(s => 
            (s.name && s.name.toLowerCase().includes(searchVal)) ||
            (s.mssv && s.mssv.toLowerCase().includes(searchVal))
        );
    }

    // Lọc theo trạng thái
    if (statusVal !== 'all') {
        filtered = filtered.filter(s => s.status === statusVal);
    }

    // Sắp xếp theo số tiền
    if (sortVal === 'asc') {
        filtered.sort((a, b) => (a.money || 0) - (b.money || 0));
    } else if (sortVal === 'desc') {
        filtered.sort((a, b) => (b.money || 0) - (a.money || 0));
    }

    renderTable(filtered);
}

// Render các hàng trong bảng
function renderTable(list) {
    const tbody = document.getElementById('student-table-body');
    tbody.innerHTML = '';

    if (list.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: #94a3b8; padding: 24px;">
                    Không tìm thấy dữ liệu sinh viên phù hợp.
                </td>
            </tr>
        `;
        return;
    }

    list.forEach((item, index) => {
        const tr = document.createElement('tr');
        const formattedMoney = new Intl.NumberFormat('vi-VN').format(item.money || 0);
        const isDone = item.status === 'Đã đóng';
        const badgeClass = isDone ? 'badge-success' : 'badge-warning';

        tr.innerHTML = `
            <td><strong>${index + 1}</strong></td>
            <td><code>${item.mssv || 'K23...'}</code></td>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td>${item.class || '59KMT'}</td>
            <td style="font-weight: 600; color: #1e3a8a;">${formattedMoney} đ</td>
            <td><span class="badge-tag ${badgeClass}">${escapeHtml(item.status || 'Chưa rõ')}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Hàm bảo vệ chống XSS
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(m) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        }[m];
    });
}

// Sao chép lệnh cURL để tiện kiểm tra bằng Terminal
function copyCurlCommand() {
    const url = `${window.location.origin}/api/tacke`;
    const curl = `curl -X GET "${url}" -H "Accept: application/json"`;
    navigator.clipboard.writeText(curl).then(() => {
        alert('Đã sao chép lệnh cURL vào bộ nhớ tạm:\n' + curl);
    }).catch(err => {
        prompt('Sao chép lệnh cURL:', curl);
    });
}
