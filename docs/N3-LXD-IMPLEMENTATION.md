# Kitsune N3 · triển khai LXD

Đặc tả và ảnh do người dùng cung cấp. Nội dung truyện là phần bổ sung của Adventure. Catalog và PDF N3 tiếp tục dùng gói mã hóa hiện có.

## Đường dẫn kiểm thử

- `#adventure` mở hành trình. `#adventure/world/horror` → `#adventure/series/school` → `#adventure/episode/school-1`.
- `#adventure/activities` mở thử thách. Kết quả mở Review N3 qua `#review/n3/summary/<id>`.
- `#library` vẫn dùng form N3 学習教材 để mở hoặc cập nhật catalog.

## Ảnh và nguồn

Ảnh gốc nằm trong các tệp đính kèm. Manifest `src/n3-art.json` trỏ vào bản WebP theo chiều rộng dưới `public/n3/assets/`. Ảnh `学園怪異ミステリー七景-2.png` là bản tổng hợp nhiều cảnh và không dùng làm ảnh tập.

| Khoá | Batch | Tệp gốc |
| --- | --- | --- |
| `world-horror` | 1 | 月明かりとピアノの廊下-1.png |
| `world-adventure` | 1 | ジャングル遺跡を探す冒険者たち-2.png |
| `world-science` | 1 | 火星基地と宇宙の探検者-3.png |
| `world-culture` | 1 | 森の稲荷神社と白狐の光景-4.png |
| `world-fantasy` | 1 | 光の門と幻想世界への旅-5.png |
| `series-school-mysteries` | 2 | 月明かりの怪異回廊-2.png |
| `series-midnight-call` | 2 | 雨夜に鳴る黒電話-3.png |
| `series-lost-city` | 2 | Jungle Ruins and Golden Temple-5.png |
| `series-desert-island` | 2 | Hoàng hôn sinh tồn bên bờ biển-7.png |
| `series-mars` | 2 | 火星基地の宇宙飛行士少年-10.png |
| `series-missing-moon` | 2 | 屋上天文台で見上げる星空-12.png |
| `series-yokai` | 2 | Đền cáo dưới trăng huyền bí-1.png |
| `series-world-customs` | 2 | 黄昏世界旅の祭典-2.png |
| `series-time-travel` | 2 | 時を旅する少年と幻想の時計世界-3.png |
| `series-future-world` | 2 | 未来都市と桜を望む青年-4.png |
| `ep-school-01` | 3 | 月夜の音楽室探索-1.png |
| `ep-school-02` | 3 | 月明かりの学園廊下と動く肖像画-3.png |
| `ep-school-03` | 3 | 月夜の校舎に響く黒電話-4.png |
| `ep-school-04` | 3 | 月夜の消える階段-5.png |
| `ep-school-05` | 3 | 月夜の廊下と異世界の鏡-6.png |
| `ep-school-06` | 3 | 秘密の教室への扉-7.png |
| `ep-school-07` | 3 | 謎解きの光、秘密の教室.png |
| `ep-midnight-call` | 4 | 真夜中の学校と赤い電話-1.png |
| `ep-lost-city` | 4 | 砂塵の彼方、失われた都へ-2.png |
| `ep-desert-island` | 4 | 嵐の無人島、脱出作戦会議-3.png |
| `ep-mars` | 4 | 火星基地の夕暮れと若き宇宙飛行士たち-4.png |
| `ep-missing-moon` | 4 | 月の消えた観測所-5.png |
| `01-science-lab` | 5 | 01-science-lab.png |
| `02-cipher-box` | 5 | 02-cipher-box.png |
| `03-investigation-board` | 5 | 03-investigation-board.png |
| `04-adventure-map` | 5 | 04-adventure-map.png |
| `05-detective-clues` | 5 | 05-detective-clues.png |
| `06-ancient-ruins` | 5 | 06-ancient-ruins.png |
| `07-mars` | 5 | 07-mars.png |
| `08-magic-crystal` | 5 | 08-magic-crystal.png |
| `09-time-portal` | 5 | 09-time-portal.png |
| `10-kitsune-mask` | 5 | 10-kitsune-mask.png |
| `11-field-journal` | 5 | 11-field-journal.png |
| `12-decoder-wheel` | 5 | 12-decoder-wheel.png |

### Cổng phát hành ảnh

Cần đủ 43 ảnh độc lập. Bốn cảnh sau đã được nhận dạng từ ảnh hiển thị trong hội thoại và đang chờ tệp gốc trong workspace.

- `ep-future-world` — 未来の生活 — robot phục vụ bữa tối.
- `ep-world-customs` — あいさつの違い — học sinh chào nhau trong sân trường.
- `ep-time-travel` — 帰省の日 — sân ga làng quê.
- `ep-yokai` — 年上の案内人 — người dẫn đường lớn tuổi cạnh tượng cáo.

## Dữ liệu học tập

Adventure lưu bản nháp và mốc hoàn thành dưới `adventure` trong workspace IndexedDB, có trong bản sao lưu và đồng bộ mã hóa hiện có. Bản ghi cũ từ localStorage được nhập theo ID và vẫn được giữ nguyên tại nguồn cũ. Các hoạt động dùng hành động đăng ký ôn hiện có, chỉ dành cho mục giải được qua ID và chữ của catalog N3. Xác nhận hoàn thành truyện không sinh điểm XP hoặc sự kiện chấm FSRS.
## Kiểm chứng trước phát hành

- Catalog N3 hiện tại phân giải 21 trong 36 điểm học tập khác nhau. 15 mục còn lại mở chú giải bổ sung. Mục 作り上げる dùng ～上げる và không liên kết với thẻ ～上がる.
- Kiểm tra tất cả 16 tập và 10 thử thách qua giao diện Chromium. Các kích thước 360, 768 và 1440 px được dùng cho điều hướng, bố cục và Review.
- Kiểm tra di chuyển tiến độ cũ, nạp lại catalog, mở chi tiết, đăng ký ôn, chấm thẻ và khôi phục bản nháp. Bản sao lưu tiến độ tải xuống không chứa catalog đã giải mã.
- Bản triển khai chưa đủ điều kiện phát hành khi manifest thiếu bất kỳ ảnh nào trong bốn ảnh kể trên.
