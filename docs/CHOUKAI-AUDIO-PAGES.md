# Audio N1 trên GitHub Pages

Repository audio đã phục vụ GitHub Pages từ nhánh `main`, thư mục gốc `/`. Tệp `.nojekyll` phục vụ trực tiếp gói tĩnh. [Manifest audio đang hoạt động](https://phuonganhngh.github.io/kitsune-audio-n1/manifest.json)

Đường dẫn chuẩn có dạng `YYYY/MM/N1_YYYY-MM_M0n.mp3` và giữ hậu tố `_correct` cho bản 正解のみ đã xác minh. [Repository audio](https://github.com/phuonganhngh/kitsune-audio-n1)

`manifest.json` liệt kê tên, đường dẫn tương đối, loại bản ghi âm, kích thước byte và SHA-256. KITSUNE dùng danh mục đã có trong `public/choukai` và quy tắc tên để tạo URL. N1 mặc định dùng `https://phuonganhngh.github.io/kitsune-audio-n1/`; có thể đặt `VITE_CHOUKAI_N1_PAGES_BASE` cho bản thử nghiệm có thư mục năm/tháng. `VITE_CHOUKAI_AUDIO_BASE` vẫn ưu tiên cho cách phục vụ phẳng của môi trường phát triển cũ. Quy tắc chọn đoạn theo timestamp nằm trong KITSUNE.

Gói gồm 160 MP3 Mondai, 7 MP3 正解のみ và ba tệp tĩnh. Tổng dung lượng là 570.267.480 byte. Tệp lớn nhất là 6.414.887 byte. Các con số này nằm dưới mức 1 GB cho site Pages và mức 100 MiB cho một tệp Git. Pages có giới hạn băng thông mềm 100 GB/tháng. [Giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Giới hạn tệp GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)

## Quyền phân phối và điều kiện phát hành

| Tài liệu | Kết quả kiểm tra quyền | Xử lý |
| --- | --- | --- |
| Câu hỏi, đáp án, script, hình nguồn và lời giải | Chưa xác minh quyền phân phối hoặc quyền chuyển thể từ 30 PDF theo nhóm, bảng đáp án và script bổ sung. | Giới hạn ở bản riêng. |
| 160 MP3 thường và 7 MP3 正解のみ | Chưa xác minh quyền phân phối bản ghi hoặc quyền cắt ghép và phân phối bản dẫn xuất. Xác nhận đẩy commit trước đây cho phép thao tác Git. | Đánh dấu cả 167 MP3 hiện có trên Pages là công khai với quyền phân phối chưa xác minh. Giữ nguyên kho trong lần chuẩn bị này. |

Không tìm thấy văn bản cấp quyền cho tài liệu Choukai trong hồ sơ nguồn đã kiểm tra. Trang thông tin bản quyền JLPT chuyển đến trang bảo trì khi kiểm tra. Cần văn bản của chủ thể quyền, hoặc điều khoản giấy phép áp dụng cho từng nguồn, cho phép phân phối qua KITSUNE và chuyển thể nếu có. Phê duyệt phát hành cuối cùng của người dùng là bước riêng. [Thông tin bản quyền JLPT](https://www.jlpt.jp/e/reference/copyright.html)

KITSUNE dùng trạng thái mở giáo trình hiện có theo cấp độ. Sau khi nhập Pass N1, trang Choukai tự tải dữ liệu N1 từ đường dẫn đã cấu hình. Pass N3 mở riêng N3. Đây là kiểm soát giao diện phía trình duyệt. URL tệp trên Pages công khai có thể truy cập trực tiếp.

Bản sản xuất hiện giữ danh mục audio và mốc phát lại, với danh sách câu hỏi rỗng. Bản riêng giữ 689 câu, 663 câu chấm được, 523 timestamp xác minh và giới hạn được chấp nhận cho Mondai 5 kỳ 7/2017. Khi có quyền và phê duyệt, chỉ đóng gói các mục đã được phép cùng ảnh liên quan theo cấu trúc `choukai/lessons.json` và `choukai/source/`. Trình duyệt dùng Pass hiện có, không cần nhập gói Choukai.

Mondai 1–2 và câu hỏi kỳ 7/2026 đang thiếu nguồn. 正解のみ có 7/32 kỳ hoàn chỉnh. Trong 25 kỳ còn lại, 24 kỳ thiếu các đoạn lời dẫn hoặc lời đáp đúng đã xác minh, còn kỳ 7/2026 thiếu cả tài liệu câu hỏi.

- Đã hoàn chỉnh các kỳ 2010-07, 2010-12, 2011-07, 2011-12, 2014-07, 2014-12 và 2025-12.
- Đang chờ các kỳ 2012-07, 2012-12, 2013-07, 2013-12, 2015-07, 2015-12, 2016-07, 2016-12, 2017-07, 2017-12, 2018-07, 2018-12, 2019-07, 2019-12, 2020-12, 2021-07, 2021-12, 2022-07, 2022-12, 2023-07, 2023-12, 2024-07, 2024-12, 2025-07 và 2026-07.

Sau khi Pages phục vụ manifest, dùng `Range: bytes=1000-1999` trên MP3 dạng thường và 正解のみ. So sánh `206 Partial Content`, `Content-Range` và byte trả về với tệp trong kho. Phát thử từ KITSUNE trên desktop và mobile, gồm tua trong một đoạn đã xác minh, phát lại đoạn dùng chung và đổi sang 正解のみ. Kiểm tra URL Pages thực tế trước khi phát hành website KITSUNE.

Đã đối chiếu SHA-256 của 167 MP3 cục bộ với manifest và xác nhận URL Pages thực trả đúng 1.000 byte ở yêu cầu HTTP Range cho từng tệp. Kiểm tra Chromium trên desktop và mobile mô phỏng xác nhận phát từ kho riêng, tua theo timestamp và phát 正解のみ. Với N1 Mondai 5 kỳ 7/2017, Q2 phát lại theo mốc đã xác minh. Q3.1 và Q3.2 phát cả Mondai theo giới hạn đã được chấp nhận.
