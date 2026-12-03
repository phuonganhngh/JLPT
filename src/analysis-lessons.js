const n1 = {
  listening: [{
    id: 'training-preparations',
    title: '研修の準備',
    sample: true,
    question: {
      ja: '男の人はまず何をしますか。',
      vi: 'Người đàn ông sẽ làm việc gì trước tiên?',
    },
    answer: {
      ja: '受付の名簿を印刷します。',
      vi: 'Anh ấy sẽ in danh sách dùng tại bàn tiếp đón. Người phụ nữ nhận phần liên hệ với người tham dự, còn chuyển tài liệu là việc làm sau.',
    },
    traps: [
      { ja: '開始は十時に変更', vi: 'Giờ khai mạc đã đổi. Đây là thông tin nền của cuộc trao đổi.', tone: 'context' },
      { ja: '参加者への連絡', vi: 'Anh ấy đề nghị báo cho người tham dự, nhưng người phụ nữ nhận việc này.', tone: 'excluded' },
      { ja: '資料の箱を会場に運ぶ', vi: 'Anh ấy có nhiệm vụ này, nhưng sẽ chuyển tài liệu sau khi in xong.', tone: 'excluded' },
      { ja: '受付の名簿を印刷する', vi: 'Đây là việc anh ấy được yêu cầu làm trước tiên.', tone: 'key' },
    ],
    evidence: {
      ja: '佐藤さんは先に受付の名簿を印刷してもらえますか。',
      emphasis: '先に受付の名簿を印刷',
      vi: 'Anh Satō in danh sách dùng tại bàn tiếp đón trước giúp tôi được không?',
      pattern: {
        ja: '〜てもらえますか',
        vi: 'Có thể làm … giúp tôi được không?',
        role: 'Đây là lời nhờ trực tiếp. Tên Satō cho biết ai nhận việc, còn 先に cho biết thứ tự thực hiện.',
      },
    },
    reasoning: {
      heading: ['時系列・会話の流れ', 'Phân công và thứ tự công việc'],
      rows: [
        { label: '変更の共有', ja: '開始時刻だけが変わる。', vi: 'Chỉ giờ bắt đầu thay đổi.' },
        { label: '分担の確定', ja: '参加者への連絡は女の人が引き受ける。', vi: 'Người phụ nữ nhận phần thông báo.' },
        { label: '最初の作業', ja: '男の人が受付用の名簿を印刷する。', vi: 'Người đàn ông in danh sách dùng tại bàn tiếp đón.', key: true },
        { label: '次の作業', ja: '印刷後に資料を会場へ運ぶ。', vi: 'Sau khi in xong, anh ấy chuyển tài liệu đến hội trường.' },
      ],
    },
    technique: {
      intro: 'Khi câu hỏi yêu cầu chọn việc làm trước tiên, hãy nghe ai nhận từng việc rồi mới xếp các việc của người đó theo thứ tự.',
      signals: [
        { ja: '〜は私がします', vi: '“Việc đó để tôi làm.” Câu này xác nhận người thực hiện.' },
        { ja: '先に〜', vi: '“Làm … trước.” Tín hiệu chỉ thứ tự ưu tiên.' },
        { ja: '〜が済んでから', vi: '“Sau khi … xong.” Việc đi sau cụm này phải chờ bước trước.' },
      ],
      trap: 'Người nói có thể đề xuất làm một việc rồi được giao việc khác. Đừng chốt đáp án ở lời đề xuất.',
      rule: 'Nghe người nhận việc trước, nghe thứ tự sau.',
    },
  }],
  reading: [{
    id: 'library-return',
    title: '図書館の返却案内',
    sample: true,
    passage: [
      '図書館の閉館後は、正面入口の返却ポストをご利用ください。ただし、他の図書館から取り寄せた本は返却ポストに入れず、開館時間内にカウンターへお持ちください。',
      '返却期限までに来館できない場合は、開館時間内に電話でご相談ください。',
    ],
    question: {
      ja: '他の図書館から取り寄せた本を返すには、どうすればよいですか。',
      vi: 'Bạn cần làm gì để trả sách được mượn từ thư viện khác?',
    },
    answer: {
      ja: '開館時間内にカウンターへ持っていきます。',
      vi: 'Mang sách đến quầy trong giờ mở cửa. Sách được chuyển đến từ thư viện khác thuộc trường hợp ngoại lệ.',
    },
    traps: [
      { ja: '閉館後に返却ポストへ入れる', vi: 'Đây là cách trả thông thường, và văn bản loại trừ sách được chuyển đến từ thư viện khác.', tone: 'excluded' },
      { ja: '電話で相談する', vi: 'Chỉ cần gọi nếu không thể đến thư viện trước hạn trả.', tone: 'context' },
      { ja: '開館時間内にカウンターへ持参する', vi: 'Đúng với đối tượng và điều kiện trong câu hỏi.', tone: 'key' },
    ],
    evidence: {
      ja: 'ただし、他の図書館から取り寄せた本は返却ポストに入れず、開館時間内にカウンターへお持ちください。',
      emphasis: '返却ポストに入れず、開館時間内にカウンターへ',
      vi: 'Tuy nhiên, với sách được chuyển đến từ thư viện khác, xin mang đến quầy trong giờ mở cửa, không bỏ vào hộp trả sách.',
      pattern: {
        ja: 'ただし',
        vi: 'Tuy nhiên, riêng trường hợp …',
        role: 'Từ này giới thiệu ngoại lệ cho quy định chung ngay trước đó. Phần sau nó mới là quy định áp dụng cho cuốn sách được hỏi.',
      },
    },
    reasoning: {
      heading: ['規則と例外', 'Quy định chung và ngoại lệ'],
      rows: [
        { label: '原則', ja: '閉館後の返却にはポストを使う。', vi: 'Sau giờ đóng cửa, thông thường có thể trả sách qua hộp nhận sách.' },
        { label: '例外', ja: '取り寄せた本はカウンターに返す。', vi: 'Sách chuyển đến từ thư viện khác phải trả tại quầy.', key: true },
        { label: '来館できない場合', ja: '期限前の来館が難しいときは電話で相談する。', vi: 'Nếu khó đến trước hạn, hãy gọi để hỏi cách xử lý.' },
      ],
    },
    technique: {
      intro: 'Khi đọc thông báo có nhiều điều kiện, tìm đúng đối tượng trong câu hỏi rồi đọc hết phần hướng dẫn dành cho đối tượng đó.',
      signals: [
        { ja: '〜ず', vi: 'Phủ định hành động đứng trước, rồi nối sang việc cần làm.' },
        { ja: '〜場合は', vi: 'Nêu điều kiện áp dụng cho hướng dẫn theo sau.' },
      ],
      trap: 'Quy định chung xuất hiện trước và dễ đọc hơn. Câu hỏi thường chọn trường hợp được tách ra ngay sau từ báo hiệu ngoại lệ.',
      rule: 'Xác định đối tượng trước khi chọn quy định áp dụng.',
    },
  }],
}

export const analysisLessons = {
  N1: n1,
  N2: { listening: [], reading: [] },
  N3: { listening: [], reading: [] },
}
