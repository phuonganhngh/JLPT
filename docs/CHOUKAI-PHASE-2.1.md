# KITSUNE · Xác minh dữ liệu Choukai N1

## Kết quả

| Mondai | Tổng số câu | Chấm được trước → sau | Timestamp trước → sau | Còn thiếu lựa chọn |
| --- | ---: | ---: | ---: | ---: |
| Mondai 3 | 176 | 140 → 176 | 14 → 111 | 0 |
| Mondai 4 | 400 | 187 → 400 | 14 → 355 | 0 |
| Mondai 5 | 113 | 87 → 87 | 4 → 57 | 26 |
| **Tổng** | 689 | 414 → 663 | 32 → 523 | 26 |

Cột timestamp đếm số **câu** nghe được theo đoạn đã xác minh. Hai câu Mondai 5 có cùng hội thoại dùng một mục trong `alignment.json`. Các mốc xác minh từ commit `37761e5` được giữ nguyên. Các mốc mới tính theo giây từ đầu MP3 của Mondai và dựa trên lời đọc số câu, khoảng lặng, tín hiệu mở đầu cùng thứ tự trong tài liệu. Các khoảng chưa xác định đủ hai đầu vẫn ở trạng thái chờ kiểm tra.

Đáp án tổng hợp của 31 kỳ nhập khớp số câu theo từng kỳ và Mondai. Phần nhập đã sửa hai lỗi đọc bảng ANSWER của Mondai 3 kỳ 12/2023, Q2 chọn 3 và Q4 chọn 4. Ở Mondai 5 kỳ 7/2014, đáp án tổng hợp trang 10 ghi Q3.1 là 3. Hai nguồn sát với câu hỏi hơn, tài liệu Mondai 5 Nhóm 03 trang 13 và script bổ sung trang 15–16, khớp audio. Hai người đi thuyền trên hồ (phương án 4) vào ngày thứ hai và đi tàu (phương án 1) vào ngày thứ ba. Hai câu phát từ cùng đoạn nghe có cả hai lượt trả lời.

Ở Mondai 3, các lựa chọn 1–4 bị bỏ sót đã được đối chiếu trên ảnh nguồn gốc. Ở Mondai 4, số lựa chọn được xác nhận bằng chỉ dẫn ghi âm hoặc bằng ba lựa chọn thực tế của bản đã cắt bỏ phần hướng dẫn. Các lựa chọn phát trong audio dùng số trên giao diện như trước. Bộ riêng có script hoặc ảnh nguồn cho cả 689 câu. 113 câu Mondai 5 có phần giải trực tiếp hoặc dùng chung theo nhóm. Tài liệu Mondai 3/4 cung cấp script và đáp án.

**Chế độ 正解のみ tăng từ 1 lên 7 tệp.** Bản 2010-07 có 28 đoạn gốc theo đúng thứ tự. Các kỳ mới gồm 2010-12, 2011-07, 2011-12, 2014-07, 2014-12, 2025-12. FFmpeg ghép từ MP3 nguồn và mã hóa tệp dẫn xuất, các khung âm thanh nén trong tệp Mondai được giữ nguyên. Kiểm tra FFprobe, đối chiếu dạng sóng từng lời dẫn/lời đáp với bản cắt nguồn được lưu giữ và khoảng nghỉ xác nhận tệp phát đúng thứ tự. Các kỳ còn lại (24/31) đang chờ xác minh khoảng lời dẫn và lời đáp đúng đầy đủ. Mốc phát cả câu chưa đủ để tạo chế độ này.

**Tài liệu cần bổ sung.** 24 câu dùng chung đoạn nghe trong 12 nhóm còn cần trang đề hoặc hình có các lựa chọn đã đánh số. Các kỳ gồm 2010-07 (Q3.1 và Q3.2), 2011-12 (Q3.1 và Q3.2), 2012-12 (Q3.1 và Q3.2), 2015-12 (Q3.1 và Q3.2), 2016-12 (Q3.1 và Q3.2), 2018-07 (Q3.1 và Q3.2), 2018-12 (Q3.1 và Q3.2), 2019-12 (Q3.1 và Q3.2), 2021-07 (Q2.1 và Q2.2), 2023-07 (Q2.1 và Q2.2), 2023-12 (Q2.1 và Q2.2), 2024-12 (Q2.1 và Q2.2). Đáp án số đã đối chiếu. Hai tệp M4A bổ sung của kỳ 2016-12 và 2017-07 khớp dạng sóng với các MP3 Mondai 5 đang dùng. Hai mục Q2 đã xác minh được. Nhóm Q3 của kỳ 2016-12 chứa đủ hai câu hỏi và khoảng 5,7 giây chờ sau câu hỏi cuối nên có thể phát lại.

**Accepted Limitation — N1 Mondai 5 kỳ 7/2017, Q3.1 và Q3.2.** MP3 kết thúc gần như ngay sau lời đọc câu hỏi cuối. Lời thoại mô tả bốn nhóm theo màu, còn tài liệu hiện có chưa xác nhận cách đánh số lựa chọn 1–4 trên giấy thi. Người dùng đã chấp nhận giới hạn này. Giữ phát cả Mondai bằng MP3 hiện tại, bỏ phát lại riêng cho hai câu. Bảng kiểm chứng đóng hai mục này và không yêu cầu bổ sung nguồn. Tổng số câu đã xác minh timestamp là 523, còn 164 câu đang chờ kiểm tra.

MP3 kỳ 7/2011 báo thời lượng ước tính 426,61 giây trong FFprobe. Dữ liệu giải mã đủ 442,04 giây. Công cụ ghép hiện xác định thời lượng trên audio PCM đã giải mã, và đã cắt trọn lời đáp cuối của kỳ này. Đã tạo bản phát cho 93 MP3 Mondai 3–5 có sai lệch thời lượng bằng FFmpeg stream copy và dựng lại bảng tìm vị trí trong MP3. SHA-256 của các gói audio nén khớp với các bản cắt trước. Bản cắt trước sửa nằm tại `/workspace/work/choukai-source/audio-before-phase21`. Tệp đối chiếu nằm tại `private/choukai-content/seek-index-phase-2.1.json`.

Các PDF nhóm rời đã được đối chiếu. Hai kho ZIP Mondai 5 và Mondai345 vượt giới hạn tải 32 MiB của môi trường, vì vậy chưa kiểm tra được nội dung trong ZIP. Nếu có trang lựa chọn hoặc ảnh bản đề trong các kho đó, có thể gửi riêng trang cần đối chiếu.

Bảng đối chiếu riêng của từng câu nằm trong `private/choukai-content/verification-phase-2.1.csv`. Cột **Cần bổ sung** chỉ liệt kê phần cần tài liệu từ người dùng. Cột **Cần kiểm tra nội bộ** ghi mốc audio đang chờ đối chiếu. `private/choukai-content/correct-audio-phase-2.1.csv` ghi tình trạng từng kỳ cho chế độ 正解のみ. Audio được lưu ngoài repository tại `/workspace/work/choukai-source/audio`.

## Đánh giá lưu trữ trước khi chọn GitHub Pages Only

Phương án đã chốt dùng kho audio GitHub Pages riêng. Xem [kế hoạch tích hợp audio](./CHOUKAI-AUDIO-PAGES.md) để biết cấu trúc kho và điều kiện công khai. Các phần dưới ghi lại đánh giá ban đầu.

Bản build website nặng 459.202.377 byte (459,20 MB). 160 MP3 N1 hiện có nặng 564.294.527 byte, trong đó Mondai 3–5 chiếm 289.912.031 byte. Các bản 正解のみ thêm 5.934.765 byte. Dữ liệu học và ảnh dùng lúc chạy chiếm 24.870.021 byte. Nếu đưa toàn bộ kho N1 cùng website vào Pages, tổng là 1.054.301.690 byte (1054,30 MB), vượt mức 1 GB theo đơn vị thập phân ghi trong tài liệu Pages. Pages có giới hạn băng thông mềm 100 GB/tháng. Phát hành công khai các tệp ở Pages sẽ làm đường dẫn tệp truy cập trực tiếp được.

Đã kiểm tra một MP3 正解のみ mới trên cổng phát nội bộ. Yêu cầu byte 1000–1999 trả `206`, đủ 1.000 byte, `Content-Range` và dữ liệu khớp MP3 nguồn. Các gói lưu trữ ở dưới chưa được tạo hay thử qua mạng.

**Ứng viên phù hợp cho giai đoạn triển khai** là giữ GitHub Pages làm nguồn giao diện tĩnh và đặt audio, tài liệu ở R2 Standard dạng bucket riêng tư. Một Cloudflare Worker phục vụ giao diện từ Pages và xác thực mỗi lượt truy cập tài liệu theo quyền N1/N3 trước khi đọc bucket. Worker dùng cổng cùng origin cho MP3, JSON và hình nguồn. Cách này dùng được với hai URL cơ sở của KITSUNE và trình phát MP3 hiện tại. Worker cần trả `206 Partial Content`, `Content-Range` và `Accept-Ranges: bytes` khi tua, và `416` với khoảng vượt kích thước tệp. Dùng tiền tố đối tượng riêng theo cấp độ để thêm N3 sau. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [GitHub Pages visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) · [R2 ranged reads](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/#ranged-reads)

R2 Standard miễn phí 10 GB-tháng, 1 triệu thao tác Class A và 10 triệu thao tác Class B mỗi tháng, cùng lưu lượng ra Internet miễn phí. Workers Free giới hạn 100.000 request mỗi ngày. Để giữ chi phí bằng 0, triển khai với mỗi yêu cầu media đọc tối đa một đối tượng, giới hạn tổng dung lượng và thao tác nhập, duy trì bucket riêng tư chỉ qua Worker và dừng phục vụ khi chạm ngưỡng. Gói miễn phí phù hợp bộ N1 hiện tại và có dư địa cho N3. Mức sử dụng và yêu cầu tài khoản phải được kiểm tra trước khi triển khai. [R2 pricing](https://developers.cloudflare.com/r2/pricing/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)

Quyền mở giáo trình của ứng dụng hiện nằm ở trình duyệt. Cổng lưu trữ cần phiên và quyền N1/N3 do máy chủ xác minh, kể cả khi truy cập trực tiếp ảnh hoặc MP3. Với cấu hình hiện tại, dùng một đường dẫn được service worker loại khỏi cache, chẳng hạn `net-kanji/choukai/` cho tài liệu và `choukai/audio/` cho MP3. Áp dụng kiểm soát truy cập cả cho JSON và ảnh. Nếu cổng Worker dùng hostname mới, IndexedDB của website cũ thuộc origin cũ, vì vậy phải xử lý việc giữ origin hoặc chuyển dữ liệu trước khi dùng cho người học. Kiểm tra tua và chuyển quyền trên Chrome/Edge desktop, Chrome Android và Safari iOS trước khi cho người học sử dụng.

**Phương án thử nghiệm nhóm nhỏ** là Supabase Storage Free với bucket riêng và quyền truy cập bằng token hoặc URL ký. Gói miễn phí có 1 GB lưu trữ, 5 GB egress không cache, 5 GB egress có cache, tối đa 50 MB mỗi tệp. Kho hiện tại có thể vừa, nhưng lượt phát và tua sẽ nhanh chóng tiêu hạn mức của nhóm dùng thường xuyên. Cần một cổng cùng origin hoặc tích hợp phiên để cấp URL ký cho trình phát hiện tại. Kiểm tra Range trên chính endpoint sẽ dùng trước khi chọn. [Supabase pricing](https://supabase.com/pricing) · [Bucket access](https://supabase.com/docs/guides/storage/buckets/fundamentals) · [File limits](https://supabase.com/docs/guides/storage/uploads/file-limits)

**Quyền sử dụng.** Các file người dùng cung cấp chưa kèm giấy phép phát lại hoặc phân phối. Trang JLPT chính thức đang hiển thị thông báo bảo trì khi kiểm tra nên chưa đối chiếu được điều khoản tại đó. Cần xác minh bằng văn bản quyền lưu trữ, phân phối và tạo bản 正解のみ đối với bản ghi, câu hỏi, ảnh, script và tài liệu biên soạn. Giữ dữ liệu tại chỗ đến khi có căn cứ sử dụng và quyết định triển khai. [JLPT](https://www.jlpt.jp/e/reference/copyright.html)

Bản này giữ nguyên giao diện, logic học, Dictionary, Flashcard và Progress. M01/M02 và nội dung đề 7/2026 nằm ngoài 689 câu đang hoàn thiện. Chưa thực hiện upload, cấu hình lưu trữ, merge hay publish.
