# SantaClaude — Nền tảng Học tập & Ôn thi Đa Môn

Ứng dụng học tập & ôn thi theo phong cách **Astra AI** (`astra-ai.co/vi`), hỗ trợ nhiều môn học đại học, nhập tài liệu từ NotebookLM / Gemini / Slide, và lưu trữ Database cho cả cá nhân lẫn khách hàng tiềm năng.

## Tính năng chính
1. **Đa môn học khởi tạo sẵn**:
   - **Thống kê trong kinh tế và kinh doanh** (`STAT201`)
   - **Quản lý học** (`MGT101`)
   - **Pháp luật đại cương** (`LAW101`)
2. **Nhập từ NotebookLM / Gemini & Tạo hàng loạt**:
   - Tách chương/bài học, công thức/điều luật, Flashcards và câu hỏi trắc nghiệm từ Study Guide / Slide (hỗ trợ cả chế độ Offline 0đ lẫn Gemini 2.5 Flash API).
   - Tạo nhiều môn học cùng lúc chỉ trong 1 lần dán danh sách hoặc khối `=== Tên môn ===`.
3. **5 chế độ học chuẩn Astra**:
   - **Bài học & Ghi chú**: Đánh dấu đã ôn, ghi chú cá nhân tự động lưu.
   - **Gia sư AI & Giải bài**: Chế độ gia sư gợi mở + giải bài từng bước (Offline Smart hoặc Gemini API).
   - **Flashcards SM-2**: Thuật toán lặp lại ngắt quãng (`Lại / Khó / Tốt / Dễ`).
   - **Đề thi thử & Sổ tay lỗi sai**: Tự động lưu điểm và câu làm sai để ôn lại.
   - **Lộ trình ôn thi**: Tự chia lịch ôn theo ngày thi dự kiến.
4. **Database & Không gian Khách hàng**:
   - Lưu tự động trên trình duyệt bằng **IndexedDB** (`SantaClaude_DB`).
   - Tạo nhiều hồ sơ khách hàng/học viên, cấp bộ môn học từ Admin, xuất gói môn học `.json` hoặc toàn bộ Database.
   - Sẵn sàng kết nối **Supabase (PostgreSQL)** qua `supabase/schema.sql`.

## Cách mở ứng dụng
- **Cách 1 (Khuyên dùng - Server nội bộ):** Chạy PowerShell:
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8080
  ```
  Sau đó mở `http://127.0.0.1:8080/` trên trình duyệt.
- **Cách 2 (Mở trực tiếp):** Nhấp đúp mở tệp `index.html` bằng Chrome/Edge.
