# Khung chuyển động Kitsune

[Kiểm kê chuyển động và đặc tả bộ thay thế](ASSET-SPEC.md).

Mỗi giai đoạn có một atlas WebP nền trong suốt, 4 cột × 10 hàng, mỗi ô 256 × 256 px. Hình tạo dựa trên các ảnh gốc `../fox-baby.webp`, `../fox-little.webp`, `../fox-growing.webp`, `../fox-magical.webp` và `../fox-legendary.webp`. Các ảnh gốc, phòng, thức ăn, đồ chơi và hiệu ứng vẫn là tài nguyên riêng.

| Tệp | Dáng tham chiếu |
| --- | --- |
| `baby-atlas.webp` | Cáo nhỏ, đuôi xù bên phải |
| `little-atlas.webp` | Cáo non, tai cao, đuôi bên trái |
| `growing-atlas.webp` | Cáo trưởng thành, chân dài hơn và một đuôi lớn |
| `magical-atlas.webp` | Cáo phép, hai đuôi, áo choàng và trang sức |
| `legendary-atlas.webp` | Cáo chín đuôi, hoa văn vàng và bờm kem |

`src/pet-frames.js` ánh xạ từng hành động sang thứ tự ô và thời lượng. Các hàng đầu chứa dáng đứng hoặc ngồi và các biến thể mắt, tai và đuôi. Những hàng tiếp theo chứa dáng di chuyển và chuyển tiếp. Các hàng cuối chứa động tác sinh hoạt. Ảnh chỉ tải khi trình phát cần atlas của giai đoạn đang hiện.

Khi tạo thêm khung, giữ góc máy, tỷ lệ đầu, chiều cao so với mặt sàn và các đặc điểm riêng của giai đoạn. Dùng nền alpha thật, tránh chữ và bóng đổ trong ảnh. Nếu sửa thứ tự ô, cập nhật trình tự khung tương ứng.

## Kiểm tra trên thiết bị

- Laptop. Di chuột qua hai bên cáo và vuốt đầu. Dùng bàn phím mở **きつねとふれあう**, rồi thử quay, đi, chạy và nhảy.
- iPad và iPhone. Chạm đầu, tai và bụng. Thử đồ chơi và đồ ăn bằng nút cạnh cáo. Đổi hướng màn hình và kiểm tra cuộn trang vẫn hoạt động.
- Để yên khoảng một phút, rồi chạm để đánh thức. Bật **動きを減らす** trong **きつねの家へ**. Các nút và phản hồi chữ vẫn dùng được.
- Hoàn thành một mục học và kiểm tra phản ứng của cáo. Không cần khôi phục hay chuyển dữ liệu học để làm phép thử.

## Căn chỉnh và yêu cầu khung thay thế

Trình phát dùng khung vuông 256 px và neo sàn tại hàng 236. Khung đứng/ngồi đặt chân chạm đúng đường này. Chỉ khung đang bật lên mới có khoảng cách chân–sàn. Ảnh trung tính gốc mở và kết thúc động tác. Đồ ăn và đồ chơi dùng lớp riêng ở mặt sàn. Tư thế ăn phải hạ mõm về phía đĩa, với mắt ở phía trên mép đĩa.

Atlas hiện tại được tạo từ các tư thế rời. Căn chỉnh và nối ngắn giúp tránh đổi vị trí và độ trong suốt đột ngột, nhưng nguồn hình vẫn thiếu khung trung gian cho những chuyển động thay đổi dáng toàn thân. Nếu thay tài nguyên, dùng cùng một mô hình có khớp hoặc cùng một bộ bản vẽ đăng ký theo mắt, mõm và chân cho mỗi giai đoạn. Giữ nguyên ánh sáng, phối màu, hướng máy, tỷ lệ gương mặt, kích thước tai và số đuôi. Xuất WebP RGBA với nền trong suốt, lề an toàn tối thiểu 6 px, không ghép đĩa hay bóng vào nhân vật.

| Động tác | Khung cần thay hoặc bổ sung trong một lần |
| --- | --- |
| Chớp mắt, liếc, vẫy tai, vẫy đuôi, nghiêng đầu, vuốt ve | 6–12 khung mỗi động tác. Khóa thân và các chân trước khi chuyển động chỉ nằm ở đầu hoặc đuôi. Chớp mắt có khung mở, nửa nhắm, nhắm và nửa mở. |
| Đi, chạy, quay | 16–24 khung mỗi chu kỳ. Theo dõi chân chạm đất, chân vung và chuyển hướng rõ. Bước đầu và bước cuối nối về dáng trung tính cùng góc máy. |
| Nhảy, lăn, vươn vai | 16–24 khung mỗi động tác. Có nhún, chuyển tiếp, điểm cao nhất và tiếp đất. Lăn cần đủ góc trung gian, giữ tai và đuôi ngoài biên cắt. |
| Nằm, ngủ, thức | 12–18 khung để chuyển từ ngồi sang thu chân, cuộn đuôi hoặc chống chân và ngẩng đầu. Giữ vị trí thân trong chu kỳ thở lúc ngủ. |
| Ăn, chơi | 12–18 khung cho cúi đầu, ngửi, nhai và ngẩng lại hoặc nhìn, vươn chân, chạm và thu chân. Ghi tọa độ mõm hoặc chân chạm tương ứng, xuất đạo cụ riêng. |
| Ăn mừng, lên cấp | 12–18 khung. Có chuẩn bị, biểu cảm, tiếp đất và trở về dáng trung tính với đúng mốc chân. |

Ưu tiên bộ khung đi/chạy/quay, lăn, ăn và ngủ/thức vì đây là các hành động thay đổi dáng nhiều nhất.
