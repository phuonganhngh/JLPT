// Original lessons for the five previously uncovered N1 domains.
// Every target term occurs in the verified Revision 3 vocabulary reference catalog.
export const n1TopicLessons = [
  {
    id:'digital-campaign-analysis', title:'Đánh giá chiến dịch quảng cáo số',
    description:'Đọc dữ liệu truy cập và phân phối nội dung trước khi quyết định điều chỉnh chiến dịch.',
    words:['アクセス','データ','集計','閲覧','配信','拡散','検索','広告'],
    patterns:['N を踏まえて','N いかんでは'],
    drill:{instruction:'Chọn mẫu nêu căn cứ phân tích.',prompt:'閲覧データの集計結果（　）、広告の配信方法を見直した。',options:['を踏まえて','ならでは','を皮切りに'],answer:0,target:'N を踏まえて',explanation:'Dữ liệu đã được tổng hợp làm căn cứ để rà soát phương thức quảng cáo.'},
    practice:{promptVi:'Dựa vào số liệu truy cập và lượt xem, chúng tôi xem xét lại phương thức phân phối quảng cáo.',promptEn:'Based on access and viewing data, we reviewed how the advertisements were distributed.',example:'アクセス数と閲覧データを踏まえて、広告の配信方法を見直した。',targets:['アクセス','閲覧','データ','広告','配信','N を踏まえて']},
    journey:{id:'process',title:'Quy trình',layout:'chain',links:['Tổng hợp dữ liệu','Đưa ra quyết định'],nodes:[
      {id:'measure',role:'Phân tích',jp:'アクセス数と閲覧数を集計する',kana:'アクセスすうとえつらんすうをしゅうけいする',en:'Compile access and view counts',vi:'Tổng hợp số truy cập và lượt xem',words:['アクセス','閲覧','集計']},
      {id:'diagnose',role:'Phân tích',jp:'検索と拡散のデータを確認する',kana:'けんさくとかくさんのデータをかくにんする',en:'Review search and sharing data',vi:'Xem dữ liệu tìm kiếm và lan truyền',words:['検索','拡散','データ']},
      {id:'revise',role:'Quyết định',jp:'広告の配信方法を見直す',kana:'こうこくのはいしんほうほうをみなおす',en:'Review advertisement distribution',vi:'Rà soát cách phân phối quảng cáo',words:['広告','配信']}
    ],summary:['検索・拡散のデータを踏まえて広告配信を見直す。集計結果いかんでは、配信先を変更することもある。','Review ad distribution based on search and sharing data. Depending on the results, the target audience may change.','Rà soát quảng cáo dựa vào dữ liệu tìm kiếm và lan truyền. Tùy kết quả tổng hợp, có thể thay đổi đối tượng phân phối.']}
  },
  {
    id:'labor-contract-review',title:'Rà soát quy định và hợp đồng lao động',
    description:'Đối chiếu hợp đồng, quy định và nghĩa vụ trước khi xem xét biện pháp xử lý.',
    words:['雇用','契約','解雇','義務','規定','違反','措置','賃金'],
    patterns:['〜に先立ち','N を踏まえて'],
    drill:{instruction:'Chọn mẫu chỉ việc cần chuẩn bị trước.',prompt:'雇用契約の見直し（　）、賃金や勤務条件に関する規定を確認した。',options:['ならでは','に先立ち','をよそに'],answer:1,target:'〜に先立ち',explanation:'Việc kiểm tra quy định là bước chuẩn bị trước khi rà soát hợp đồng.'},
    practice:{promptVi:'Trước khi xem xét biện pháp liên quan đến vi phạm, chúng tôi xác nhận nghĩa vụ được quy định trong hợp đồng lao động.',promptEn:'Before considering measures concerning a breach, we checked the obligations stipulated in the employment contract.',example:'違反への措置を検討するに先立ち、雇用契約に定められた義務を確認した。',targets:['違反','措置','雇用','契約','義務','〜に先立ち']},
    journey:{id:'process',title:'Quy trình',layout:'chain',links:['確認','検討'],nodes:[
      {id:'contract',role:'Chuẩn bị',jp:'雇用契約と賃金を確認する',kana:'こようけいやくとちんぎんをかくにんする',en:'Check employment contracts and wages',vi:'Kiểm tra hợp đồng lao động và tiền lương',words:['雇用','契約','賃金']},
      {id:'rules',role:'Phân tích',jp:'規定と義務、違反の有無を確認する',kana:'きていとぎむ、いはんのうむをかくにんする',en:'Check rules, obligations and possible breaches',vi:'Xác định quy định, nghĩa vụ và có vi phạm hay không',words:['規定','義務','違反']},
      {id:'measure',role:'Quyết định',jp:'解雇を含む措置の適否を慎重に検討する',kana:'かいこをふくむそちのてきひをしんちょうにけんとうする',en:'Carefully review whether measures including dismissal are appropriate',vi:'Cẩn trọng xem xét tính phù hợp của biện pháp, kể cả sa thải',words:['解雇','措置']}
    ],summary:['雇用契約と規定を確認し、その内容を踏まえて措置の適否を検討する。','Check the contract and applicable rules before assessing whether a measure is appropriate.','Kiểm tra hợp đồng và quy định, rồi dựa vào đó đánh giá biện pháp.']}
  },
  {
    id:'social-insurance-guidance',title:'Giải thích điều kiện bảo hiểm xã hội',
    description:'Học cách trao đổi về điều kiện tham gia, người phụ thuộc, quyền lợi và khoản đóng; xác minh với cơ quan có thẩm quyền.',
    words:['保険','被扶養者','給付','負担','徴収','免除','受給','資格'],
    patterns:['N いかんでは','N を踏まえて'],
    drill:{instruction:'Chọn mẫu nói kết quả phụ thuộc điều kiện.',prompt:'資格の確認結果（　）、追加の手続きが必要になる場合がある。',options:['いかんでは','ならでは','を皮切りに'],answer:0,target:'N いかんでは',explanation:'Việc có cần thêm thủ tục hay không có thể thay đổi tùy kết quả xác nhận tư cách.'},
    practice:{promptVi:'Dựa trên kết quả xác nhận tư cách, chúng tôi giải thích khoản đóng bảo hiểm và điều kiện nhận quyền lợi.',promptEn:'Based on the eligibility check, we explained insurance contributions and benefit eligibility.',example:'資格の確認結果を踏まえて、保険料の負担と給付の受給条件を説明した。',targets:['資格','保険','負担','給付','受給','N を踏まえて']},
    journey:{id:'process',title:'Quy trình',layout:'chain',links:['確認','説明'],nodes:[
      {id:'eligibility',role:'Chuẩn bị',jp:'被扶養者の資格を確認する',kana:'ひふようしゃのしかくをかくにんする',en:'Check dependent eligibility',vi:'Xác nhận tư cách người phụ thuộc',words:['被扶養者','資格']},
      {id:'premium',role:'Phân tích',jp:'保険料の負担、徴収、免除について調べる',kana:'ほけんりょうのふたん、ちょうしゅう、めんじょについてしらべる',en:'Check contributions, collection and exemption',vi:'Tìm hiểu đóng phí, thu phí và miễn đóng',words:['保険','負担','徴収','免除']},
      {id:'benefits',role:'Hành động',jp:'給付の受給条件を説明する',kana:'きゅうふのじゅきゅうじょうけんをせつめいする',en:'Explain benefit eligibility',vi:'Giải thích điều kiện nhận quyền lợi',words:['給付','受給']}
    ],summary:['資格と制度を確認し、保険料の負担や給付の条件を説明する。','Check eligibility and the scheme, then explain contributions and benefit conditions.','Xác nhận tư cách và chế độ, rồi giải thích mức đóng và điều kiện hưởng.']}
  },
  {
    id:'tax-document-review',title:'Chuẩn bị hồ sơ và giải thích thuế',
    description:'Sử dụng từ vựng thuế và kế toán để kiểm tra chứng từ trước khi thực hiện thủ tục.',
    words:['所得','控除','申告','税務署','領収','帳簿','経費','徴収'],
    patterns:['〜に先立ち','〜を機に'],
    drill:{instruction:'Chọn mẫu diễn tả bước chuẩn bị trước.',prompt:'申告（　）、帳簿と領収書を照合した。',options:['ならでは','に先立ち','をよそに'],answer:1,target:'〜に先立ち',explanation:'Đối chiếu sổ sách và chứng từ trước khi khai báo; を機に thiên về bước ngoặt.'},
    practice:{promptVi:'Trước khi khai báo, chúng tôi kiểm tra sổ sách, thu nhập và các khoản chi phí.',promptEn:'Prior to filing, we checked the books, income and expenses.',example:'申告に先立ち、帳簿を基に所得と経費を確認した。',targets:['申告','帳簿','所得','経費','〜に先立ち']},
    journey:{id:'process',title:'Quy trình',layout:'chain',links:['照合','確認'],nodes:[
      {id:'documents',role:'Chuẩn bị',jp:'領収書と帳簿を照合する',kana:'りょうしゅうしょとちょうぼをしょうごうする',en:'Reconcile receipts and books',vi:'Đối chiếu chứng từ và sổ sách',words:['領収','帳簿']},
      {id:'income',role:'Phân tích',jp:'所得と経費、控除の対象を確認する',kana:'しょとくとけいひ、こうじょのたいしょうをかくにんする',en:'Check income, expenses and potential deductions',vi:'Kiểm tra thu nhập, chi phí và khoản có thể khấu trừ',words:['所得','経費','控除']},
      {id:'filing',role:'Hành động',jp:'税務署に申告や徴収方法について確認する',kana:'ぜいむしょにしんこくやちょうしゅうほうほうについてかくにんする',en:'Confirm filing and collection procedures with the tax office',vi:'Xác nhận thủ tục khai báo và phương thức thu với cơ quan thuế',words:['税務署','申告','徴収']}
    ],summary:['申告に先立ち、領収書と帳簿を照合する。申告を機に、帳簿の管理方法も見直す。','Before filing, reconcile receipts and books. Use filing as an opportunity to review bookkeeping practices.','Trước khi khai báo, đối chiếu chứng từ với sổ sách. Nhân dịp khai báo, xem xét lại cách quản lý sổ sách.']}
  },
  {
    id:'mental-health-workplace',title:'Quan tâm sức khỏe tinh thần tại nơi làm việc',
    description:'Nhận biết cách diễn đạt áp lực, nghỉ ngơi và hỗ trợ trong môi trường làm việc; không đưa ra chẩn đoán.',
    words:['ストレス','心身','疲労','緊張','休養','緩和','配慮','心理'],
    patterns:['〜てからでは','N を踏まえて'],
    drill:{instruction:'Chọn mẫu chỉ việc đợi đến sau khi sự việc xảy ra có thể đã muộn.',prompt:'心身の疲労が深刻になっ（　）、対応が遅れるおそれがある。',options:['てからでは','てはならない','てまで'],answer:0,target:'〜てからでは',explanation:'Diễn tả rủi ro nếu đợi tới khi tình trạng xấu đi mới ứng phó.'},
    practice:{promptVi:'Nếu đợi đến khi mệt mỏi cả thể chất lẫn tinh thần trở nên nghiêm trọng mới xử lý thì có thể đã muộn.',promptEn:'Waiting until physical and mental fatigue becomes severe may be too late.',example:'心身の疲労が深刻になってからでは、対応が遅れるおそれがある。',targets:['心身','疲労','〜てからでは']},
    journey:{id:'process',title:'Quy trình',layout:'chain',links:['把握','配慮'],nodes:[
      {id:'recognize',role:'Phân tích',jp:'ストレスや緊張、疲労に気を配る',kana:'ストレスやきんちょう、ひろうにきをくばる',en:'Pay attention to stress, tension and fatigue',vi:'Lưu ý áp lực, căng thẳng và mệt mỏi',words:['ストレス','緊張','疲労']},
      {id:'listen',role:'Chuẩn bị',jp:'心身の状態と心理的な負担を把握する',kana:'しんしんのじょうたいとしんりてきなふたんをはあくする',en:'Understand physical and mental state and psychological burden',vi:'Nắm tình trạng thể chất, tinh thần và gánh nặng tâm lý',words:['心身','心理']},
      {id:'support',role:'Hành động',jp:'休養に配慮し、負担の緩和を図る',kana:'きゅうようにはいりょし、ふたんのかんわをはかる',en:'Support rest and seek to reduce burdens',vi:'Quan tâm việc nghỉ ngơi và tìm cách giảm gánh nặng',words:['休養','配慮','緩和']}
    ],summary:['心身の状態を踏まえて、休養に配慮し、必要な支援につなげる。','Consider the person’s physical and mental state, support rest, and connect them with appropriate support.','Dựa trên tình trạng thể chất và tinh thần, quan tâm nghỉ ngơi và kết nối hỗ trợ phù hợp.']}
  }
];

// Authored vocabulary explanations, one bilingual example and one or more collocations
// for 40 lesson slots (unique terms are checked in tests).
const collocationVi = ["truy cập trang web", "phân tích dữ liệu", "tổng hợp câu trả lời", "xem trang", "phân phối quảng cáo", "thông tin lan truyền", "tìm kiếm bằng từ khóa", "đăng quảng cáo", "duy trì việc làm", "ký hợp đồng", "xem xét tính phù hợp của việc sa thải", "thực hiện nghĩa vụ", "tuân theo quy định", "vi phạm quy định", "thực hiện biện pháp", "trả tiền lương", "tham gia bảo hiểm", "tư cách người phụ thuộc", "nhận quyền lợi", "gánh nặng tăng lên", "thu phí bảo hiểm", "thuộc diện miễn", "nhận quyền lợi", "xác nhận tư cách", "tính thu nhập", "thuộc diện khấu trừ", "khai báo thu nhập", "hỏi cơ quan thuế", "nhận tiền thanh toán", "ghi vào sổ sách", "hạch toán chi phí", "cảm thấy áp lực", "sức khỏe thể chất và tinh thần", "mệt mỏi tích tụ", "căng thẳng giảm đi", "nghỉ ngơi", "giảm gánh nặng", "cân nhắc hoàn cảnh", "gánh nặng tâm lý"];
const terms = [
 ['アクセス','access / visit','サイトにアクセスする','利用者はスマートフォンからサイトにアクセスした。','Người dùng truy cập trang web từ điện thoại thông minh.'],
 ['データ','data','データを分析する','予約データを分析して需要の傾向を把握した。','Chúng tôi phân tích dữ liệu đặt phòng để nắm xu hướng nhu cầu.'],
 ['集計','aggregation / tally','回答を集計する','アンケートの回答を集計した。','Chúng tôi tổng hợp câu trả lời khảo sát.'],
 ['閲覧','viewing / browsing','ページを閲覧する','海外からの利用者が料金ページを閲覧した。','Người dùng từ nước ngoài đã xem trang giá.'],
 ['配信','distribution / delivery','広告を配信する','対象地域を絞って広告を配信した。','Chúng tôi giới hạn khu vực mục tiêu rồi phân phối quảng cáo.'],
 ['拡散','spread / dissemination','情報が拡散する','投稿が共有され、情報が拡散した。','Bài đăng được chia sẻ và thông tin lan truyền.'],
 ['検索','search','キーワードで検索する','旅行者は地名で検索して施設を探す。','Du khách tìm cơ sở bằng cách tìm kiếm theo địa danh.'],
 ['広告','advertisement','広告を掲載する','英語の広告をウェブサイトに掲載した。','Chúng tôi đăng quảng cáo tiếng Anh trên website.'],
 ['雇用','employment','雇用を維持する','企業は雇用の維持を目指している。','Doanh nghiệp hướng tới duy trì việc làm.'],
 ['契約','contract','契約を締結する','双方は条件を確認して契約を締結した。','Hai bên xác nhận điều kiện rồi ký hợp đồng.'],
 ['解雇','dismissal','解雇の適否を検討する','担当者は解雇の適否について専門家に相談した。','Người phụ trách tham vấn chuyên gia về tính phù hợp của việc sa thải.'],
 ['義務','obligation / duty','義務を果たす','契約上の義務を確認した。','Chúng tôi xác nhận nghĩa vụ theo hợp đồng.'],
 ['規定','provision / rule','規定に従う','手続きは社内の規定に従って進めた。','Thủ tục được tiến hành theo quy định nội bộ.'],
 ['違反','violation','規定に違反する','規定に違反した可能性について調査した。','Chúng tôi điều tra khả năng có vi phạm quy định.'],
 ['措置','measure / action','措置を講じる','再発を防ぐための措置を講じた。','Chúng tôi thực hiện biện pháp phòng ngừa tái diễn.'],
 ['賃金','wages','賃金を支払う','所定の期日に賃金を支払う。','Trả tiền lương vào ngày đã quy định.'],
 ['保険','insurance','保険に加入する','加入している保険の種類を確認した。','Chúng tôi đã xác nhận loại bảo hiểm đang tham gia.'],
 ['被扶養者','dependent','被扶養者の資格','被扶養者の資格について窓口に確認した。','Tôi đã xác nhận với bộ phận phụ trách về tư cách người phụ thuộc.'],
 ['給付','benefit / provision','給付を受ける','給付を受けるための条件を調べた。','Tôi tìm hiểu các điều kiện để nhận quyền lợi.'],
 ['負担','burden / contribution','負担が増える','費用の負担について事前に説明した。','Chúng tôi giải thích trước về phần chi phí phải chịu.'],
 ['徴収','collection / levy','保険料を徴収する','保険料の徴収方法について確認した。','Tôi đã xác nhận phương thức thu phí bảo hiểm.'],
 ['免除','exemption','免除の対象となる','どのような場合に免除の対象となるかを調べた。','Tôi tìm hiểu những trường hợp có thể thuộc diện miễn.'],
 ['受給','receipt of benefits','給付を受給する','受給に必要な書類を確認した。','Tôi đã xác nhận hồ sơ cần thiết để nhận quyền lợi.'],
 ['資格','eligibility / qualification','資格を確認する','申請者の資格を確認して手続きを進めた。','Chúng tôi xác nhận tư cách người nộp đơn rồi tiến hành thủ tục.'],
 ['所得','income','所得を計算する','申告の準備として所得を計算した。','Tôi tính thu nhập để chuẩn bị khai báo.'],
 ['控除','deduction','控除の対象となる','控除の対象となるか専門家に確認した。','Tôi xác nhận với chuyên gia xem có thuộc diện khấu trừ không.'],
 ['申告','declaration / filing','所得を申告する','申告に必要な書類を準備した。','Tôi chuẩn bị hồ sơ cần thiết để khai báo.'],
 ['税務署','tax office','税務署に問い合わせる','不明な点は税務署に問い合わせた。','Tôi hỏi cơ quan thuế về những điểm chưa rõ.'],
 ['領収','receipt of payment','代金を領収する','代金を領収した際に領収書を発行した。','Khi nhận tiền thanh toán, chúng tôi đã phát hành biên nhận.'],
 ['帳簿','account books','帳簿に記録する','取引の内容を帳簿に記録した。','Chúng tôi ghi nội dung giao dịch vào sổ sách.'],
 ['経費','business expenses','経費を計上する','業務に関する経費の記録を確認した。','Tôi đã kiểm tra ghi chép chi phí liên quan đến công việc.'],
 ['ストレス','stress','ストレスを感じる','新しい環境でストレスを感じる人もいる。','Cũng có người cảm thấy áp lực trong môi trường mới.'],
 ['心身','mind and body','心身の健康','心身の健康に配慮した職場づくりを目指す。','Hướng tới xây dựng nơi làm việc quan tâm sức khỏe thể chất và tinh thần.'],
 ['疲労','fatigue','疲労がたまる','長時間の勤務で疲労がたまることもある。','Làm việc thời gian dài đôi khi gây tích tụ mệt mỏi.'],
 ['緊張','tension / nervousness','緊張がほぐれる','説明を受けて緊張が少しほぐれた。','Sau khi được giải thích, tôi bớt căng thẳng một chút.'],
 ['休養','rest','休養を取る','必要に応じて十分な休養を取ることが大切だ。','Điều quan trọng là nghỉ ngơi đầy đủ khi cần.'],
 ['緩和','alleviation','負担を緩和する','業務の分担を見直し、負担の緩和を図った。','Chúng tôi xem xét lại phân công để giảm gánh nặng.'],
 ['配慮','consideration','事情に配慮する','本人の事情に配慮して対応した。','Chúng tôi xử lý có cân nhắc hoàn cảnh của người đó.'],
 ['心理','psychology / mental state','心理的な負担','心理的な負担を感じている人の話に耳を傾けた。','Tôi lắng nghe người đang cảm thấy gánh nặng tâm lý.'],
];
export const n1TopicGlosses = Object.fromEntries(terms.map(([jp,en])=>[jp,en]));
export const n1TopicUsage = Object.fromEntries(terms.map(([jp,en,collocation,example,vi],index)=>[
  jp,{en,collocations:[{jp:collocation,vi:collocationVi[index]}],example:[example,vi]}
]));


export function enrichN1TopicVocabulary(item) {
  if (item?.kind !== 'vocabulary' || item.replacedBy) return item;
  if (!Object.hasOwn(n1TopicUsage,item.jp)) return item;
  const add = n1TopicUsage[item.jp];
  const examples = Array.isArray(item.examples) ? item.examples : [];
  const collocations = Array.isArray(item.collocations) ? item.collocations : [];
  const currentPhrases = new Set(collocations.map(c => typeof c === 'string' ? c : Array.isArray(c) ? c[0] : c?.jp));
  return {
    ...item,
    en: item.en || add.en,
    examples: examples.some(e => e?.jp === add.example[0])
      ? examples : [...examples,{jp:add.example[0],vi:add.example[1],source:'KITSUNE original topic supplement'}],
    collocations: [...collocations,...add.collocations.filter(c=>!currentPhrases.has(c.jp))],
  };
}
