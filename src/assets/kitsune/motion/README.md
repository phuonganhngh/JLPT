# Khung chuyển động Kitsune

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
