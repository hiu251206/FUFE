# FUFE — Ứng dụng Luyện Thi FE (React + Vite + Convex)

Ứng dụng web ôn tập và luyện thi trắc nghiệm các môn học FE, xây dựng **đồng bộ 100% bằng JavaScript** (`.js` / `.jsx`) với **React + Vite** ở Frontend và **Convex** (`convex.dev`) làm Backend duy nhất.

---

## Công nghệ sử dụng

- **Ngôn ngữ:** JavaScript (ES Modules, đồng bộ từ Frontend tới Backend Convex).
- **Frontend:**
  - **React 19** (`react`, `react-dom`)
  - **Vite 8** (`vite`, `@vitejs/plugin-react`)
  - **React Router DOM 7** (`react-router-dom`)
  - **Lucide React** (`lucide-react`) — hệ thống icon
  - **CSS thuần** (CSS Variables, hỗ trợ chuyển đổi **Light Mode** nền giấy ô ly pastel & **Dark Mode** tông slate dịu mắt)
- **Backend & Database:**
  - **Convex** (`convex` — BaaS tại `convex.dev`)
  - Convex Document Database (`subjects`, `questions` với index truy vấn theo thứ tự và theo môn học)
  - Convex Queries & Mutations viết bằng JavaScript (`convex/subjects.js`, `convex/questions.js`, `convex/seed.js`)
  - Hỗ trợ fallback dữ liệu JSON cục bộ (`src/data/*.json`) khi chưa cấu hình `VITE_CONVEX_URL`
- **Linting & Build:** `oxlint`, `vite build`

---

## Tính năng chính

### 5 chế độ học & luyện thi
1. **Chế độ Học (`/study`):** Làm từng câu, xem đáp án đúng và giải thích ngay lập tức; có mục lục điều hướng nhanh và phím tắt (`←/→`, `↑/↓`, `Enter`, `1-5`/`A-E`, `Space`).
2. **Học Tự Động (`/auto-study`):** Tự động đếm ngược đọc câu hỏi (`20s`) và hiển thị đáp án/giải thích (`30s`), tùy chỉnh thời gian, tạm dừng/tiếp tục.
3. **Luyện Đề Cố Định (`/practice-fixed`):** Chia ngân hàng câu hỏi thành các đề cố định (`60 câu/đề`), thời gian làm bài `40 phút`.
4. **Luyện Không Giới Hạn (`/practice-untimed`):** Không giới hạn thời gian, hoàn thành toàn bộ câu hỏi trong môn học trước khi nộp bài.
5. **Đề Ngẫu Nhiên (`/practice-random`):** Trộn ngẫu nhiên `60 câu`, thời gian làm bài `30 phút`.

### Quản lý dữ liệu (CRUD) & Giao diện
- **CRUD Môn học:** Thêm môn mới, chỉnh sửa mã môn & tên môn đồng thời, xóa môn học (kèm xóa câu hỏi liên quan) qua menu 3 chấm trên từng môn, có pop-up xác nhận.
- **CRUD Câu hỏi (`/manage-questions`):** Xem chi tiết từng câu hỏi theo từng block, tìm kiếm, thêm/sửa/xóa câu hỏi, đáp án và giải thích.
- **Chuyển đổi Theme Sáng / Tối:** Nút chuyển đổi Mặt trăng / Mặt trời trên thanh header, lưu trạng thái vào `localStorage`.

---

## Cấu trúc thư mục

```text
fufe/
├── convex/                        # Backend Convex (100% JavaScript)
│   ├── schema.js                  # Định nghĩa bảng subjects, questions
│   ├── subjects.js                # Query & CRUD mutations cho môn học
│   ├── questions.js               # Query & CRUD mutations cho câu hỏi
│   └── seed.js                    # Mutation nạp dữ liệu ban đầu
├── public/
│   ├── images/                    # Hình ảnh minh họa câu hỏi
│   ├── favicon.svg                # Icon trình duyệt
│   └── logo.jpg                   # Logo thanh điều hướng
└── src/
    ├── components/
    │   ├── common/                # Navbar, FormattedContent, KeyboardHelp, PopupModal, SubjectModal, QuestionModal
    │   └── exam/                  # QuestionCard, ResultScreen, Timer
    ├── constants/                 # Danh sách môn học & cấu hình seed/fallback
    ├── contexts/                  # SubjectContext (Convex + fallback cục bộ)
    ├── data/                      # Bộ câu hỏi JSON cục bộ
    ├── pages/                     # Home, StudyMode, AutoStudyMode, Fixed/Untimed/RandomPractice, ManageQuestions
    ├── styles/                    # index.css (Light/Dark theme & layout)
    ├── utils/                     # examHelpers.js
    ├── App.jsx
    └── main.jsx
```

---

## Hướng dẫn cài đặt & chạy dự án

### 1. Cài đặt thư viện
```bash
cd fufe
npm install
```

### 2. Kết nối và chạy Backend Convex (Development)
```bash
npx convex dev
```
Lệnh này sẽ hướng dẫn đăng nhập `convex.dev`, tạo project/deployment, sinh thư mục `convex/_generated/` và tự động ghi `VITE_CONVEX_URL` vào `.env.local`.

### 3. Chạy Frontend
Mở terminal khác tại thư mục `fufe`:
```bash
npm run dev
```
Khi mở trang chủ lần đầu sau khi kết nối Convex, nhấn nút **"Nạp dữ liệu lên Convex"** để đẩy toàn bộ 6 môn học và câu hỏi lên database Convex.

*(Nếu chưa cấu hình `VITE_CONVEX_URL`, ứng dụng vẫn tự động chạy với dữ liệu JSON cục bộ).*

### 4. Các lệnh khác
```bash
npm run lint          # Kiểm tra code với oxlint
npm run build         # Build production vào thư mục dist/
npm run preview       # Xem trước bản build production
npx convex deploy     # Deploy backend Convex lên môi trường Production
```
