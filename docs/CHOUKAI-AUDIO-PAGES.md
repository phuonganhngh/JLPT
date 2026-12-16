# Audio N1 trên GitHub Pages

Repository `phuonganhngh/kitsune-audio-n1` dùng nhánh `main`, thư mục gốc `/` làm nguồn Pages. Sau khi chủ repository xác nhận quyền phân phối và đồng ý công khai, đẩy commit audio lên `main` rồi chọn **Settings → Pages → Build and deployment → Deploy from a branch → main → / (root)**. Tệp `.nojekyll` phục vụ trực tiếp gói tĩnh. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Đường dẫn chuẩn có dạng `YYYY/MM/N1_YYYY-MM_M0n.mp3` và giữ hậu tố `_correct` cho bản 正解のみ đã xác minh. [Repository audio](https://github.com/phuonganhngh/kitsune-audio-n1)

`manifest.json` liệt kê tên, đường dẫn tương đối, loại bản ghi âm, kích thước byte và SHA-256. KITSUNE dùng danh mục đã có trong `public/choukai` và quy tắc tên để tạo URL. N1 mặc định dùng `https://phuonganhngh.github.io/kitsune-audio-n1/`; có thể đặt `VITE_CHOUKAI_N1_PAGES_BASE` cho bản thử nghiệm có thư mục năm/tháng. `VITE_CHOUKAI_AUDIO_BASE` vẫn ưu tiên cho cách phục vụ phẳng của môi trường phát triển cũ. Quy tắc chọn đoạn theo timestamp nằm trong KITSUNE.

Gói gồm 160 MP3 Mondai, 7 MP3 正解のみ và ba tệp tĩnh. Tổng dung lượng là 570.267.480 byte. Tệp lớn nhất là 6.414.887 byte. Các con số này nằm dưới mức 1 GB cho site Pages và mức 100 MiB cho một tệp Git. Pages có giới hạn băng thông mềm 100 GB/tháng. [Giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Giới hạn tệp GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)

URL MP3 trên Pages công khai có thể truy cập trực tiếp. Quyền mở bài trong giao diện KITSUNE không kiểm soát URL đó. Cần xác nhận quyền công khai đối với bản ghi gốc và bản 正解のみ trước khi đẩy commit.

Sau khi Pages phục vụ manifest, dùng `Range: bytes=1000-1999` trên MP3 dạng thường và 正解のみ. So sánh `206 Partial Content`, `Content-Range` và byte trả về với tệp trong kho. Phát thử từ KITSUNE trên desktop và mobile, gồm tua trong một đoạn đã xác minh, phát lại đoạn dùng chung và đổi sang 正解のみ. Kiểm tra URL Pages thực tế trước khi phát hành website KITSUNE.

Gói cục bộ đã qua kiểm tra SHA-256 và HTTP Range trên đủ 167 MP3. Kiểm tra Chromium trên desktop và mobile mô phỏng xác nhận phát từ kho riêng, tua theo timestamp và phát 正解のみ. Với N1 Mondai 5 kỳ 7/2017, Q2 phát lại theo mốc đã xác minh. Q3.1 và Q3.2 phát cả Mondai theo giới hạn đã được chấp nhận.
