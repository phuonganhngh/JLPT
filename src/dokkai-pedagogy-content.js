// Only contextual instruction and original exercises belong here.
export const pedagogyContent = {
  'n1-2026-07-q45': {
    protocol: [
      'Gạch chân điều đề yêu cầu xác định. Đây là câu hỏi về quan điểm tác giả.',
      'Khi đọc lượt đầu, tự gọi tên đề tài chung trước khi chọn một phương án.',
      'Tách câu nêu bối cảnh khỏi các câu trực tiếp xác lập lập trường.',
      'Thử nói rõ mỗi điều kiện áp dụng cho phán đoán nào.',
      'Lần theo các từ chuyển ý để nhận ra chỗ tác giả điều chỉnh cách hiểu ban đầu.',
      'Tự diễn đạt lập trường bằng một câu có cả hai vế.',
      'So từng phương án với thứ tự, phạm vi và mức độ cần thiết trong bài.',
      'Sau khi đối chiếu, tự chỉ ra một bằng chứng và lý do loại một phương án.',
    ],
    initial: {
      units: ['L6.06'],
      instruction: 'Xác định yêu cầu của đề và đề tài đang được bàn. Giữ các lựa chọn ở mức giả thuyết cho tới khi đọc hết bài.',
      quiz: {
        prompt: '設問が求めているのは何ですか。',
        choices: ['主観や直観の辞書的な意味', '主観や直観についての筆者の考え'],
        answer: 1,
        feedback: ['Đề hỏi cách tác giả đánh giá cách sử dụng chúng trong kinh doanh, không yêu cầu định nghĩa từ.', 'Đúng. Hãy tìm quan điểm của tác giả trong diễn tiến cả bài.'],
      },
    },
    sequential: {
      units: ['L1.01', 'L1.02'],
      cues: [
        [
          'Trợ từ は xác lập chủ đề. Hãy chờ xem tác giả sẽ nhận định gì về 我々.',
          'に đánh dấu hướng vào một phạm vi. Phạm vi nào vừa được xác lập?',
          'を mở một quan hệ với động từ. Hãy giữ cả hai yếu tố nối bằng や trong lúc chờ.',
          'Theo dõi lần đánh dấu を mới sau こと: đối tượng đang được xét giờ rộng đến đâu?',
          'Nhìn vào ません và kiểm tra đúng phần bị phủ định trong nhận định này.',
        ],
        [
          'ただ báo một chỗ chuyển hướng. Hãy giữ nhận định mở đầu để xem tác giả sẽ giới hạn nó ở đâu.',
          '中で khoanh bối cảnh. Chú ý 全く đi cùng phủ định trong chính bối cảnh đó.',
          'ていては mở một điều kiện có thể bất lợi. Chờ hệ quả thay vì đoán nội dung cụ thể.',
          'に đặt ra một đối tượng cho vị ngữ sắp tới. Hãy nối nó với điều kiện đang chờ.',
          'Đọc できません như phủ định khả năng và nối lại với điều kiện đã nêu.',
        ],
        [
          'そこで báo một phản ứng với tình huống trước. Chờ xem tác giả đưa ra điều gì.',
          'の đóng gói điều có thể trông cậy; が mở chỗ cho phần xác định danh tính của nó.',
          'であり là dạng nối. Điều vừa nêu có thể chưa phải là thành phần duy nhất.',
          'です khép chuỗi vị ngữ danh từ. Nhìn lại quan hệ giữa hai thành phần đã xuất hiện.',
        ],
        [
          'ただし báo một giới hạn. Hãy xác định phần nhận định trước đang được bổ sung.',
          'Truy tìm tiền ngữ của これ, rồi khoanh phần bị giới hạn bởi だけ.',
          'Đặt đánh giá ダメ trong đúng điều kiện vừa đọc. Phạm vi nào đang bị bác?',
        ],
        [
          'たら mở một trường hợp cụ thể. Hãy chờ hành động ứng với trường hợp này.',
          '必ず báo yêu cầu mạnh. Chờ xem nó sẽ chi phối hành động nào.',
          'Dạng ～て để ngỏ bước tiếp nối. Hãy theo dõi quan hệ của kiểm chứng với vế sau.',
          '～てみる nêu việc thử làm. Chờ phần cuối cho biết mức cần thiết.',
          'Gắn 必要 với toàn bộ chuỗi hành động đã đọc, rồi kiểm tra phạm vi của 必ず.',
        ],
        [
          'あるいは mở một nhánh song song. Giữ nhánh vừa đọc làm điểm đối chiếu.',
          'たら khoanh điều kiện của nhánh mới. Chờ biện pháp phù hợp với loại phán đoán này.',
          '必ず báo cùng mức yêu cầu, nhưng nội dung biện pháp vẫn chưa xuất hiện.',
          'Dấu phẩy và ～て giữ hành động này mở. Hãy chờ mục đích hoặc bước nối tiếp.',
          '持たせる là dạng sai khiến. Tác giả muốn đặc tính nào được bổ sung?',
          'Đối chiếu điều kiện và biện pháp của hai nhánh; xác định phạm vi của 必要 ở đây.',
        ],
      ],
    },
    syntax: [
      { sentence: 1, anchor: '持ち込むことを', units: ['L1.03','L1.04'],
        prompt: '「良しとしません」が否定しているのは？',
        choices: ['持ち込むことへの肯定的な評価','主観や直観が存在すること'],
        answer: 0, feedback: ['Đúng. こと danh hóa cả hành động, を đưa nó vào đối tượng của đánh giá.', 'Phủ định gắn với 良しとする, tức đánh giá hành động đưa vào, không phủ định sự tồn tại.'] },
      { sentence: 2, anchor: 'していては', units: ['L2.09'],
        prompt: '「～していては」の条件がかかるのは？',
        choices: ['状況が分からない','スピードに対応できない'],
        answer: 1, feedback: ['状況が分からない nằm trong bối cảnh của việc thu thập thông tin.', 'Đúng. Nếu cứ thu thập mãi thì không theo kịp tốc độ; phủ định nằm ở khả năng đáp ứng.'] },
      { sentence: 3, anchor: '直観であり、主観です', units: ['L1.03'],
        prompt: '「頼りになるのが」に続く二つの要素の関係は？',
        choices: ['直観と主観が並列','主観が直観を修飾'],
        answer: 0, feedback: ['Đúng. であり nối hai vị ngữ danh từ cùng hướng về 頼りになるのが.', '主観 đứng ở vị ngữ thứ hai, không phải định ngữ của 直観.'] },
      { sentence: 4, anchor: 'これだけでは', units: ['L2.06','L1.04'],
        prompt: '「これだけでは」の「これ」は何を指しますか。',
        choices: ['情報収集だけ','直観と主観'],
        answer: 1, feedback: ['Hãy nhìn vế ngay trước, nơi tác giả nêu hai điều có thể trông cậy vào.', 'Đúng. だけ thu hẹp đánh giá vào việc chỉ có hai yếu tố đó.'] },
      { sentence: 5, anchor: '直観的に判断したら、必ず', units: ['L2.09','L1.06'],
        prompt: '「必ず」は何にかかりますか。',
        choices: ['直観的に判断すること','判断した後の検証と妥当性の確認'],
        answer: 1, feedback: ['直観的に判断したら là tiền đề; câu không yêu cầu lúc nào cũng phán đoán bằng trực giác.', 'Đúng. 必ず và 必要があります đặt yêu cầu lên chuỗi kiểm chứng và xác nhận sau phán đoán.'] },
      { sentence: 6, anchor: 'あるいは主観的に判断したら', units: ['L2.01','L2.09'],
        prompt: '第5文と第6文の条件はどのようにつながりますか。',
        choices: ['判断の種類に応じた二つの並列の条件','検証と意見聴取をいつも同じ順番で行う条件'],
        answer: 0, feedback: ['Đúng. あるいは mở nhánh chủ quan, với biện pháp tương ứng là nghe ý kiến để bổ sung tính khách quan.', 'Bài nêu hai nhánh theo loại phán đoán, không đặt ra một quy trình chung bắt buộc theo thứ tự đó.'] },
    ],
    thinking: [
      { sentence: 1, anchor: '良しとしません', units: ['L4.01'], text: 'Điểm xuất phát là sự dè dặt với việc đưa chủ quan và trực giác vào kinh doanh.' },
      { sentence: 2, anchor: 'ただ、', units: ['L2.08','L2.09'], operators: ['譲歩','条件','逆接'], text: 'ただ giữ lập trường mở đầu làm nền nhưng nêu giới hạn thực tế: cứ thu thập mãi thì không theo kịp tốc độ.' },
      { sentence: 3, anchor: 'そこで', units: ['L4.02'], text: 'そこで nối trở ngại về tốc độ với gợi ý cục bộ: trông cậy vào trực giác và chủ quan để quyết định kịp thời.' },
      { sentence: 4, anchor: 'ただし、これだけでは', units: ['L2.09'], operators: ['条件','逆接'], text: 'ただし giới hạn gợi ý vừa nêu: hai yếu tố có tác dụng nhưng chỉ dựa vào chúng thì chưa đủ.' },
      { sentence: 5, anchor: '論理的な検証をして', units: ['L5.06','L2.09'], operators: ['条件'], text: 'Với phán đoán trực giác, bước theo sau là kiểm chứng bằng logic và xác nhận tính xác đáng.' },
      { sentence: 6, anchor: 'さまざまな人の意見を聞いて', units: ['L5.06','L6.06'], operators: ['条件'], text: 'Với phán đoán chủ quan, nghe ý kiến đa dạng để bổ sung tính khách quan. Đọc cả hai nhánh để nhận ra lập trường.' },
    ],
    overview: {
      scopeNote: 'Quan hệ vấn đề–giải pháp ở câu 2–3 có phạm vi cục bộ. Toàn bài còn giới hạn cách dựa vào trực giác và chủ quan ở câu 4–6.',
      forkAfter: 4,
      labels: ['一般的な理解', '問題提起', '新しい見方', '条件・限定', '直観', '主観'],
      summaries: [
        'Thông thường người ta dè dặt với chủ quan và trực giác trong kinh doanh.',
        'Cứ thu thập thông tin mãi thì không theo kịp tốc độ kinh doanh.',
        'Có thể trông cậy vào trực giác và chủ quan khi cần quyết định kịp thời.',
        'Chỉ dựa vào hai yếu tố này thì chưa đủ.',
        'Kiểm chứng bằng logic để xác nhận tính xác đáng.',
        'Nghe ý kiến người khác để tăng tính khách quan.',
      ],
      branchLabels: ['論理的な検証・妥当性の確認', '他者の意見・客観性の確保'],
    },
    nagare: {
      prompt: '本文全体の流れはどれですか。',
      choices: ['L3.03','L3.02','L3.04'],
      answer: 1,
      feedback: ['Câu 2–3 có quan hệ vấn đề–giải pháp cục bộ. Toàn bài xuất phát từ dè dặt thông thường rồi điều chỉnh và giới hạn quan điểm đó.', 'Đúng. Từ cách hiểu thông thường, tác giả chuyển sang phản biện có điều kiện rồi tách hai biện pháp kiểm chứng.', 'Có quan hệ nhân quả trong các vế nhỏ, nhưng nó không giải thích được chuyển hướng từ lập trường mở đầu tới lập trường có điều kiện.'],
    },
    evidence: {
      core: [3,4,5,6],
      roles: [
        'Bối cảnh: lập trường dè dặt thông thường.',
        'Bối cảnh hỗ trợ: sức ép thời gian giải thích vì sao cần một cách xử lý khác.',
        'Bằng chứng trực tiếp: có thể trông cậy vào trực giác và chủ quan.',
        'Bằng chứng trực tiếp: hai yếu tố ấy riêng lẻ chưa đủ.',
        'Bằng chứng trực tiếp: trực giác đòi hỏi kiểm chứng logic.',
        'Bằng chứng trực tiếp: chủ quan đòi hỏi ý kiến của người khác.',
      ],
    },
    reviewReadingForms: [
      // JMdict entry 1588770 gives 延々 / えんえん, tagged adv-to; と is unchanged.
      { term: '延々と', base: '延々', particle: 'と' },
    ],
    transfer: {
      rule: 'Aは必要だ。ただし、Aだけでは不十分だ。',
      instruction: 'Một yếu tố có thể cần thiết hoặc có giá trị, trong khi chỉ dựa vào nó là chưa đủ. Giới hạn không đồng nghĩa với phủ định hoàn toàn.',
      passage: '経験は仕事を進めるうえで重要だ。ただし、経験だけに頼らず、新しい知識も取り入れる必要がある。',
      prompt: '筆者の考えに合っているのはどれか。',
      choices: ['経験に頼ってはいけない。','経験があれば、新しい知識は必要ない。','経験を生かしながら、新しい知識も取り入れるべきだ。'],
      answer: 2,
      feedback: ['だけ bác việc chỉ dựa vào kinh nghiệm, trong khi câu đầu vẫn công nhận vai trò của kinh nghiệm.', 'も thêm kiến thức mới vào kinh nghiệm sẵn có; phương án bỏ yêu cầu đó.', 'Đúng. Giữ giá trị của kinh nghiệm và bổ sung kiến thức mới.'],
    },
  },
  "n1-2026-07-q46": {
    "protocol": [
      "Nhận diện câu hỏi về cách tác giả giải thích cử động của trẻ.",
      "Tách hiện tượng quan sát được khỏi chức năng của phản ứng.",
      "Đánh dấu câu nêu tính bẩm sinh và câu rút kết luận.",
      "Theo dõi tín hiệu làm người chăm sóc phản ứng, đúng chiều.",
      "Phân biệt ví dụ ở động vật, tiếng khóc và nét mặt.",
      "Nối quan sát với cách giải thích mà tác giả đề xuất.",
      "Loại phương án đảo chiều, mở rộng quá mức hoặc thêm ý.",
      "Đối chiếu lựa chọn với mức dè dặt ở cuối bài."
    ],
    "initial": {
      "units": [
        "L6.05"
      ],
      "instruction": "Xác định đối tượng và phạm vi câu hỏi trước khi đọc.",
      "quiz": {
        "prompt": "設問は何を求めていますか。",
        "choices": [
          "Vì sao chim non phát tiếng kêu cao?",
          "Đoạn văn nói gì về cử động như nét mặt của trẻ?",
          "Tác giả đánh giá thế nào về cách chăm trẻ?"
        ],
        "answer": 1,
        "feedback": [
          "Chim non có thể là một ví dụ bên trong bài.",
          "Đúng. Trọng tâm là điều tác giả nói về cử động của trẻ.",
          "Câu hỏi không hỏi cách nuôi trẻ."
        ]
      }
    },
    "sequential": {
      "units": [
        "L1.01",
        "L1.02"
      ],
      "cues": [
        [
          "は đưa trẻ sơ sinh lên làm chủ đề; hãy đợi nhận định.",
          "ための báo hiệu mục đích đang bổ nghĩa cho danh từ phía sau.",
          "を đánh dấu đối tượng; hãy chờ động từ chi phối 反応.",
          "生得的に đặt việc có phản ứng vào khung bẩm sinh; đừng mở rộng sang mọi cử động."
        ],
        [
          "に対して nêu tín hiệu làm mốc; hãy tìm chủ thể đáp lại.",
          "は đưa chim bố mẹ vào vai chủ đề của phần đáp lại.",
          "反応する hoàn tất quan hệ; phân biệt tín hiệu với bên phản ứng."
        ],
        [
          "でも mở ví dụ tương ứng ở người; chưa biết tín hiệu cụ thể.",
          "は lấy tiếng khóc làm điểm xuất phát; chờ tác động của nó.",
          "を動かす cho biết tác động hướng tới cha mẹ; đọc đúng chiều."
        ],
        [
          "からみて đặt góc nhìn ở người lớn; chờ điều họ quan sát.",
          "見える nói về vẻ ngoài; hãy chờ danh từ được mô tả.",
          "反応は xác lập chủ đề là phản ứng cơ mặt.",
          "と思わせる diễn tả phản ứng ở người lớn; と cuối cụm còn chờ động từ dẫn nhận định.",
          "考えられている đánh dấu cách lý giải; tránh đọc như bằng chứng trực tiếp về cảm xúc."
        ],
        [
          "これら hồi chỉ nhiều quan sát; から báo hiệu bước suy luận.",
          "は nêu phạm vi kết luận là những cử động như nét mặt.",
          "関係なく tách cách giải thích khỏi cảm xúc; chờ chức năng được nêu.",
          "ための xác định chức năng thích nghi; であり còn nối tiếp.",
          "先立つ đặt trật tự trước–sau; と báo còn lời đánh giá về nhận định.",
          "てもよいであろう cho phép cách hiểu có cơ sở; giữ nguyên mức dè dặt."
        ]
      ]
    },
    "syntax": [
      {
        "sentence": 1,
        "anchor": "周囲の人を自分にひきつけるための",
        "units": [
          "L1.04"
        ],
        "prompt": "ための は何を修飾しますか。",
        "choices": [
          "赤ちゃん",
          "反応"
        ],
        "answer": 1,
        "feedback": [
          "赤ちゃんは là chủ đề.",
          "ための đứng trước và bổ nghĩa cho 反応."
        ]
      },
      {
        "sentence": 2,
        "anchor": "親鳥は",
        "units": [
          "L1.03"
        ],
        "prompt": "反応する の主体はどれですか。",
        "choices": [
          "親鳥",
          "ひよこ"
        ],
        "answer": 0,
        "feedback": [
          "親鳥 đáp lại tín hiệu.",
          "ひよこ phát tín hiệu ở phần に対して."
        ]
      },
      {
        "sentence": 3,
        "anchor": "親を動かす",
        "units": [
          "L1.03"
        ],
        "prompt": "動かす の対象はどれですか。",
        "choices": [
          "泣き声",
          "親"
        ],
        "answer": 1,
        "feedback": [
          "泣き声 là tác nhân được nêu bằng は.",
          "親 mang を và là đối tượng chịu tác động."
        ]
      },
      {
        "sentence": 4,
        "anchor": "微笑と見える",
        "units": [
          "L1.04"
        ],
        "prompt": "微笑と見える が説明するのはどれですか。",
        "choices": [
          "顔面筋肉の反応",
          "大人の気持ち"
        ],
        "answer": 0,
        "feedback": [
          "Đây là vẻ ngoài của phản ứng cơ mặt.",
          "Góc nhìn của người lớn không phải đối tượng được cụm này bổ nghĩa."
        ]
      },
      {
        "sentence": 5,
        "anchor": "考えてもよいであろう",
        "units": [
          "L1.06"
        ],
        "prompt": "文末はどの程度の確かさを示しますか。",
        "choices": [
          "例外のない断定",
          "根拠のある見方の提示"
        ],
        "answer": 1,
        "feedback": [
          "てもよいであろう không khẳng định tuyệt đối.",
          "Tác giả cho rằng có thể hiểu theo hướng này."
        ]
      }
    ],
    "thinking": [
      {
        "sentence": 1,
        "anchor": "ひきつけるための",
        "units": [
          "L4.07"
        ],
        "operators": [],
        "text": "Câu mở đặt vấn đề về chức năng thu hút người xung quanh của phản ứng bẩm sinh."
      },
      {
        "sentence": 2,
        "anchor": "敏感に反応する",
        "units": [
          "L5.05"
        ],
        "operators": [
          "結果"
        ],
        "text": "Tiếng kêu của gà con và phản ứng của chim bố mẹ minh họa quan hệ tín hiệu–đáp lại."
      },
      {
        "sentence": 3,
        "anchor": "親を動かす",
        "units": [
          "L2.04"
        ],
        "operators": [
          "結果"
        ],
        "text": "Ở người, tiếng khóc của trẻ tác động đến cha mẹ."
      },
      {
        "sentence": 4,
        "anchor": "微笑と見える",
        "units": [
          "L4.07",
          "L5.05"
        ],
        "operators": [
          "添加"
        ],
        "text": "Bổ sung ví dụ nét mặt trông như cười qua góc nhìn người lớn."
      },
      {
        "sentence": 5,
        "anchor": "これらの事実から",
        "units": [
          "L2.05",
          "L4.07",
          "L6.05"
        ],
        "operators": [
          "抽象化"
        ],
        "text": "Từ các ví dụ, tác giả đề xuất cách hiểu về chức năng thích nghi và thứ tự so với cảm xúc."
      }
    ],
    "overview": {
      "labels": [
        "主題",
        "動物の例",
        "人の例",
        "表情の例",
        "結論"
      ],
      "summaries": [
        "Câu mở đặt vấn đề về chức năng thu hút người xung quanh của phản ứng bẩm sinh.",
        "Tiếng kêu của gà con và phản ứng của chim bố mẹ minh họa quan hệ tín hiệu–đáp lại.",
        "Ở người, tiếng khóc của trẻ tác động đến cha mẹ.",
        "Bổ sung ví dụ nét mặt trông như cười qua góc nhìn người lớn.",
        "Từ các ví dụ, tác giả đề xuất cách hiểu về chức năng thích nghi và thứ tự so với cảm xúc."
      ],
      "transitions": [
        "例示",
        "人間でも",
        "また",
        "これらの事実から"
      ],
      "scopeNote": "Các trường hợp cụ thể làm cơ sở cho nhận định cuối bài; kết luận vẫn mang tính đề xuất."
    },
    "author": {
      "prompt": "第4文は観察と説明をどう区別していますか。",
      "choices": [
        "Nét mặt trông như cười; chức năng là cách giải thích về tác động lên người lớn.",
        "Nhìn giống nụ cười chứng minh trẻ đang vui.",
        "Tác giả quan sát trực tiếp cảm xúc của trẻ."
      ],
      "answer": 0,
      "feedback": [
        "Đúng. 外見 và cách lý giải có vai trò khác nhau.",
        "見える chỉ nói về vẻ ngoài.",
        "Câu trình bày cách lý giải, không đo cảm xúc."
      ]
    },
    "nagare": {
      "prompt": "本文全体の流れはどれですか。",
      "choices": [
        "L3.02",
        "L3.01",
        "L3.04"
      ],
      "answer": 1,
      "feedback": [
        "Không có lập luận bác bỏ một quan niệm mở bài.",
        "Đúng. Nêu chủ đề, đưa ví dụ rồi tổng hợp dè dặt.",
        "Đoạn có các quan hệ nguyên nhân–kết quả cục bộ, nhưng mạch toàn bài đi từ chủ đề qua ví dụ đến kết luận."
      ]
    },
    "evidence": {
      "core": [
        1,
        5
      ],
      "roles": [
        "Nêu rõ cơ sở cho tính bẩm sinh.",
        "Ví dụ đối chiếu ở động vật.",
        "Ví dụ về tiếng khóc ở người.",
        "Ví dụ phản ứng cơ mặt; hỗ trợ suy luận.",
        "Nêu trực tiếp chức năng thích nghi và quan hệ với cảm xúc."
      ]
    },
    "transfer": {
      "rule": "観察された動きと、その働きを区別する。",
      "instruction": "Xác định tín hiệu, đối tượng đáp lại và chức năng được nêu.",
      "passage": "巣のひなが鳴くと、親鳥が近づく。この声には親鳥を呼び寄せる働きがあると考えられる。",
      "units": [
        "L4.07",
        "L2.04"
      ],
      "prompt": "観察と説明を正しく分けたのはどれですか。",
      "choices": [
        "親鳥が来るからひなが鳴く。",
        "鳴き声はひなの喜びを証明する。",
        "声が先にあり、親鳥を呼ぶ働きが考えられる。"
      ],
      "answer": 2,
      "feedback": [
        "Đảo thứ tự và quan hệ được nêu.",
        "Văn bản không xác nhận cảm xúc.",
        "Đúng. Phân biệt phản ứng quan sát được và chức năng được đề xuất."
      ]
    }
  },
  "n1-2026-07-q47": {
    "protocol": [
      "Xác định câu hỏi nhắm tới điểm nghịch lý.",
      "Đọc định nghĩa 孤独力 từ cách tác giả chỉ về câu trước.",
      "Đánh dấu câu nêu nghịch lý và câu giải thích cơ chế.",
      "Tách việc không a dua khỏi điều kiện nuôi dưỡng năng lực.",
      "Theo dõi mô tả, định nghĩa, nghịch lý rồi hệ quả.",
      "Nối việc được chấp nhận với khả năng lắng nghe mình.",
      "Chọn cách diễn đạt giữ cả tự chủ lẫn quan hệ nâng đỡ.",
      "Kiểm tra phương án qua こそ và はじめて."
    ],
    "initial": {
      "units": [
        "L6.02"
      ],
      "instruction": "Tìm điều cần giải thích trong cụm được đề trích dẫn.",
      "quiz": {
        "prompt": "設問が求めているのはどれですか。",
        "choices": [
          "Giải thích vì sao điều được gọi là nghịch lý lại có vẻ mâu thuẫn.",
          "Kể một ví dụ về cách sinh hoạt khi ở một mình.",
          "Tìm từ gần nghĩa với 逆説的 ngoài đoạn văn."
        ],
        "answer": 0,
        "feedback": [
          "Đúng. Cần xác định hai mặt tưởng như trái nhau trong bài.",
          "Đề không hỏi ví dụ sinh hoạt.",
          "Cần giải thích theo mạch bài, không chỉ tra từ."
        ]
      }
    },
    "sequential": {
      "units": [
        "L1.01",
        "L1.02"
      ],
      "cues": [
        [
          "せず nêu hành động không làm trong cách sống được mô tả; đừng coi là giả định.",
          "になり nối một bước tiếp theo; chưa nên kết luận về mọi quan hệ xã hội.",
          "て giữ mạch hành động, chuyển chú ý vào tiếng lòng mình.",
          "ていく trình bày việc dần tìm lối sống; gom các hành động thành một mô tả."
        ],
        [
          "とは báo hiệu định nghĩa; tìm phần giải thích sau dấu phẩy.",
          "そういう hồi chỉ mô tả trước; đọc định nghĩa qua các hành động vừa gặp."
        ],
        [
          "逆説的なところ đặt điểm nghịch lý làm chủ đề; chờ nội dung cụ thể.",
          "その基礎が đặt nền tảng của năng lực làm chủ thể; chờ vị ngữ.",
          "こそ nhấn vào môi trường quan hệ đã đọc; chưa gán chức năng giả định.",
          "養われていく hoàn tất quan hệ; ところにあります chỉ điểm nghịch lý nằm ở đâu."
        ],
        [
          "中で mở bối cảnh, nhận diện kiểu người được mệnh đề bổ nghĩa mô tả.",
          "はじめて nhấn vào điều chỉ có thể thực hiện trong bối cảnh ấy; chờ vị ngữ.",
          "なれる chỉ khả năng trở nên thành thật với tiếng lòng; đây là mắt xích giải thích."
        ],
        [
          "て nối lắng nghe với hành động sau; xét quan hệ giữa hai thao tác.",
          "のです giải thích kết quả bồi đắp năng lực, khép lại chuỗi lập luận."
        ]
      ]
    },
    "syntax": [
      {
        "sentence": 1,
        "anchor": "迎合した（注）りせず",
        "units": [
          "L1.03"
        ],
        "prompt": "せず はどんな関係を表しますか。",
        "choices": [
          "もし迎合しなければという仮定",
          "迎合しないまま続く行為"
        ],
        "answer": 1,
        "feedback": [
          "Không có cấu trúc ～ば hay ～なら.",
          "Đúng. Phủ định hành động a dua trong cách thực hiện chuỗi hành động."
        ]
      },
      {
        "sentence": 2,
        "anchor": "そういう能力です",
        "units": [
          "L1.02"
        ],
        "prompt": "そういう は何を指しますか。",
        "choices": [
          "直前に描いた生き方の見つけ方",
          "特定の他者の性格"
        ],
        "answer": 0,
        "feedback": [
          "Đúng. そういう nối lại với câu trước.",
          "Đoạn này chưa giới thiệu kiểu người khác."
        ]
      },
      {
        "sentence": 3,
        "anchor": "関係の中でこそ",
        "units": [
          "L1.06"
        ],
        "prompt": "こそ が強調するのはどれですか。",
        "choices": [
          "基礎が育つ関係の中",
          "他者の意見に合わせる必要"
        ],
        "answer": 0,
        "feedback": [
          "Đúng. こそ tập trung vào hoàn cảnh nuôi dưỡng nền tảng.",
          "Tác giả không đưa a dua thành điều kiện."
        ]
      },
      {
        "sentence": 4,
        "anchor": "はじめて人は",
        "units": [
          "L1.06"
        ],
        "prompt": "はじめて の働きはどれですか。",
        "choices": [
          "人生の最初の日を示す",
          "先の状況でようやく可能になることを示す"
        ],
        "answer": 1,
        "feedback": [
          "Đây không phải mốc thời gian theo lịch.",
          "Đúng. Nó nối hoàn cảnh được chấp nhận với khả năng trở nên thành thật."
        ]
      },
      {
        "sentence": 5,
        "anchor": "孤独力を育んでいく",
        "units": [
          "L1.03"
        ],
        "prompt": "聴いて の後に続く主要な行為はどれですか。",
        "choices": [
          "孤独力を育む",
          "他者から離れ続ける"
        ],
        "answer": 0,
        "feedback": [
          "育んでいく là vị ngữ chính của phần sau.",
          "Không có yêu cầu tránh xa người khác liên tục."
        ]
      }
    ],
    "thinking": [
      {
        "sentence": 1,
        "anchor": "自分の生き方を",
        "units": [
          "L2.02"
        ],
        "operators": [],
        "text": "Câu mở mô tả việc tìm lối sống theo tiếng lòng, cung cấp nội dung cho định nghĩa."
      },
      {
        "sentence": 2,
        "anchor": "孤独力とは",
        "units": [
          "L4.03",
          "L6.02"
        ],
        "operators": [
          "定義"
        ],
        "text": "Tác giả gọi năng lực vừa mô tả là 孤独力."
      },
      {
        "sentence": 3,
        "anchor": "逆説的なところ",
        "units": [
          "L2.01",
          "L4.03"
        ],
        "operators": [
          "対比"
        ],
        "text": "Đưa ra nghịch lý: nền tảng của năng lực tự chủ được bồi đắp trong quan hệ chấp nhận mình."
      },
      {
        "sentence": 4,
        "anchor": "はじめて人は",
        "units": [
          "L4.03"
        ],
        "operators": [],
        "text": "Giải thích cầu nối: sự chấp nhận giúp người ta thành thật với tiếng lòng."
      },
      {
        "sentence": 5,
        "anchor": "孤独力を育んでいく",
        "units": [
          "L2.02"
        ],
        "operators": [],
        "text": "Nghe được tiếng lòng giúp tiếp tục bồi đắp năng lực vừa định nghĩa."
      }
    ],
    "overview": {
      "labels": [
        "行動の描写",
        "定義",
        "逆説",
        "仕組み",
        "帰結"
      ],
      "summaries": [
        "Câu mở mô tả việc tìm lối sống theo tiếng lòng, cung cấp nội dung cho định nghĩa.",
        "Tác giả gọi năng lực vừa mô tả là 孤独力.",
        "Đưa ra nghịch lý: nền tảng của năng lực tự chủ được bồi đắp trong quan hệ chấp nhận mình.",
        "Giải thích cầu nối: sự chấp nhận giúp người ta thành thật với tiếng lòng.",
        "Nghe được tiếng lòng giúp tiếp tục bồi đắp năng lực vừa định nghĩa."
      ],
      "transitions": [
        "定義",
        "そして",
        "仕組み",
        "帰結"
      ],
      "scopeNote": "Nghịch lý nằm ở điều nuôi dưỡng khả năng sống tự chủ; đoạn văn không đặt ra một định nghĩa thông thường để bác bỏ."
    },
    "author": {
      "prompt": "孤独力の説明で、逆説を成り立たせる組み合わせはどれですか。",
      "choices": [
        "Tự chủ nghĩa là không bao giờ cần người khác.",
        "Tìm lối sống của mình và được người khác chấp nhận có thể hỗ trợ nhau.",
        "Quan hệ giúp ta quen với việc làm theo ý người khác."
      ],
      "answer": 1,
      "feedback": [
        "Cách nói tuyệt đối loại mất điều kiện nuôi dưỡng được nêu.",
        "Đúng. Sự chấp nhận có thể giúp mình nghe tiếng lòng và tự chọn cách sống.",
        "A dua là hành động được phủ định ở câu đầu."
      ]
    },
    "nagare": {
      "prompt": "本文全体の流れはどれですか。",
      "choices": [
        "L3.01",
        "L3.02",
        "L3.04"
      ],
      "answer": 0,
      "feedback": [
        "Đúng. Mô tả và định nghĩa chủ đề, giải thích nghịch lý rồi nêu kết quả.",
        "Không mở bằng một định nghĩa thông thường rồi bác bỏ.",
        "Quan hệ nuôi dưỡng chỉ là một phần của lời giải thích cho khái niệm đã định nghĩa."
      ]
    },
    "evidence": {
      "core": [
        3,
        4
      ],
      "roles": [
        "Mô tả năng lực tự chủ; làm nền cho định nghĩa.",
        "Đặt tên cho năng lực mô tả ở câu 1.",
        "Nêu trực tiếp hai mặt của nghịch lý.",
        "Giải thích vì sao sự chấp nhận có thể nuôi dưỡng tự chủ.",
        "Khép lại cơ chế bằng việc bồi đắp năng lực."
      ]
    },
    "transfer": {
      "rule": "自立を支える関係もある。",
      "instruction": "Tách năng lực tự quyết khỏi những điều giúp năng lực đó phát triển.",
      "passage": "自分で進路を決める力は、反対されずに迷いを話せる相手がいると、かえって育ちやすい。",
      "units": [
        "L4.03",
        "L2.01"
      ],
      "prompt": "この文の逆説に合うのはどれですか。",
      "choices": [
        "相手に進路を決めてもらうと自立できる。",
        "話せる相手がいることが、自分で決める力を支える。",
        "自分で決めるには、迷いを誰にも話してはいけない。"
      ],
      "answer": 1,
      "feedback": [
        "Người quyết định vẫn là bản thân.",
        "Đúng. Có người lắng nghe tạo điều kiện cho tự quyết.",
        "Trái với điều kiện được nêu trong câu."
      ]
    }
  },
  "n1-2026-07-q48": {
    "protocol": [
      "Xác định câu hỏi về quan điểm tác giả.",
      "Nhận diện tiêu chí khen chê được nhắc ở đầu bài.",
      "Tìm bước phản biện và nhận định cuối đoạn.",
      "Giữ điều kiện としたら và sắc thái dè dặt của ようにも思う.",
      "Phân biệt tiếng nói thông thường với lập luận của tác giả.",
      "Xem kết luận đang chất vấn điều gì ở quan niệm ban đầu.",
      "Loại lựa chọn đánh đồng không bắt buộc với bị cấm.",
      "Kiểm tra đáp án không biến một lý do thành nguyên nhân duy nhất."
    ],
    "initial": {
      "units": [
        "L6.06"
      ],
      "instruction": "Theo dõi ai nói gì: cách khen chê được thuật lại có thể khác với nhận định tác giả.",
      "quiz": {
        "prompt": "設問で区別すべきものはどれですか。",
        "choices": [
          "Hai từ đồng nghĩa chỉ hình ảnh.",
          "Lời khuyên về cách làm phim.",
          "Quan niệm được nhắc đến và lập trường thực sự của tác giả."
        ],
        "answer": 2,
        "feedback": [
          "Đề không hỏi từ đồng nghĩa.",
          "Phim có thể xuất hiện trong lập luận, nhưng không phải chủ đề hỏi.",
          "Đúng. Cần xác định đúng người giữ quan điểm."
        ]
      }
    },
    "sequential": {
      "units": [
        "L1.01",
        "L1.02"
      ],
      "cues": [
        [
          "ときに đặt bối cảnh khen tiểu thuyết; chờ cách diễn đạt.",
          "Dấu ngoặc báo lời được dẫn; chưa quy lời ấy cho tác giả.",
          "ことがある nêu một cách nói đôi khi dùng; không biến thành quy tắc."
        ],
        [
          "逆に báo mặt đối lập với lời khen trước; chờ tiêu chí được đảo lại.",
          "というのが danh hóa lời được dẫn; chờ chức năng của cách nói ấy.",
          "こともある thêm một trường hợp sử dụng, vẫn đang mô tả cách nói."
        ],
        [
          "しかし đổi hướng từ nhận xét thông thường; 小説が mở mệnh đề chưa hoàn chỉnh.",
          "ながら nối hình dung với hành động đi cùng; chờ vị ngữ.",
          "としたら đặt toàn bộ cách đọc trước đó vào giả định; chờ hệ quả.",
          "ほうが nêu vế được ưu tiên trong giả định; không tách khỏi điều kiện."
        ],
        [
          "なければならない nằm trong cụm với だけ; theo dõi phần tăng thêm do phải chuyển đổi.",
          "面倒 nêu sự bất tiện, hãy chờ cách tác giả đóng khung kết luận.",
          "ということになる trả nhận định về hệ quả của giả định trước."
        ],
        [
          "ひとつ giới hạn phát biểu ở một lý do, chờ nội dung.",
          "思い込み gọi cách đọc được dẫn là một niềm tin mặc định; に chờ vị ngữ.",
          "ようにも思う giữ kết luận ở mức suy đoán; không nâng lên thành nguyên nhân duy nhất."
        ]
      ]
    },
    "syntax": [
      {
        "sentence": 1,
        "anchor": "という言い方がされることがある",
        "units": [
          "L1.06"
        ],
        "prompt": "ことがある は何を示しますか。",
        "choices": [
          "いつも守るべき基準",
          "時に使われる表現"
        ],
        "answer": 1,
        "feedback": [
          "Không có nghĩa bắt buộc hay luôn luôn.",
          "Đúng. Tác giả đang thuật lại cách khen có khi được dùng."
        ]
      },
      {
        "sentence": 2,
        "anchor": "けなし言葉として",
        "units": [
          "L1.03"
        ],
        "prompt": "として は何を示しますか。",
        "choices": [
          "表現が果たす役割",
          "小説から離れる条件"
        ],
        "answer": 0,
        "feedback": [
          "Đúng. Cụm chỉ vai trò như lời chê.",
          "Đây chưa phải nhận định về 小説離れ."
        ]
      },
      {
        "sentence": 3,
        "anchor": "読むものだとしたら",
        "units": [
          "L1.06"
        ],
        "prompt": "としたら の範囲に入るのはどれですか。",
        "choices": [
          "最初から映像のほうがいい",
          "映像を思い浮かべながら読むものだ"
        ],
        "answer": 1,
        "feedback": [
          "Đây là hệ quả được đưa ra sau giả định.",
          "Đúng. Cách đọc được đặt trong mệnh đề giả định."
        ]
      },
      {
        "sentence": 4,
        "anchor": "変換しなければならないだけ",
        "units": [
          "L1.03"
        ],
        "prompt": "だけ はここで何を加えますか。",
        "choices": [
          "変換の分だけ増える面倒さ",
          "独立した新しい仮定"
        ],
        "answer": 0,
        "feedback": [
          "Đúng. Chuyển đổi làm tăng phần bất tiện tương ứng.",
          "Điều kiện chính nằm tại としたら ở câu trước."
        ]
      },
      {
        "sentence": 5,
        "anchor": "あるようにも思う",
        "units": [
          "L1.06"
        ],
        "prompt": "文末とひとつを合わせると、どんな主張になりますか。",
        "choices": [
          "唯一の原因を断定する",
          "原因の一つかもしれないと述べる"
        ],
        "answer": 1,
        "feedback": [
          "ひとつ giới hạn số nguyên nhân được đề cập.",
          "Đúng. Tác giả chỉ nêu một khả năng."
        ]
      }
    ],
    "thinking": [
      {
        "sentence": 1,
        "anchor": "という言い方",
        "units": [
          "L4.01",
          "L4.06"
        ],
        "operators": [],
        "text": "Lời khen thông thường dùng khả năng hình dung cảnh làm tiêu chí."
      },
      {
        "sentence": 2,
        "anchor": "けなし言葉として",
        "units": [
          "L4.01",
          "L4.06"
        ],
        "operators": [],
        "text": "Cách chê ở chiều ngược lại vẫn dựa trên cùng tiêu chí."
      },
      {
        "sentence": 3,
        "anchor": "しかし",
        "units": [
          "L4.04",
          "L2.09"
        ],
        "operators": [
          "逆接",
          "条件"
        ],
        "text": "Tác giả thử giả định tiêu chí ấy là bản chất của việc đọc và so với xem hình ảnh trực tiếp."
      },
      {
        "sentence": 4,
        "anchor": "ということになる",
        "units": [
          "L2.09"
        ],
        "operators": [
          "条件"
        ],
        "text": "Nếu chấp nhận giả định, việc chuyển chữ thành hình sẽ chỉ tăng bất tiện."
      },
      {
        "sentence": 5,
        "anchor": "あるようにも思う",
        "units": [
          "L5.06",
          "L6.06"
        ],
        "operators": [],
        "text": "Tác giả cho rằng sự mặc định này có thể là một lý do khiến người ta xa tiểu thuyết."
      }
    ],
    "overview": {
      "labels": [
        "一般的な称賛",
        "一般的な批判",
        "仮定による問い直し",
        "仮定の帰結",
        "筆者の見方"
      ],
      "summaries": [
        "Lời khen thông thường dùng khả năng hình dung cảnh làm tiêu chí.",
        "Cách chê ở chiều ngược lại vẫn dựa trên cùng tiêu chí.",
        "Tác giả thử giả định tiêu chí ấy là bản chất của việc đọc và so với xem hình ảnh trực tiếp.",
        "Nếu chấp nhận giả định, việc chuyển chữ thành hình sẽ chỉ tăng bất tiện.",
        "Tác giả cho rằng sự mặc định này có thể là một lý do khiến người ta xa tiểu thuyết."
      ],
      "transitions": [
        "逆に",
        "しかし",
        "仮定の帰結",
        "理由のひとつ"
      ],
      "scopeNote": "Câu 3–4 kiểm tra hệ quả của một giả định; câu 5 nêu quan điểm tác giả. Bài không cấm việc hình dung cảnh."
    },
    "author": {
      "prompt": "筆者は、情景を思い浮かべることをどう扱っていますか。",
      "choices": [
        "Tán thành tiêu chí ấy như một yêu cầu bắt buộc.",
        "Phản đối mọi việc hình dung cảnh.",
        "Chất vấn quan niệm cho rằng đọc tiểu thuyết nhất thiết phải hình dung cảnh."
      ],
      "answer": 2,
      "feedback": [
        "Cách khen chê đầu đoạn được thuật lại.",
        "Đoạn văn không cấm cách đọc này.",
        "Đúng. Đối tượng bị chất vấn là sự mặc định."
      ]
    },
    "nagare": {
      "prompt": "本文全体の流れはどれですか。",
      "choices": [
        "L3.03",
        "L3.01",
        "L3.02"
      ],
      "answer": 2,
      "feedback": [
        "Tác giả nêu một lý do có thể khiến người ta xa tiểu thuyết, không đề xuất biện pháp khắc phục.",
        "Cách đọc quen thuộc được đưa ra để chất vấn, không chỉ để minh họa.",
        "Đúng. Từ quan niệm quen thuộc sang kiểm tra hệ quả và nêu lập trường."
      ]
    },
    "evidence": {
      "core": [
        3,
        5
      ],
      "roles": [
        "Giới thiệu tiêu chí khen phổ biến.",
        "Cho thấy cách chê vẫn dựa trên tiêu chí ấy.",
        "Đặt quan niệm vào giả định, bộc lộ sự bất hợp lý nếu coi là tất yếu.",
        "Nối và cụ thể hóa hệ quả của giả định.",
        "Chỉ rõ tác giả hoài nghi sự mặc định ấy và nêu hệ quả có thể có."
      ]
    },
    "transfer": {
      "rule": "必要ではないことと、してはいけないことは違う。",
      "instruction": "Xác định ai nêu quy tắc và điều người viết thật sự phản đối.",
      "passage": "勉強には毎回きれいなノートが必要だと言われる。しかし、ノートを取ること自体に問題があるのではない。それを必須だと思うと、勉強を始めにくくなることもある。",
      "units": [
        "L4.04",
        "L4.06"
      ],
      "prompt": "筆者の考えに合うのはどれですか。",
      "choices": [
        "勉強するときにノートを取ってはいけない。",
        "きれいなノートが必須だと思い込むと、勉強を始めにくくなることがある。",
        "筆者は、きれいなノートを作ることが勉強の条件だと考えている。"
      ],
      "answer": 1,
      "feedback": [
        "Tác giả chỉ rõ bản thân việc ghi chép không có vấn đề.",
        "Đúng. Hệ quả được gắn với việc coi đó là bắt buộc.",
        "Đây là ý kiến được thuật lại, không phải lập trường tác giả."
      ]
    }
  }
}
