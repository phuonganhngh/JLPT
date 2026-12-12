# Đặc tả bộ chuyển động Kitsune

## Đánh giá bản đang dùng

| Phương pháp | Vai trò hiện tại |
| --- | --- |
| CSS transform | Dịch toàn bộ lớp nhân vật khi đi hoặc chạy, co giãn nhẹ toàn thân khi thở, căn ảnh tư thế theo khung. |
| Đổi ảnh tĩnh | Ảnh gốc hiển thị lúc đứng yên và làm ảnh dự phòng. Các tư thế tĩnh được chuyển bằng opacity sau khi tải xong. |
| Sprite animation | Canvas lấy các ô WebP từ atlas 4 × 10, hiển thị lại cùng ô ở nhiều thời điểm và trộn ngắn giữa hai tư thế. |
| Layer-based animation | Phòng, thân cáo, trang phục, đạo cụ và hiệu ứng nằm ở các lớp riêng. Đĩa thức ăn được đặt bằng phần trăm CSS theo giai đoạn. |
| Skeletal animation | Trình phát hiện tại không có khớp, dữ liệu vị trí miệng hay dữ liệu chân chạm sàn. |

Căn biên trong suốt giữ hình trong khung nhưng không theo dõi được mắt, mõm hay từng chân. Khi các hình có dáng hoặc tỷ lệ khác nhau được trộn, viền và các bộ phận đổi vị trí. Đi và chạy còn có dịch chuyển lớp bằng CSS độc lập với nhịp đặt chân, nên chân có thể trượt dù đường sàn chung đúng. Bổ sung vị trí cho đĩa không giải quyết việc thiếu hình cúi, cắn và nhai.

Kiểm kê theo số **ô nguồn khác nhau**, không đếm lại ô được phát nhiều lần:

| Nhóm | Bộ hiện có và phần thiếu |
| --- | --- |
| Đứng yên, thở, chớp mắt, liếc, tai, đuôi, nghiêng đầu | Chớp mắt, tai và đuôi có 3 ô mỗi đoạn. Liếc một phía có 2 ô. Thở là co giãn toàn thân. Cần mô tả cử động riêng ở ngực, mí, tai và đuôi trong khi thân và chân giữ đăng ký ổn định. |
| Đi, chạy, quay, nhảy, lăn, vươn | Đi có 4 ô, chạy, quay, lăn và vươn có 3 ô mỗi đoạn, nhảy có 4 ô. Thiếu vòng bước hoàn chỉnh, pha đổi chân, chuyển trọng tâm, xoay thân trung gian và ổn định sau khi tiếp đất. |
| Nằm, ngủ, thức | Nằm có 4 ô. Thức có 5 ô ở baby và 3 ở bốn giai đoạn còn lại. Thiếu các đoạn liên tục lúc thu chân, chống người rồi về đúng dáng gốc, cùng vòng thở khi ngủ. |
| Ăn, chơi, tương tác vật phẩm | Ăn có 9 lượt hiển thị nhưng chỉ 3 ô ở baby và 5 ở mỗi giai đoạn còn lại. Baby lặp hai hình cúi. Bốn giai đoạn kia chuyển từ một hình cúi sang đầu ngẩng. Chơi có 3 ô. Thiếu cúi liên tục, môi chạm thức ăn, nhai, nuốt, chân chạm đồ chơi và phản hồi riêng của vật phẩm. |
| Học, chào, vuốt ve, thưởng, ăn mừng, lên cấp | Đoạn học và tò mò có 3 ô. Chào và vuốt ve dùng đoạn vẫy đuôi. Ăn mừng có 2–4 ô, lên cấp có 5–6 ô. Cần tư thế riêng, nhịp chuyển trọng tâm và trở về dáng gốc. |

## Yêu cầu sản xuất cho năm giai đoạn

Dựng từng giai đoạn từ đúng ảnh chuẩn `../fox-baby.webp`, `../fox-little.webp`, `../fox-growing.webp`, `../fox-magical.webp` và `../fox-legendary.webp`. Ưu tiên làm bộ khung bằng cùng một mô hình có khớp hoặc bằng một bộ vẽ được đăng ký trên cùng hình mẫu. Có thể xuất sprite 2D từ mô hình có khớp, nên website không cần tải trình dựng 3D. Giữ đúng hình mặt, màu lông, má hồng, kiểu mắt, tỷ lệ, số đuôi, trang phục, ống kính và ánh sáng của từng giai đoạn. Giữ cùng dáng trung tính và tỉ lệ trong mọi đoạn. Nếu đi ngược hướng hoặc có hoa văn bất đối xứng, xuất bản đúng hướng riêng.

| Đoạn cần giao cho từng giai đoạn | Số khung ở 24 hình/giây và điều cần thể hiện |
| --- | --- |
| Trung tính, thở và ngủ yên | 1 khung trung tính chuẩn. 72–96 khung mỗi vòng thở. Chỉ ngực, sườn và lông thay đổi nhẹ. Dáng ngủ có vòng riêng. |
| Chớp mắt, liếc, tai, đuôi, nghiêng đầu, đáp lại vuốt ve | 8–12 khung cho chớp mắt, 12–24 cho từng liếc, tai, nghiêng đầu và vuốt ve, 24–36 cho đuôi, gồm quay về trung tính. |
| Đi, chạy, quay | 20–24 khung cho một chu kỳ đi hoặc chạy và 12–18 khung cho từng đoạn vào, dừng, quay. Ghi quãng đường và lúc chân chạm đất. Dịch chuyển trong cảnh bám quãng đường đã tạo cùng khung. |
| Nhảy, lăn, vươn vai | 24–36 khung mỗi động tác. Có chuẩn bị, chuyển trọng tâm, pha trên không nếu có, chạm đất và ổn định. |
| Nằm và thức dậy | 24–36 khung mỗi chiều. Có thu chân, cuộn hoặc đỡ thân bằng chân trước, ngẩng đầu. |
| Ăn, chơi | Ăn tối thiểu 68 khung theo bảng dưới. Chơi 36–48 khung với ngắm, vươn, chạm đồ chơi, theo dõi phản ứng rồi thu chân. Có neo chân hoặc mõm và điểm tiếp xúc trên đạo cụ. |
| Học, chào, tò mò khi nhận thưởng, vui mừng và lên cấp | 20–36 khung cho từng hành động. Giữ vị trí sách, quà và chân. Nếu đạo cụ có phản ứng, xuất thành lớp riêng với mốc tiếp xúc. |

**Tệp bàn giao.** Bản gốc PNG RGBA từng khung trên canvas 512 × 512 px. Bản web WebP RGBA chia trang tối đa 4 cột × 4 hàng, mỗi ô 320 × 320 px, atlas tối đa 1280 × 1280 px. File theo dạng `<stage>-<clip>-<page>.webp`. Canvas cố định, khoảng trống tối thiểu 6 px cho chân, tai và đuôi. Chừa phần trong suốt để không cắt hình khi nhảy hoặc quay, không cắt sát từng hình. Giao riêng đĩa, thức ăn trước và sau miếng cắn, bóng, đồ chơi và các phần cần che khuất. Chỉ tải trang khung theo giai đoạn và hành động cần dùng, tải trước vùng miệng và đĩa cho đoạn ăn. Mỗi thư mục hành động có JSON ghi atlas, ô, thứ tự, nhịp, neo và sự kiện.

**Tọa độ.** Với ô web 320 px, `ground` cố định tại `[160, 295]` trong đoạn ăn. Gốc là góc trên trái. `mouth` ghi chính giữa môi trên từng hình. `plantedPaws` liệt kê tọa độ của chân đang tì sàn. Khi họa sĩ thay đổi bố cục, phải sửa trên tài nguyên rồi xuất lại cùng neo. Trình phát áp dụng chung phép chiếu từ khung sang cảnh cho nhân vật và đạo cụ, cả khi thu phóng hay lật hướng. Khoảng tiến trong cảnh của bước đi, chuyển hướng và pha rời đất lấy theo chuyển động đã tạo. Vòng thở dùng khung riêng để không co giãn toàn nhân vật.

## Chuỗi ăn và mốc kiểm tra

| Mã trong JSON | Số khung tối thiểu | Diễn biến |
| --- | ---: | --- |
| `idleIn` | 4 | Dáng trung tính. Đĩa đã ở trên sàn ngay phía trước hướng miệng. |
| `notice` | 8 | Mắt nhìn thức ăn, tai hoặc mõm phản ứng nhẹ. Chân tì sàn. |
| `lowerHead` | 12 | Cổ và vai cúi liên tục, đưa miệng về miếng ăn. |
| `eat` | 8 | Môi chạm miếng ăn. Hai khung liền kề có `foodContact: true`. Đổi hình miếng ăn tại lần chạm. |
| `chew` | 16 | Hàm và má nhai. Đĩa ở nguyên vị trí. |
| `swallow` | 6 | Ngừng nhai rồi nuốt, đưa đầu ra khỏi đĩa. |
| `happy` | 10 | Biểu cảm vui và ngẩng đầu, giữ chân đúng chỗ. |
| `idleOut` | 4 | Trở lại chính xác ô trung tính của khung đầu tiên. |

`plateGround` là điểm đặt đĩa trên mặt sàn, `bitePoint` là vị trí miếng ăn cao hơn một chút trên cùng hướng miệng. Cả hai cố định với mặt sàn suốt đoạn. Trong khung cắn, sai số từ môi tới miếng ăn tối đa 3 px. Khung trung gian giữ chân trụ ổn định. Hình đĩa không nằm trên mắt, tai hay mặt. Nếu cần che khuất tại điểm tiếp xúc, dùng lớp che miệng có cùng neo trong tài nguyên.

Định dạng tối thiểu của manifest có thể kiểm tự động.

```json
{
  "format": "kitsune-feeding-v1",
  "stage": "baby",
  "fps": 24,
  "plateGround": [152, 295],
  "bitePoint": [152, 280],
  "frames": [
    {
      "sprite": "baby-eat-01.webp#0",
      "phase": "idleIn",
      "ground": [160, 295],
      "mouth": [152, 228],
      "plantedPaws": { "frontLeft": [145, 295], "frontRight": [170, 295] },
      "foodContact": false
    }
  ]
}
```

Ví dụ trên minh hoạ một khung. Tệp thực cần đủ các pha và tham chiếu đến ô có thật. Công cụ từ thư mục dự án kiểm neo, trình tự, số khung, ô lặp và chân trượt theo metadata. Nó không đánh giá nét vẽ hoặc tự xác minh tọa độ được đánh dấu trên ảnh.

```
node scripts/check-kitsune-feeding.mjs path/to/eat.json
```

**Điều kiện đưa lên web.** Duyệt ảnh khung đầu và cuối cạnh hình gốc. Duyệt ở tốc độ chậm và tốc độ thường để thấy cử động liên tục, chân đặt đúng lúc, miệng chạm thức ăn, đĩa đứng yên và lớp che đúng. Thử bản xem trước bằng chuột trên Laptop, Safari trên iPad và iPhone, giảm chuyển động, đổi hướng màn hình và chuyển tab giữa chừng. Kiểm tra phản ứng gắn với học và ôn tập trước khi đưa lên web chính.
