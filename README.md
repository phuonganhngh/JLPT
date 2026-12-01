# Kotoba

Ứng dụng học tiếng Nhật JLPT chạy trong trình duyệt. Bản hiện tại có bài N1 theo chủ đề Kinh doanh, thư viện có tìm kiếm, Grammar Drill, tự đánh giá câu viết, lịch FSRS cho Nhận biết và Sản sinh, phân tích bài đọc và sao lưu IndexedDB. N2 và N3 có bộ lọc riêng và chưa có nội dung đi kèm.

## Chạy và kiểm tra

Yêu cầu Node.js 22.12 trở lên.

```sh
npm ci
npm test
npm run dev
```

Mở port 3000. `npm run build` tạo thư mục `dist` gồm các tệp web tĩnh. Tab **Dữ liệu & cài đặt** nhận gói JSON giáo trình trong trình duyệt.

## Chuẩn bị gói N1 riêng tư

```sh
python3 -m venv private/venv
private/venv/bin/pip install -r requirements.txt
private/venv/bin/python scripts/prepare_n1.py '/path/Tettei.xlsx' '/path/Grammar N1.xlsx' private/n1.json
```

Script đọc `Vocabulary` và đúng tab `NEW`. Hai dòng về `Vたところで` chung một mục. Các mục lặp giữ tham chiếu nguồn. Ví dụ Nhật–Việt đã phát hiện lệch được lưu để biên tập và ẩn khỏi phần ví dụ học. Nhập `private/n1.json` từ trình duyệt. Để xem bản Cloud đã nạp sẵn giáo trình trong một phiên riêng tư, dùng `npm run build:private` rồi `npm run serve:private`. Chỉ cấp quyền truy cập dựa trên quyền sử dụng giáo trình.

## Triển khai GitHub Pages

Build công khai chỉ bao gồm ứng dụng. Quy trình [GitHub Actions](.github/workflows/pages.yml) kiểm thử, build và đăng `dist` khi `main` được cập nhật. Xác nhận mục **Settings → Pages → Source** của repo dùng **GitHub Actions**. Có thể chạy lại workflow bằng **Run workflow** sau khi thiết lập Pages. Không đưa `private/`, bảng tính, PDF nguồn hoặc bản sao lưu cá nhân vào repo hay artifact công khai.

## Phạm vi hiện tại

- Một bài hướng dẫn N1, tám mục từ và hai mẫu. Phân loại chín miền ban đầu và một số bản dịch EN được bổ sung thủ công.
- Bài đọc tách từ bằng Intl.Segmenter, tra cụm từ và nhận diện một số biến thể ngữ pháp bằng quy tắc. Có thể bỏ sót từ biến hình và cần người học xác nhận kết quả mơ hồ.
- TXT, PDF có lớp chữ và DOCX được xử lý cục bộ. PDF ảnh cần trích chữ trước. IndexedDB phụ thuộc vào trình duyệt và địa chỉ web. Chuyển thiết bị bằng bản sao lưu JSON.
