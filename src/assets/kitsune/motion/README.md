# Bộ khung hoạt ảnh Kitsune

## Hình tham chiếu

Dùng `../fox-baby.webp`, `../fox-little.webp`, `../fox-growing.webp`, `../fox-magical.webp` và `../fox-legendary.webp` làm mẫu riêng cho từng giai đoạn. Giữ hình dáng mắt, má hồng, mõm màu kem, tỷ lệ đầu, màu và số lượng đuôi của mẫu tương ứng. Các ảnh tư thế `fox-*-sleeping.webp`, `fox-*-playing.webp`, `fox-*-eating.webp` và `fox-*-celebrating.webp` cung cấp tham chiếu cho tư thế đích. Căn phòng, đồ chơi, thức ăn, sách, trang phục và hiệu ứng nằm ở lớp riêng.

## Định dạng

- Khung vuông 320 × 320 px, WebP RGBA có alpha thật. Nền hoàn toàn trong suốt, cạnh lông sạch và không có viền màu nền.
- Xếp khung từ trái sang phải thành một hàng. Ví dụ, `baby-blink.webp` rộng 1600 × 320 px với 5 khung. Không thêm lề giữa các khung.
- Căn bàn chân ở cùng đường sàn. Giữ cùng góc máy, ánh sáng và kích thước nhân vật. Chớp mắt, vẫy đuôi và giật tai cần giữ thân và các vùng khác đứng yên.
- Bắt đầu và kết thúc bằng dáng gốc hoặc dáng đích tương ứng của chuyển động. Giữ đồ chơi, thức ăn, sách và các hạt trang trí ngoài bộ khung để lớp tương tác đặt đúng vị trí.
- Lưu trong `src/assets/kitsune/motion/` dưới dạng `<stage>-<motion>.webp`. Các tên giai đoạn là `baby`, `little`, `growing`, `magical`, `legendary`. Trình phát tải bộ khung khi chuyển động được chọn.

## Danh sách cần sản xuất

| Hậu tố tên tệp | Chuyển động | Số khung | Thời lượng |
| --- | --- | ---: | ---: |
| `blink` | Chớp mắt, mở → nhắm → mở | 5 | 430 ms |
| `ear-twitch` | Giật tai nhẹ và về vị trí cũ | 7 | 700 ms |
| `tail-wag` | Vẫy đuôi và về vị trí cũ | 9 | 1.120 ms |
| `look` | Nhìn sang bên rồi nhìn lại | 9 | 1.200 ms |
| `head-tilt` | Nghiêng đầu và trở về | 9 | 1.200 ms |
| `lie-down` | Ngồi → cuộn người nằm | 12 | 1.450 ms |
| `wake` | Mở mắt → ngồi | 12 | 1.150 ms |
| `stretch` | Duỗi chân trước rồi ngồi lại | 14 | 1.550 ms |
| `turn` | Quay đầu và thân rồi trở về góc ban đầu | 12 | 1.200 ms |
| `roll-over` | Nằm ngửa, vui vẻ rồi trở về | 15 | 1.450 ms |
| `walk` | Chu kỳ bước đi | 12 | 1.050 ms |
| `run` | Chu kỳ chạy nhẹ | 12 | 850 ms |
| `jump` | Chùng chân, nhảy lên, chạm đất | 12 | 1.150 ms |
| `play` | Chồm chân trước về phía đồ chơi | 15 | 1.900 ms |
| `eat` | Cúi đầu, nhai nhẹ rồi ngẩng lên | 12 | 1.600 ms |
| `study` | Nhìn xuống sách và ngẩng lên | 9 | 1.600 ms |
| `celebrate` | Hớn hở, nhấc hai chân trước | 14 | 1.750 ms |
| `level-up` | Tư thế mừng lên cấp | 16 | 1.950 ms |
| `curious` | Ngửi hoặc nghiêng đầu về phía quà | 9 | 1.100 ms |

Bản hiện tại phát ảnh tư thế gốc khi thiếu bộ khung. Chớp mắt, vẫy đuôi, nghiêng đầu, lăn, đi, chạy, nhảy và các cử động cơ thể theo khung hình vẫn cần sản xuất. Các nút di chuyển chỉ xuất hiện khi có bộ khung đúng giai đoạn.
