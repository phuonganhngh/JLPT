# Kitsune · Đặc tả tích hợp N3

Audit tại revision `ae74b497` của `phuonganhngh/JLPT`. Các khối JSON là dữ liệu kiểm tra cấu trúc hoặc trích rút gọn từ fixture hiện có. Chỉ khối có `format: "kotoba-curriculum"` là gói mà màn hình cài đặt nhận trực tiếp.

## 1. Kiến trúc và phần có thể tái sử dụng

| Phần | N1 và engine chung | Hiện trạng N3 |
| --- | --- | --- |
| Điều hướng, thư viện và thẻ | [main.js](../src/main.js), [views.js](../src/views.js) và [curriculum.js](../src/curriculum.js) chọn catalog theo cấp, tạo tra cứu, mở detail theo ID. | Chọn N3 sẽ lọc gói cấp N3. Gói JSON nhập tay đã hoạt động với thư viện, tìm kiếm, chi tiết từ/ngữ pháp và chức năng thêm lịch ôn. |
| Bài tích hợp và bản đồ | [curriculum.js](../src/curriculum.js), [lesson-data.js](../src/lesson-data.js), [journeys.js](../src/journeys.js) và [journey-view.js](../src/journey-view.js) kết hợp năm chặng, bản đồ từ, drill, đối chiếu câu mẫu và ghi chú. | `availableUnits()` trả rỗng ở N3 ngay cả khi đã nhập đủ mục. Bộ gộp danh từ–`する` và Grammar Memory biên soạn sẵn cũng khóa theo N1. |
| Từ vựng, đọc và ôn | Vocabulary Detail, nhóm so sánh, Hán Việt, bộ tạo bài tập, trình phân tích văn bản, FSRS và trang tiến độ dùng chung. | Detail và tiếp nhận sự kiện dùng catalog N3. Các bảng bổ sung theo chữ/cách đọc có thể khớp chéo cấp. Phân tích ngữ pháp chỉ nhận các mẫu có regex sẵn. |
| PDF và Adventure | Gói N1 hosted giải mã thành JSON, qua validator rồi cài vào `packs`. | [n3-materials.js](../src/n3-materials.js) gắn Adventure và mục PDF ở N3 → ライブラリ. Ba PDF mở bằng mật khẩu N3 thành Blob. Adventure có bảy series, hai episode mẫu hoạt động, năm series để trống. Cả hai luồng độc lập với việc cài catalog. |

## 2. Curriculum, Vocabulary và Grammar

**Hợp đồng nhập v1** nằm ở [validatePack trong model.js](../src/model.js). Gói cần đúng `format`, số `version: 1`, `level` thuộc N1/N2/N3, `datasetId` hợp lệ và `items` là mảng có phần tử. Mỗi mục cần `id`, `kind` (`vocabulary` hoặc `grammar`), `jp` chuỗi có nội dung, `vi` chuỗi và `sources` mảng. Mỗi source cần `location` chuỗi. Validator chấp nhận `vi` rỗng và `sources: []`. Khi có nguồn thật, giữ chỉ dẫn nguồn đủ để đối chiếu.

| Trường | Kiểu và cách dùng |
| --- | --- |
| `kana, han, en, note, chapter, pos` | Tùy chọn, kiểu chuỗi ở cả hai loại mục. Với Vocabulary nên có kana, nghĩa và Hán Việt đã xác minh. Với Grammar, `jp` là mẫu nguyên dạng, `note` là giải thích. |
| `examples` | Tùy chọn, mảng `{jp: string, vi: string}`. Giữ câu gốc và thứ tự. Detail đọc thêm `senseLabel` để hiển thị nghĩa tương ứng. Có thể bảo toàn `location` hoặc metadata nguồn, nhưng hàm gom nguồn ví dụ hiện chưa được gọi để hiển thị. |
| `alternativeSpellings` | Tùy chọn, mảng chuỗi có nội dung. Chỉ dùng cho biến thể đã xác minh của cùng mục. |
| `replacedBy` | Tùy chọn ở Vocabulary, trỏ đến một mục Vocabulary trong cùng gói, mục đích không có `replacedBy`. Alias vẫn giữ ID cũ để truy hồi lịch sử. |
| `collocations` | Tùy chọn do Detail đọc, chưa được validator kiểm tra. Mỗi phần tử là chuỗi Nhật, cặp `[jp, vi]` hoặc object `{jp, vi}`. |
| Metadata mở | Pack giữ trường bổ sung như `stats`, `contentRevision`. N1 hosted dùng `contentRevision`; nhập tay gán thẳng bằng `datasetId`. Nguồn có thể giữ `chapter, stt, pos` hoặc dữ liệu truy vết. Catalog tính lại `domains` từ `domainMap` và có bảng dự phòng cho `en`. |

**ID.** `datasetId`, `item.id` và đích `replacedBy` phải khớp `/^[a-z0-9][\w-]*$/i` và không trùng tên thuộc tính trực tiếp của `Object.prototype`. Validator cấm trùng `item.id` trong một gói. Quy ước biên tập nên đặt namespace như `v-n3-…` và `g-n3-…`, duy nhất xuyên cấp và xuyên gói. Catalog theo cấp dùng Map theo ID, trong khi thẻ, sự kiện và Nhà Kitsune dùng ID mục xuyên cấp. Giữ nguyên ID qua các lần sửa cách đọc, nghĩa hay ví dụ. Quy trình N1 lịch sử minh họa hai cách tạo ID trong [prepare_n1.py](../scripts/prepare_n1.py), hash chữ + cách đọc cho từ và hash vị trí nguồn chuẩn hóa cho mẫu. Tránh lấy thứ tự hiển thị làm khóa nhận dạng.

```json
{
  "format": "kotoba-curriculum",
  "version": 1,
  "datasetId": "n3-schema-fixture",
  "level": "N3",
  "items": [
    {
      "id": "v-n3-schema-001",
      "kind": "vocabulary",
      "jp": "生じる",
      "kana": "しょうじる",
      "han": "Sinh",
      "vi": "Phát sinh",
      "pos": "自動詞・一段動詞",
      "sources": [],
      "collocations": [["問題が生じる", "Vấn đề phát sinh."]]
    },
    {
      "id": "g-n3-schema-001",
      "kind": "grammar",
      "jp": "～はずだ",
      "vi": "Theo lý thì",
      "sources": [],
      "examples": []
    }
  ]
}
```

**Bài tích hợp là contract JS riêng.** Đối tượng `lessonUnits` cần `id, title, description` dạng chuỗi và `words, patterns, stages` dạng mảng chuỗi. `words` và `patterns` trỏ **chính xác tới `item.jp` đúng loại**, theo thứ tự. `drill` cần `instruction, prompt, options: string[], answer: number, target, explanation`; `answer` là chỉ số 0-based của `options`, `target` là chữ của mục Grammar. `practice` cần `promptVi, promptEn, example, targets: string[]`. `journey?` phụ thuộc bài, có `id, title, layout, nodes, links, summary: [jp,en,vi]`; node có `id, role, jp, kana, en, vi, art, words: string[]`. Nhãn bài và trạng thái chặng lấy từ [ui-ja.js](../src/ui-ja.js); tiến độ lưu theo `lesson.id`. Gói JSON chưa cấp bài tích hợp từ các trường bổ sung.

```json
{
  "id": "n3-unit-schema-fixture",
  "title": "[Tên bài]",
  "description": "[Mô tả]",
  "words": ["生じる"],
  "patterns": ["～はずだ"],
  "stages": ["Bản đồ từ vựng", "Học từ vựng", "Học ngữ pháp", "Luyện tập tích hợp", "Tổng kết"],
  "drill": {
    "instruction": "[Hướng dẫn]",
    "prompt": "[設問]",
    "options": ["[選択肢1]", "[選択肢2]"],
    "answer": 0,
    "target": "～はずだ",
    "explanation": "[Giải thích]"
  },
  "practice": {
    "promptVi": "[Đề]",
    "promptEn": "[Prompt]",
    "example": "[例文]",
    "targets": ["生じる", "～はずだ"]
  }
}
```

## 3. Vocabulary Detail, Memory Hook và Related Vocabulary

- **Vocabulary Detail** ([view](../src/vocabulary-detail-view.js), [supplements](../src/vocabulary-detail-content.js)). Năm tab dựng từ item và catalog đang mở. Supplement là `Map<jp, {en?, pos?, usage?: [jp,vi][], usageNote?, example?: [jp,vi], examples?: [jp,vi][] }>` trong JS. Item và nguồn dữ liệu hiện có được ưu tiên theo từng trường. Ví dụ gốc luôn đứng trước, ví dụ trùng Nhật được lọc khỏi phần bổ sung. `han` chỉ làm bảng âm theo chữ khi đủ số chữ và mỗi token hợp lệ, nếu thiếu thì tra [han-viet-readings.json](../src/han-viet-readings.json) qua [vocabulary-han-viet.js](../src/vocabulary-han-viet.js). Chuỗi âm Hán Việt tách bằng khoảng trắng.
- **Memory Hook** ([registry](../src/vocabulary-memory.js), [render](../src/vocabulary-memory-view.js)). Map theo chữ viết, tra cả biến thể sẵn và `alternativeSpellings`. `reading: string[]` và `methods: string[]` là hai mảng renderer cần. Giá trị `methods` hiện có gồm `kanji, sharedReading, image, sound, multilingual, collocation`. `reading.join('')` phải đúng `item.kana`. Tùy chọn: `meaning/cue/note/diagram` là chuỗi, `parts: [kanji,kana,explanation][]`, `sequence: [value,lang,caption?][]`, `collocation: [jp,kana,vi]`, `example: [jp,vi]`, `examples: [jp,vi][]`. `links[]` gồm `word` và `kana` dạng `[before,match,after]`, `meaning`, thêm `change?: string` và `changedReading?: boolean`. `senses[]` gồm `phrase, meaning, visual?`; `visual` gồm `type, label, kind?, glyph?, stages?: {text,active?}[]`. Dùng tên diagram/type đã đăng ký trong renderer. `kind: "shape"` đưa hình vào cột Kanji. Mẹo dựa trên nguồn phải được kiểm tra chữ, âm và ngữ cảnh trước khi đưa vào registry.
- **Grammar Memory** ([grammar-memory.js](../src/grammar-memory.js)). Nhóm JS có `cards: {[itemId]: string[]}` chứa alias, `tip`, `examples: [before,target,after,vi][]`, `question`, `choices: string[]`, `answer` 0-based và `explanation`. `grammarMemory(item, level)` tra theo ID và chỉ trả ở N1.
- **Related Vocabulary** ([registry](../src/vocabulary-comparisons.js), [render](../src/vocabulary-comparison-view.js)). Nhóm biên soạn là tuple `[title,cue,members,kind?]`, `members[] = [jp,kana,meaning,distinction?,example?,diagram?]`, diagram dạng `[type,first,second?]` với `flow, relay, break, shield, mirror`. `kind` đang dùng `glyph, reading, shared` hoặc bỏ trống. Khóa là cặp chữ + kana, có bảng alias riêng. Renderer nhận `{title,cue,kind?,cards: [{entry,word,kana,meaning,distinction?,example?,diagram?}]}`, `entry` là mục catalog có thật. Cần ít nhất hai thành viên khớp catalog. Tab còn tự tính đồng âm và chung Kanji theo catalog, bỏ thẻ alias ở luồng tự sinh. Trường `relatedVocabulary` trong pack chưa có consumer.

```json
{
  "detailSupplement": {
    "en": "arise / occur",
    "pos": "自動詞・一段動詞",
    "usage": [["問題が生じる", "Vấn đề phát sinh."]]
  },
  "memoryHook": {
    "reading": ["しょう", "じる"],
    "methods": ["kanji", "sharedReading"],
    "parts": [["生", "しょう", "Sinh ra, nảy sinh"]],
    "visual": {"kind": "shape", "type": "sprout", "glyph": "生", "label": "Mầm cây"},
    "links": [{"word": ["一", "生", ""], "kana": ["いっ", "しょう", ""], "meaning": "Cả cuộc đời"}]
  },
  "relatedGroup": [
    "維持・支持",
    "Cả hai đọc 持 là じ.",
    [["維持", "いじ", "Duy trì"], ["支持", "しじ", "Ủng hộ"]],
    "shared"
  ]
}
```

Các khóa ngoài trong khối trên chỉ đặt tên từng đối tượng mẫu. Registry hoạt động bằng đăng ký JS, chưa đọc các khóa đó từ file nhập.

## 4. Exercises và Reading

| Hợp đồng | Trường và hành vi |
| --- | --- |
| Bài Vocabulary Detail | [vocabulary-detail-practice.js](../src/vocabulary-detail-practice.js) tạo task runtime với `key, label, prompt, answers: string[], dimension: "recognition" | "production"` và tùy chọn `options: string[], reading?, hint?, selfCheck?, translation?`. Cần ít nhất một đáp án trong `answers`. Không có importer bài tập. Khi có câu/cụm song ngữ hợp lệ, detail ưu tiên dịch tối đa ba mục. Nếu thiếu, dùng nhận diện âm/nghĩa, đồng âm/chữ tương tự khi đủ đối chiếu, nhớ từ, viết chữ, điền và tự kiểm tra khi đủ điều kiện. Chuẩn hóa NFKC và đuôi câu, so kana khi `reading` là true. Kết quả tự chấm chỉ làm phát sinh sự kiện trong các nhánh được hỗ trợ, tự đối chiếu và xem đáp án không tự chấm FSRS. |
| Bài tích hợp | `drill` chấm theo chỉ số, ghi `practice` mode `drill` và `result: {correct, lessonId}`. Bài viết hiện hiển thị câu mẫu và ghi chú. Engine đọc lịch sử mode `sentence`, nhưng màn hình hiện tại không ghi sự kiện mode này khi đối chiếu câu. Detail ghi mode `vocabulary-detail`, `result: {correct, dimension, task}`. Adventure có checker riêng, hiện trả đúng/sai theo một chỉ số. |
| Bài đọc chung | `articles[]` chứa `{id,title,text,at,source?}`, `at` là ngày parse được, UI sinh UUID và ISO timestamp. `examples[]` của workspace cần `{id,quote}`, UI còn ghi `articleId,title,source,start,ids`. Đây là câu người học lưu, tách khỏi `item.examples`. Danh sách bài đọc lưu chung xuyên cấp. |
| Phân tích | [reading.js](../src/reading.js) nhận `text, items`, trả `{tokens,coveredTokens,vocabularyMatches,grammarMatches}`. Mỗi match là `{start,end,ids,kind}`, dùng offset JS với biên cuối loại trừ. So từ qua segmenter Nhật, dạng viết khác và một số dạng する; grammar qua regex khóa theo `item.jp`. Lưu bài ghi `encounter` chỉ với match xác định được đúng một ID, sinh gợi ý và có thể tính XP. UI nhận text hoặc TXT/DOCX/PDF có lớp chữ, tối đa 20 MiB cho tệp và 250.000 ký tự văn bản. |
| Kho đề/chữa đề | [analysis-lessons.js](../src/analysis-lessons.js) là registry chữa bài tĩnh theo cấp, nhánh N3 đang rỗng. N2 Dokkai đi route riêng `#reading/n2`, đọc tài nguyên [public/dokkai](../public/dokkai) và dùng kho flashcard riêng. Cả hai luồng tách khỏi bài đọc lưu trong workspace và Adventure. |

```json
{
  "exercise": {"key": "kana", "label": "読み方を選ぶ", "prompt": "生じる", "answers": ["しょうじる"], "dimension": "recognition", "reading": true},
  "article": {"id": "00000000-0000-4000-8000-000000000001", "title": "Schema fixture", "text": "[本文]", "at": "2026-01-01T00:00:00.000Z", "source": ""},
  "savedExample": {"id": "00000000-0000-4000-8000-000000000002", "articleId": "00000000-0000-4000-8000-000000000001", "quote": "[本文]", "start": 0, "ids": []}
}
```

## 5. Adventure Series và Episodes

**Cấu trúc thực chạy** trong [n3-materials.js](../src/n3-materials.js) là mảng series nhúng trong JS. Renderer dùng `title, vi, world` kiểu chuỗi và `episodes` mảng, có thể rỗng. Episode có `title, passage, translation, question, explanation, words, bridge` kiểu chuỗi, `options: string[]` và `answer` là số nguyên trong biên lựa chọn, tính từ 0. `words` và `bridge` là chuỗi hiển thị. Hiện chưa có validator, schema ID hoặc liên kết tới catalog cho các đối tượng này.

```json
[
  {
    "title": "学校の七不思議",
    "vi": "Bảy bí ẩn trường học",
    "world": "怪談・ホラー",
    "episodes": [
      {
        "title": "誰もいない音楽室",
        "passage": "[本文]",
        "translation": "[Bản dịch]",
        "question": "[設問]",
        "options": ["[選択肢1]", "[選択肢2]"],
        "answer": 0,
        "explanation": "[Giải thích]",
        "words": "[Từ vựng]",
        "bridge": "[Liên kết N4–N3]"
      }
    ]
  }
]
```

Tiến độ Adventure lưu object dạng `{"0-0": true}` dưới key `kitsune-n3-adventure-v1` trong `localStorage`. Khóa ghép hai chỉ số series–episode, bắt đầu từ 0. Khi trả lời đúng, episode được đánh dấu hoàn thành. Đổi thứ tự có thể chuyển nhầm trạng thái. Muốn thay dữ liệu về sau cần ID ổn định và migration từ khóa chỉ số.

## 6. Nhập và bảo vệ học liệu N3

1. **Gói học tập hiện hỗ trợ.** Tạo JSON v1 theo mục 2, kiểm tra `validatePack()`, nhập qua 設定 → 教材を読み込む. [main.js](../src/main.js) áp giới hạn 25 MiB cho file JSON nhập tay, ghi `packs[datasetId]` và chuyển cấp theo gói. Cập nhật gói thay toàn bộ giá trị theo cùng `datasetId`; giữ ID mục để lịch ôn cũ tiếp tục dùng. Tệp đã giải mã được lưu trong IndexedDB trình duyệt.
2. **Tài liệu PDF hiện hỗ trợ.** Tài nguyên nằm ở [public/n3-materials/v2](../public/n3-materials/v2), gồm `mimikara-1-100.json`, `mimikara-101-270.json` và `riki-bunpou.json`. Danh sách UI ở `src/n3-materials.js` dùng `{id,title,category}`. Khi thay tài liệu, mã hóa byte PDF dưới khóa N3 riêng, tạo envelope `{version:1,iv,ciphertext,password}` và xác minh round-trip. `iv` và `ciphertext` là Base64; AES-256-GCM dùng IV 12 byte và nối tag 16 byte vào ciphertext. `password` có `{salt,iv,key,iterations}`: ba giá trị Base64, `iterations:600000`, PBKDF2-SHA256 bọc khóa nội dung bằng AES-GCM. [unlockCourseBytes](../src/hosted-course.js) trả byte để mở Blob dưới base URL tương đối. Không đưa plaintext, mật khẩu hay khóa vào repo. Đổi đường dẫn tài nguyên khi cần tránh cache cũ.
3. **Gói hosted N3 còn thiếu.** [prepare_n1.py](../scripts/prepare_n1.py) dành cho worksheet N1. [encrypt-course.mjs](../scripts/encrypt-course.mjs) kiểm tra gói và xuất tên tệp N1 trong `private/`; [set-course-password.mjs](../scripts/set-course-password.mjs) mặc định thao tác trực tiếp với đường dẫn N1. Không chạy hai script nguyên trạng lên học liệu N3. Khi triển khai hosted N3, cần đường dẫn và loader riêng: fetch → giải mã → parse JSON → kiểm tra `level/datasetId/contentRevision` → validate → lưu gói. `openHostedCourse()` và kiểm tra revision hiện gắn với `n1-locked.json`, ID `tettei-new-n1` và revision yêu cầu 3.

## 7. IndexedDB, FSRS, tiến độ và Nhà Kitsune

- [storage.js](../src/storage.js) dùng IndexedDB `kotoba-jlpt` v1, store `workspace` chung trên origin. `main` gồm `version,packs,cards,events,units,articles,examples,dismissed`, có thể thêm `activeLesson,notes`. Key `kitsune` lưu trạng thái Nhà, kèm key `sync-meta` và `sync-revision`. Mỗi lần ghi luồng học dùng transaction và chạy `reconcileGame`. Backup có `{format:"kotoba-backup",version:1,data}`; sync hiện loại `packs`, giữ gói cục bộ trên thiết bị nhận. Adventure không có trong backup/sync này.
- [model.js](../src/model.js) tạo hai thẻ mỗi ID, `itemId:recognition` và `itemId:production`. Dùng `ts-fsrs` với retention 0,9, tắt fuzz, chấm `Again/Hard/Good/Easy` với đối chiếu `expectedReps`. Hàng đợi và số liệu trang tiến độ lọc theo catalog cấp hiện tại. `learn` ghi `units[lessonId]` theo số chặng đã qua; validator backup nhận 0–5. Bài tập và lượt tự ôn là hai loại sự kiện khác nhau.
- [kitsune.js](../src/kitsune.js) tính XP dựa trên bằng chứng học có ID hợp lệ. Review, drill đúng, lịch sử tự đánh giá bài viết đạt, encounter bài đọc và ghi nhớ ổn định có thể góp XP qua luồng chung. Hoàn tất bài tích hợp còn đối chiếu `lessonUnits`, đúng drill và đủ mục tiêu viết. Màn hình viết hiện tại chưa ghi bằng chứng viết mới cho điều kiện này. Mở PDF, trả lời Adventure hay luyện Vocabulary Detail không trực tiếp sinh XP theo các mode hiện được tính. N3 dùng chung Nhà, chưa có nhánh thưởng riêng.

## 8. Phần thiếu cho Adventure Learning

1. Phiên bản hóa dữ liệu series/episode, ID bền vững, validator và trình nhập. Giữ bản đồ migration cho khóa `seriesIndex-episodeIndex`.
2. Tham chiếu Vocabulary, Grammar, Reading và bài tập bằng ID; tách nguồn giáo trình khỏi nội dung bổ sung. Xử lý ID thiếu, phiên bản không tương thích và tập đang chuẩn bị.
3. Bộ điều phối chặng/mở khóa/resume theo cấp. Đưa điều kiện N1 vào cấu hình trước khi tái sử dụng unit, bản đồ và nhãn cho N3. Xác định rõ lúc nào luyện, lúc nào thêm thẻ và lúc nào chấm FSRS.
4. Ghi tiến độ Adventure và lịch sử qua workspace, tích hợp backup/sync, chống đếm trùng và định nghĩa bằng chứng Nhà Kitsune nếu cần thưởng. Tương thích trạng thái localStorage hiện có.
5. Hosted loader N3 cho dữ liệu học có cấu trúc nếu cần phân phối có mật khẩu; kiểm thử import, refresh, migration, mở khóa, đọc và sử dụng chung engine.

Workflow [pages.yml](../.github/workflows/pages.yml) tự deploy khi push `main`. Commit audit được giữ trên nhánh cục bộ để đáp ứng yêu cầu không triển khai.

## 9. Điểm lưu triển khai học liệu theo nguồn

Phần này cập nhật sau revision audit ở đầu tài liệu. Gói `kitsune-n3` revision 2 được nạp bằng mật khẩu N3 tại **ライブラリ → N3 学習教材**. Loader kiểm tra cấp, ID và revision trước khi cài bằng cơ chế chung. Lịch ôn tiếp tục khóa theo ID mục.

| Nguồn | Đã trích xuất | Nội dung trong gói học |
| --- | --- | --- |
| Riki | 111 dòng trên 22 trang, gồm 5 đoạn tiếp bảng. Các ô nguyên văn được giữ cùng trang và số dòng. | 110 thẻ. Dòng 109 có mẫu và câu bị khuyết trong PDF, giữ ở `sourceReview.withheldGrammar`. Ví dụ đọc được nhưng phát hiện lỗi nguồn được giữ trong `sources[].bilingual`, bên ngoài mảng luyện `examples`. |
| Mimikara phần 1 và 2 | OCR đủ 270/270 trang. Bảng đối soát theo 880 STT có văn bản trang, dòng ứng viên và trạng thái từng STT. | 163 thẻ chính đã đối chiếu ảnh scan (STT 1–160 và 379–381), còn 717 STT. Ví dụ, cụm và từ mở rộng được lưu qua `examples`, `collocations`, `relatedVocabulary` và `sources`. Từ mở rộng xuất hiện trong tab 関連語彙 của thẻ Mimikara; nếu chữ và kana khớp một thẻ trong catalog thì có thể mở thẻ đó. |

Dữ liệu OCR chưa xác minh phải ở gói đối soát riêng. Số lần OCR đọc được một STT không tương đương số mục đã kiểm chứng. Dùng `v-n3-mimi-<STT>` và `g-n3-riki-<STT>` làm khóa nguồn cố định, đệm ba chữ số. Chỉ cộng số mục mở rộng thành thẻ độc lập khi đã đối chiếu đủ chữ, âm, nghĩa và quan hệ nguồn. Các lối viết cùng âm có thể lưu dưới `alternativeSpellings`. Nếu một STT gồm lối viết đọc khác nhau, giữ từng cặp chữ–kana ở `readingVariants` và chỉ dùng cách đọc của dạng chính để ôn thẻ chính. Điểm tiếp theo là STT 161, đầu mục ở PDF phần 1 trang 40 và nội dung tiếp ở trang 41.

```bash
python scripts/prepare_n3.py RIKI.pdf PRIVATE_OUTPUT --mimikara PART1.pdf PART2.pdf \
  --tessdata TESSDATA_DIR --verified-vocabulary REVIEWED_VOCABULARY.json
node scripts/encrypt-n3-curriculum.mjs PRIVATE_OUTPUT/n3.json public/n3-materials/v2/curriculum.json
node scripts/encrypt-n3-curriculum.mjs PRIVATE_OUTPUT/mimikara-ocr-review.json PRIVATE_OUTPUT/mimikara-ocr-review.locked.json --review
```

Dùng PyMuPDF cho bảng Riki và Tesseract với `jpn+vie+eng` cho bản scan. `REVIEWED_VOCABULARY.json` là mảng Vocabulary đã đối chiếu, có `sources[0].sourceOrdinal` trỏ đúng STT trong sách. Cả hai lệnh mã hóa nhận mật khẩu N3 từ stdin. Giữ thư mục làm việc riêng và commit ciphertext.
