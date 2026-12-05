# Kitsune — Japanese Learning Adventure

きつねと日本語

Ứng dụng học tiếng Nhật JLPT chạy trong trình duyệt. Bản hiện tại có bốn bài N1 về Kinh doanh, Marketing, Nhân sự và Du lịch, thư viện có tìm kiếm, Grammar Drill, tự đánh giá câu viết, lịch FSRS cho Nhận biết và Sản sinh, phân tích bài đọc và sao lưu IndexedDB. Chọn **N2 → 読解** để mở 31 đề đọc hiểu Dokkai. N3 có bộ lọc riêng.

Nhà Kitsune dùng tiến độ học để mở các giai đoạn lớn lên, vật phẩm và phòng mới. Thưởng được ghi riêng trong IndexedDB và xuất cùng bản sao lưu. Hồ sơ học và bản sao lưu cũ vẫn dùng được. Mỗi thẻ hợp lệ chỉ tính XP một lần mỗi ngày theo giờ Nhật, bất kể xếp hạng. Các mốc lớn lên còn cần nhiều ngày ôn và mục đạt ghi nhớ ổn định. Chế độ Tập trung ẩn minh họa trong lúc học.

Nhãn giao diện mới dùng thuật ngữ tiếng Nhật trong `src/ui-ja.js`. Phần hướng dẫn, giải thích và phản hồi giữ tiếng Việt. Nội dung học lấy từ giáo trình và các bài hiện có.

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

Chạy `npm run export:portable` để tạo `private/Kotoba-N1.html` với giáo trình và tài sản web trong một tệp. Bạn có thể mở tệp bằng trình duyệt hoặc đặt trên máy chủ HTTP riêng. Tiến độ theo bộ nhớ của địa chỉ đang mở. Dùng bản sao lưu khi chuyển sang địa chỉ hoặc trình duyệt khác.

## Triển khai GitHub Pages

Quy trình [GitHub Actions](.github/workflows/pages.yml) kiểm thử, build và đăng `dist` khi `main` được cập nhật. Kiểm tra **Settings → Pages → Source** của repo dùng **GitHub Actions**. Bản trên Pages tải `public/n1-locked.json` và giải mã N1 trên trình duyệt khi người học nhập mã truy cập. Mã truy cập được cấp riêng. Trình duyệt lưu giáo trình và tiến độ sau khi mở khóa.

Liên kết riêng có thể mở giáo trình trực tiếp bằng mã trong phần sau dấu `#` của URL. Trình duyệt xóa phần này khỏi thanh địa chỉ trước khi tải giáo trình. Hãy giữ liên kết riêng như giữ mã truy cập.

Để tạo gói mã hóa, chạy `node scripts/encrypt-course.mjs`. Script ghi khóa vào `private/n1-access-key.txt` và dữ liệu mã hóa vào `private/n1-locked.json`. Chỉ chép dữ liệu mã hóa sang `public/`. Giữ `private/`, bảng tính, PDF nguồn và bản sao lưu cá nhân ngoài repo và artifact công khai.

Chạy `node scripts/set-course-password.mjs` với mật mã trên đầu vào chuẩn để bổ sung cách mở bằng mật mã. GitHub Pages phục vụ gói mã hóa tĩnh, nên người có gói có thể thử đoán mật mã ngay trên máy họ.

## Phạm vi hiện tại

- Bốn bài hướng dẫn N1 dùng từ vựng Tettei và ngữ pháp tab NEW, có hành trình từ vựng, bài luyện riêng và tiến độ từng bài. Chú giải EN và ví dụ ngữ cảnh được bổ sung ở các mục thuộc bài học.
- Bài đọc tách từ bằng Intl.Segmenter, tra cụm từ và nhận diện một số dạng する cùng mẫu ngữ pháp đã đối chiếu. Các biến thể ngoài tập hỗ trợ vẫn có thể bị bỏ sót.
- TXT, PDF có lớp chữ và DOCX được xử lý cục bộ. PDF ảnh cần trích chữ trước. IndexedDB phụ thuộc vào trình duyệt và địa chỉ web. Chuyển thiết bị bằng bản sao lưu JSON.
- Bộ đề N2 gồm 641 câu, từ vựng, Bí kíp, ghi chú tô màu và liên kết tải PDF/ZIP. Nét bút và thẻ từ của Dokkai dùng cùng khóa lưu cục bộ trên cùng tên miền. Các thẻ này ôn trong **N2 → 読解 → Flashcard**.

Để cập nhật bộ đề, dùng Python với `lxml` và một bản checkout sạch của Dokkai. Lệnh dưới đây xuất dữ liệu theo từng bài vào `public/dokkai` và ghi commit nguồn trong `index.json`.

```sh
python scripts/import-dokkai.py ../Dokkai
```


## Nét Kanji trong Kitsune

Tab **Nét Kanji** nằm ngang hàng N1, N2, N3, mở toàn bộ ứng dụng ngay trong cùng web và không phụ thuộc tên miền ChatGPT Sites. Có sẵn 943 trang PDF (12 tệp phục vụ, gồm các phần bổ sung của Tập 1), 443 nhóm và các vùng bài học đã đối chiếu. Tài nguyên nằm trong `public/net-kanji/`; mọi đường dẫn tương đối để chạy dưới `/JLPT/`.

GitHub Pages công khai chỉ phục vụ bản mã AES-256-GCM của chỉ mục và các phần PDF. Khóa không có trong repo, artifact hay mã JavaScript. Liên kết thư viện riêng có dạng `#kanji=<mã>`; trình duyệt giữ mã ở bộ nhớ cục bộ rồi xóa khỏi thanh địa chỉ trước khi mở tab. Cần giữ liên kết riêng khi chuyển thiết bị, tương tự liên kết giáo trình N1. Không đưa liên kết chứa mã vào issue, commit, README, workflow log hoặc trang công khai. `scripts/prepare-net-kanji.mjs <checkout-nguồn>/dist` dành cho bảo trì từ nguồn riêng tư và sinh khóa mới; chỉ chạy trong phiên riêng tư khi cần đóng gói lại toàn bộ, không chạy trong CI.

PDF tự giải mã và tải xuống khi xem, được kiểm tra SHA-256 trước khi giữ trên thiết bị. Nút Giữ cả bộ sách trên iPad lưu toàn bộ để dùng ngoại tuyến. Bộ ứng dụng Kitsune và khung Nét Kanji có service worker riêng, với phạm vi tách biệt để không bắt nhầm các đường dẫn N1/N2/N3. Khi có mạng, ưu tiên bản mới; khi mất mạng, dùng bản đã lưu.

Đánh dấu riêng đã lưu trong trình duyệt ở tên miền Nét Kanji cũ không thể đọc tự động từ GitHub Pages. Dùng Sao lưu toàn bộ thư viện ở web cũ, sau đó vào Thư viện sách → Khôi phục bản sao lưu trong tab mới. Định dạng ZIP và ID trích dẫn được giữ nguyên; thao tác khôi phục không làm thay đổi tiến độ học N1/N2/N3. Bản sao lưu Nét Kanji nằm trong chính tab này, riêng với bản sao lưu tiến độ học của Kitsune.

### Âm Hán–Việt trong chi tiết từ vựng

Kitsune ưu tiên âm có sẵn trong giáo trình nếu khớp từng chữ. Những thẻ còn thiếu tra bảng âm theo chữ của Thiều Chửu, bản số hoá của catusf/tudien (CC0-1.0). Các dạng giản hoá Nhật Bản được đối chiếu với bảng biến thể của @lazy-cjk/jp-table-convert 2.0.2, do bluelovers phát hành theo giấy phép ISC, và một số biến thể được kiểm tra bổ sung. [Hán Việt tự điển](https://github.com/catusf/tudien/tree/a7dd918ecc67de8c2d15034f885d919b9295eba4) · [Bảng biến thể](https://www.npmjs.com/package/@lazy-cjk/jp-table-convert/v/2.0.2)
