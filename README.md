# Digital Portfolio — Nguyễn Thị Chúc (MSV: 25031436)

Website Portfolio Kỹ thuật số dạng **trang web cuộn dọc hiện đại** phối bảng màu **Macaron hồng phấn – xanh cốm pastel** cho học phần **Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo**  
Lớp **K70 QLTT.B** — Ngành **Quản lý thông tin** — Trường Đại học Khoa học Xã hội và Nhân văn (VNU-USSH).

---

## 1. Cấu trúc thư mục

```text
digital-portfolio/
├── index.html          # 3 phần nối tiếp (Giới thiệu, 6 Dự án, Tổng kết) + Modal 6 bài tập
├── style.css           # Bảng màu Macaron, 4 bộ font Việt hóa, Scroll Reveal, hover & @media print A4
├── script.js           # Scroll Spy, thanh tiến độ cuộn, Scroll Reveal, Modal & nút Xuất PDF
├── README.md           # Hướng dẫn chỉnh sửa, thay font, xuất PDF và xuất bản web
└── assets/
    ├── fonts/          # Chừa sẵn nơi đặt file font .ttf / .otf / .woff2 Việt hóa riêng
    ├── images/         # Chứa ảnh đại diện (avatar.jpg) và ảnh minh họa 6 bài tập
    └── pdfs/           # Chứa 6 file báo cáo bài tập định dạng .pdf
```

---

## 2. Cách chỉnh sửa nội dung, ảnh, bài tập & font chữ

1. **Sửa chữ mẫu & điền 3 khung trống của Bài 1 → Bài 6:**
   - Mở `index.html`, nhấn `Ctrl + F` tìm từ khóa `[CẦN SỬA` để điền mục tiêu, quá trình thực hiện cho từng bài và tùy chỉnh phần Giới thiệu / Tổng kết.
2. **Chèn ảnh đại diện và ảnh minh họa:**
   - Thả ảnh vào `assets/images/` (xem gợi ý tên tệp trong `assets/images/README.txt`), tìm từ khóa `[CHÈN ẢNH` trong `index.html` và bỏ dấu comment `<!-- ... -->` ở thẻ `<img>` — khung giữ chỗ sẽ tự động ẩn.
3. **Đính kèm file PDF & link Video / Drive:**
   - Thả file `.pdf` vào `assets/pdfs/` khớp tên gợi ý (xem `assets/pdfs/README.txt`) và tìm `[CHÈN FILE PDF / LINK` trong `index.html` để dán URL thực tế (xóa `data-placeholder-link="true"` và thêm `target="_blank" rel="noopener"`).
4. **Thay font Việt hóa tải riêng (tùy chọn):**
   - Chép file `.ttf` / `.otf` vào `assets/fonts/` rồi bỏ dấu comment khối `@font-face` ở đầu tệp `style.css`.

---

## 3. Xuất file PDF chuẩn A4 nộp bài

1. Bấm nút **XUẤT PDF** trên thanh điều hướng (hoặc `Ctrl + P`).
2. Chọn **Lưu dưới dạng PDF (Save as PDF)**, khổ giấy **A4**, và **tích chọn "Đồ họa nền" (Background graphics)**.
3. Chế độ `@media print` sẽ tự tắt toàn bộ hiệu ứng động và bung trọn vẹn **Phần 1 (Hồ sơ sinh viên) → Phần 2 (Chi tiết đủ 3 khung của 6 bài tập) → Phần 3 (Tổng kết)** trên khổ giấy A4.

---

## 4. Đưa website lên mạng miễn phí

- **Netlify Drop:** Truy cập https://app.netlify.com/drop và kéo-thả thư mục `digital-portfolio` vào khung tải lên.
- **GitHub Pages:** Tải toàn bộ thư mục lên Repository công khai trên GitHub → **Settings** → **Pages** → chọn nhánh `main` (`/root`) → **Save**.
