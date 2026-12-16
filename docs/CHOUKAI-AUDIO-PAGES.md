# Audio N1 trên GitHub Pages

Repository audio đã phục vụ GitHub Pages từ nhánh `main`, thư mục gốc `/`. Tệp `.nojekyll` phục vụ trực tiếp gói tĩnh. [Manifest audio đang hoạt động](https://phuonganhngh.github.io/kitsune-audio-n1/manifest.json)

Đường dẫn chuẩn có dạng `YYYY/MM/N1_YYYY-MM_M0n.mp3` và giữ hậu tố `_correct` cho bản 正解のみ đã xác minh. [Repository audio](https://github.com/phuonganhngh/kitsune-audio-n1)

`manifest.json` liệt kê tên, đường dẫn tương đối, loại bản ghi âm, kích thước byte và SHA-256. KITSUNE dùng danh mục đã có trong `public/choukai` và quy tắc tên để tạo URL. N1 mặc định dùng `https://phuonganhngh.github.io/kitsune-audio-n1/`; có thể đặt `VITE_CHOUKAI_N1_PAGES_BASE` cho bản thử nghiệm có thư mục năm/tháng. `VITE_CHOUKAI_AUDIO_BASE` vẫn ưu tiên cho cách phục vụ phẳng của môi trường phát triển cũ. Quy tắc chọn đoạn theo timestamp nằm trong KITSUNE.

Gói gồm 160 MP3 Mondai, 7 MP3 正解のみ và ba tệp tĩnh. Tổng dung lượng là 570.267.480 byte. Tệp lớn nhất là 6.414.887 byte. Các con số này nằm dưới mức 1 GB cho site Pages và mức 100 MiB cho một tệp Git. Pages có giới hạn băng thông mềm 100 GB/tháng. [Giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Giới hạn tệp GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)

## Quyền phân phối và phát hành

Chủ dự án đã xác nhận quyền xuất bản, phân phối và chuyển thể tài liệu Choukai cho KITSUNE. Nhánh `feature/choukai` chứa bản chuẩn bị phát hành. Workflow Pages chỉ có thể triển khai từ `main`. Chờ phê duyệt trước khi hợp nhất và triển khai.

Bản build Pages chứa 689 câu, 663 câu chấm được, 523 timestamp đã xác minh và 822 ảnh nguồn được tham chiếu. Bản này giữ giới hạn đã chấp nhận của Mondai 5 kỳ 7/2017. Dữ liệu phát hành nằm tại `public/choukai/lessons.json` và `public/choukai/source/`. Báo cáo kiểm chứng và dữ liệu cắt audio vẫn nằm trong workspace riêng.

Sau khi mở giáo trình, KITSUNE dùng trạng thái Pass của từng cấp để hiển thị Choukai. N3 vẫn mở riêng và hiển thị trạng thái chờ tài liệu Choukai. Người học không cần nhập gói Choukai. Pass kiểm soát giao diện phía trình duyệt. Các tệp tĩnh của Pages có thể đọc trực tiếp qua URL sau khi triển khai.

Mondai 1–2 và câu hỏi kỳ 7/2026 đang thiếu nguồn. 正解のみ có 7/32 kỳ hoàn chỉnh. Trong 25 kỳ còn lại, 24 kỳ thiếu các đoạn lời dẫn hoặc lời đáp đúng đã xác minh, còn kỳ 7/2026 thiếu cả tài liệu câu hỏi.

- Đã hoàn chỉnh các kỳ 2010-07, 2010-12, 2011-07, 2011-12, 2014-07, 2014-12 và 2025-12.
- Đang chờ các kỳ 2012-07, 2012-12, 2013-07, 2013-12, 2015-07, 2015-12, 2016-07, 2016-12, 2017-07, 2017-12, 2018-07, 2018-12, 2019-07, 2019-12, 2020-12, 2021-07, 2021-12, 2022-07, 2022-12, 2023-07, 2023-12, 2024-07, 2024-12, 2025-07 và 2026-07.

Sau khi Pages phục vụ manifest, dùng `Range: bytes=1000-1999` trên MP3 dạng thường và 正解のみ. So sánh `206 Partial Content`, `Content-Range` và byte trả về với tệp trong kho. Phát thử từ KITSUNE trên desktop và mobile, gồm tua trong một đoạn đã xác minh, phát lại đoạn dùng chung và đổi sang 正解のみ. Kiểm tra URL Pages thực tế trước khi phát hành website KITSUNE.

Đã đối chiếu SHA-256 của 167 MP3 cục bộ với manifest và xác nhận URL Pages thực trả đúng 1.000 byte ở yêu cầu HTTP Range cho từng tệp. Kiểm tra Chromium trên desktop và mobile mô phỏng xác nhận phát từ kho riêng, tua theo timestamp và phát 正解のみ. Với N1 Mondai 5 kỳ 7/2017, Q2 phát lại theo mốc đã xác minh. Q3.1 và Q3.2 phát cả Mondai theo giới hạn đã được chấp nhận.
