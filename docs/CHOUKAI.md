# KITSUNE 聴解

Mở 聴解 từ 問題演習 hoặc mục công cụ. 年度別 và 問題別 liên kết tới cùng câu hỏi và ghi kết quả vào Progress thông qua lịch sử hiện có. Quyền học kế thừa giáo trình N1/N3 đang mở. Hệ thống tra từ theo vùng chọn lưu được vào マイ辞書. Nếu mục từ đủ cách đọc và nghĩa cho định dạng thẻ hiện có, bảng tra cứu cũng cho phép lưu vào bộ 暗記カード「聴解の語彙」.

## Chạy với dữ liệu riêng

Bản build mặc định chỉ chứa manifest và cấu trúc bài nghe. Script, đáp án và ảnh gốc đã trích từ PDF nằm tại private/choukai-content trong môi trường phát triển. Thư mục private bị loại khỏi Git và bản build. Các MP3 dùng thử nằm ngoài repository tại /workspace/work/choukai-source/audio.

`npm run build:private` ghép `lessons.json` và ảnh trong `source/` vào `private/site/choukai/`. Bản riêng dùng các mốc đã có trong `public/choukai/alignment.json` và audio N1 trên GitHub Pages. Nếu có `private/n1.json`, bản riêng nạp sẵn giáo trình N1. Nếu chưa có tệp này, dùng Pass N1 hiện có như trên Pages. Pass N3 mở riêng nội dung N3. Chỉ phục vụ `private/site` trên máy cục bộ hoặc qua máy chủ có kiểm soát truy cập.

Mẫu cấu hình đã dùng để kiểm thử cục bộ.

```bash
CHOUKAI_DEV_AUDIO_DIR=/workspace/work/choukai-source/audio \
VITE_CHOUKAI_AUDIO_BASE=/@fs/workspace/work/choukai-source/audio \
VITE_CHOUKAI_DATA_BASE=/@fs/workspace/work/JLPT/private/choukai-content \
npm run dev -- --port 3100
```

Trước khi triển khai thực tế, trỏ VITE_CHOUKAI_DATA_BASE tới nơi cung cấp lessons.json và thư mục source có kiểm soát truy cập. Trỏ VITE_CHOUKAI_AUDIO_BASE tới nơi phục vụ MP3 và hỗ trợ HTTP Range. Trang Pages mặc định không phục vụ tài liệu riêng. Quyền hiển thị trong ứng dụng dựa trên khóa giáo trình hiện có. Quyền truy cập tệp qua HTTP cần được cấu hình ở nơi lưu trữ. Không đặt đáp án hay audio vào public để vượt qua bước này.

## Nhập kỳ thi và câu hỏi

- public/choukai/audio.json chứa từng Mondai theo level, year, month và mondai. verification_status và verification_note giữ trạng thái kiểm tra của dữ liệu nguồn. Audio chỉ được tải khi chọn phần tương ứng.
- lessons.json phiên bản 1 chứa questions và groups. Một câu dùng question_id ổn định, level, year, month, mondai và question_number. question_label có thể giữ số ghép như 3.1 mà không ảnh hưởng thứ tự.
- options là danh sách theo thứ tự nguồn. Mỗi lựa chọn có id và có thể có text. correct_answer trùng id của phương án đúng. M01 và M02 yêu cầu đủ văn bản tiếng Nhật. M03 đến M05 chỉ hiện các nút số khi làm bài.
- question_group_id tham chiếu một nhóm trong cùng kỳ thi và Mondai. Nhóm có thể cung cấp script, audio_file, audio_start, audio_end, references và phần giải dùng chung.
- question_text, script, translation, explanation, tips và references hỗ trợ văn bản hoặc khối ảnh và bảng. Có thể giữ nguyên ảnh bố cục nguồn cùng bản OCR để tra từ. Dùng references trước khi trả lời cho hình/bảng cần thiết để làm bài. Đặt phần phân tích có đáp án vào explanation.
- Câu có data_status bằng ready và answer_verification_status bằng verified mới được chấm. Khi đáp án hay số lựa chọn thiếu, dùng partial hoặc pending. Hai Mondai chưa có nguồn chỉ cần thêm dữ liệu theo cấu trúc này.
- Timestamp tính bằng giây tương đối từ đầu MP3 Mondai. audio_start và audio_end cần kèm timestamp_verification_status bằng verified. Có thể nhập trực tiếp trong câu/nhóm hoặc đặt các clip có question_id trong alignment.json.
- 正解のみ dùng danh mục correct-audio.json. Chỉ khai báo tệp hoàn chỉnh đã xác minh. scripts/build-choukai-correct.py nhận danh sách đoạn lời dẫn và đáp án đã kiểm chứng cho từng câu, ghép giọng gốc với khoảng nghỉ và ghi sang thư mục audio bên ngoài repo.

## Nguồn và trạng thái

PDF Mondai 3, 4 và 5 bao phủ 31 kỳ N1 đến tháng 12/2025. N1 tháng 7/2026 hiện có audio và thiếu tài liệu câu hỏi. Một số bản PDF có lớp chữ chồng với hình hiển thị. Ảnh cắt của vùng script và phần giải giữ nguyên bố cục gốc. Phần chữ nhận dạng, nếu có, được gắn nhãn bản nháp để tra từ và không thay thế nội dung gốc.

Đáp án Mondai 4 chỉ được sử dụng khi số phương án đọc trong audio và số đáp án trong PDF đã đối chiếu được. Một số câu Mondai 5 có đáp án nhưng tài liệu ghi rõ chưa xác minh được thứ tự hoặc nội dung lựa chọn. Những câu này vẫn chưa mở chấm điểm. Chỉ các khoảng âm thanh đã xác minh xuất hiện trong alignment.json.

Danh sách từng câu cần rà soát, các cảnh báo cắt âm thanh Phase 1 và các kỳ còn thiếu bản 正解のみ nằm trong private/choukai-content/review.csv.
