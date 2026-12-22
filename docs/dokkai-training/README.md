# 読解トレーニング V1.0

N1 読解 có hai chế độ. 通常モード dùng luồng hiện có. N1 cần mở khóa theo điều kiện của bản hosted trước khi thấy 読解トレーニング. Module dùng JSON cục bộ khi build.

## Tích hợp Batch 01–02

1. Mở [2026-07](../../data/dokkai-training/v1/exams/2026-07.json) và [2025-12](../../data/dokkai-training/v1/exams/2025-12.json). Mỗi tệp có Q45–Q48. Giữ nguyên thứ tự lựa chọn, ID, đáp án và provenance.
2. Dùng [mẫu analysis](analysis.template.json) để thay riêng `items[i].analysis`. Các giá trị trống trong mẫu là chỗ điền khi soạn, chưa đạt schema. Chỉ đặt `status: "complete"` khi đã điền và kiểm tra toàn bộ trường bắt buộc. Khi chưa xong, giữ `{"status":"missing"}` và giao diện hiển thị 未収録.
3. Viết lời giải bằng tiếng Việt và giữ nguyên dẫn chứng tiếng Nhật. `sentences` và `chunks` theo thứ tự xuất hiện. Dùng mảng rỗng cho tín hiệu, dự đoán hay phân tích lại khi không áp dụng. Các hoạt động V0.2 có thể đồng thời hoặc lặp lại. Các quan hệ trong `discourse.map` dùng nhãn đầu mút nhất quán. `syntax[].sentence` bắt đầu từ 1.
4. Trong `questionAnalysis.evidence`, mỗi `quote` phải khớp nguyên văn thân bài. Lưu bốn giải thích theo ID 1–4. Mỗi phương án nhiễu cần ít nhất một mã E01–E10. Vocabulary, grammar và checklist dùng mảng `errorCodes` khi thích hợp. Sau khi người học chọn và kiểm tra, tab 設問 mới hiển thị chi tiết lời giải đáp án.
5. Xem [JSON Schema](../../data/dokkai-training/v1/schema.json) và [đính chính nguồn](source-corrections.md). Chạy `npm ci`, `npm test` và `npm run build`. Rà thủ công cả tám lời giải trước khi đề nghị merge.

## Bổ sung kỳ tiếp theo

Đặt JSON mới tên `YYYY-MM.json` cùng thư mục `data/dokkai-training/v1/exams/`. Danh sách kỳ nhận tệp mới sau lần build tiếp theo. Các kỳ còn lại theo phạm vi V1.0 gồm 2025-07, 2024-12, 2024-07, 2023-12, 2023-07, 2022-12, 2022-07, 2021-12, 2021-07. Kèm nguồn chính xác trên branch dữ liệu và giữ cấu trúc V1.0. Tiêu chí của mã E01–E10 nằm trong `src/dokkai-training-data.js`.

## Phân tích cấu trúc Q45

Schema V1.0 hỗ trợ trường tùy chọn `syntax[].presentation`. Khi có trường này, tab 構文 dùng `skeleton`, `components` (ID, nguyên văn và vai trò), `structureMap` và `scope` đã biên tập. Khi thiếu trường này, tab giữ cách hiển thị hiện có. Không suy diễn khung câu cho dữ liệu cũ.

Map rộng 360 đơn vị SVG. Mỗi node có ID và hộp trong map. Edge chỉ định ID đầu và cuối, cạnh nối vào hộp và điểm trung gian nếu cần. Kiểu quan hệ gồm `dependency`, `reference`, `condition`, `parallel`, `modality` và `sequence`. Đây là bản đồ phục vụ diễn giải. Quan hệ điều kiện, quy chiếu và phạm vi tình thái được phân biệt với quan hệ phụ thuộc ngữ pháp. Tab ② và ③ dùng cùng vị trí câu. Chuyển câu đặt lại cụm đầu, còn việc chuyển qua lại giữa hai tab giữ nguyên tiến độ của câu đang chọn.

### N1・2026年7月・中文 Q49–56

The July file keeps its original V1.0 exam category and root Master reference to Mondai 08. The shared checkpoint applies to both sections. For an individual question, the Evidence Registry keyed by question ID supplies the section category and Master section path. Q45–48 use Mondai 08 and Q49–56 use Mondai 09. Item-level source references retain their original PDF, passage page, image and answer key page. Q49–56 use the standard six-tab analysis without a Pedagogical Adapter sidecar.
