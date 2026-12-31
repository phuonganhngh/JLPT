// Original, ID-specific academic review of 14 Revision 3 equivalents.
// The source catalogue and learner cards remain unchanged.
const rows = [
  ['おどおど','rụt rè, lúng túng vì thiếu tự tin','be timid / nervous',
    'Không chỉ sự e thẹn; mô tả thái độ thiếu tự tin. Dùng おどおどと hoặc おどおどする.',
    ['おどおどと答える','Trả lời một cách rụt rè.'],['面接でおどおどする','Lúng túng trong phỏng vấn.'],
    ['初めての面接でおどおどしてしまった。','Tôi đã lúng túng trong lần phỏng vấn đầu tiên.']],
  ['ぐずぐず','chần chừ, dây dưa; càu nhàu','dawdle / grumble',
    'Dùng ぐずぐずする cho việc chần chừ, hoặc lề mề; ぐずぐず文句を言う là càu nhàu. 鼻がぐずぐずする diễn tả mũi khó chịu.',
    ['ぐずぐずせずに決める','Quyết định mà không chần chừ.'],['ぐずぐず文句を言う','Càu nhàu mãi.'],
    ['ぐずぐずしていては、締め切りに間に合わない。','Nếu cứ chần chừ thì sẽ không kịp hạn chót.']],
  ['のびのび','thoải mái, tự do, không bị gò bó','freely / at ease',
    'のびのびと＋V mô tả hành động tự nhiên, không bị gò bó; のびのびする diễn tả trạng thái thư thái.',
    ['のびのびと働く','Làm việc thoải mái.'],['のびのびと過ごす','Trải qua thời gian một cách thư thái.'],
    ['社員がのびのびと意見を言える職場を目指す。','Hướng đến nơi làm việc mà nhân viên có thể thoải mái nêu ý kiến.']],
  ['ふらふら','loạng choạng, choáng váng; đi không định hướng','stagger / feel dizzy',
    'ふらふらする thường diễn tả choáng váng, thiếu vững vàng; ふらふらと歩く mô tả đi loạng choạng hoặc không có mục đích.',
    ['ふらふらと歩く','Đi loạng choạng.'],['疲れてふらふらする','Mệt đến mức choáng váng.'],
    ['寝不足で朝からふらふらしている。','Vì thiếu ngủ nên tôi choáng váng từ sáng.']],
  ['ぶらぶら','đi lang thang; nhàn rỗi; lủng lẳng','stroll / idle / dangle',
    'Có thể chỉ đi dạo không mục đích, sống không làm việc, hoặc vật treo đung đưa. Phân biệt theo chủ ngữ và ngữ cảnh.',
    ['街をぶらぶらする','Đi dạo quanh phố.'],['ぶらぶらと散歩する','Đi dạo thong thả.'],
    ['チェックインまで、温泉街をぶらぶらした。','Trong lúc chờ nhận phòng, tôi đi dạo quanh khu phố suối nước nóng.']],
  ['ぺこぺこ','đói meo; cúi đầu lia lịa, khúm núm','very hungry / bow obsequiously',
    'お腹がぺこぺこだ là bụng đói meo; ぺこぺこ頭を下げる mô tả cúi đầu lia lịa hoặc khúm núm. Không dịch riêng là “liên tục”.',
    ['お腹がぺこぺこだ','Bụng đói meo.'],['ぺこぺこ頭を下げる','Cúi đầu lia lịa.'],
    ['朝から何も食べていないので、お腹がぺこぺこだ。','Vì từ sáng chưa ăn gì nên bụng tôi đói meo.']],
  ['ちやほや','nuông chiều, tâng bốc, săn đón quá mức','pamper / flatter',
    'ちやほやする và ちやほやされる thường mang sắc thái được săn đón hoặc tâng bốc quá mức; có thể dùng ちやほやと với động từ phù hợp.',
    ['周囲にちやほやされる','Được người xung quanh săn đón.'],['客をちやほやする','Săn đón khách quá mức.'],
    ['周囲にちやほやされても、努力を怠ってはならない。','Dù được mọi người săn đón cũng không được lơ là nỗ lực.']],
  ['うとうと','gà gật, ngủ lơ mơ','doze / nod off',
    'Diễn tả chợp mắt hoặc gà gật, không phải ngủ say; うとうとする và うとうとと眠る.',
    ['うとうとする','Gà gật.'],['うとうとと眠る','Ngủ lơ mơ.'],
    ['移動中の電車でうとうとしてしまった。','Tôi đã ngủ gà gật trên tàu trong lúc di chuyển.']],
  ['くよくよ','lo nghĩ dai dẳng, day dứt','brood / fret',
    'Thường dùng くよくよする về điều đã xảy ra hoặc nỗi lo cứ lặp lại; khác với việc cân nhắc có mục đích.',
    ['失敗をくよくよ考える','Day dứt vì thất bại.'],['くよくよしない','Không lo nghĩ mãi.'],
    ['過ぎたことでくよくよしても、状況は変わらない。','Dù cứ day dứt về chuyện đã qua, tình hình cũng không thay đổi.']],
  ['くらくら','choáng váng, chóng mặt','feel dizzy / lightheaded',
    '頭がくらくらする mô tả cảm giác choáng váng; phân biệt ふらふら là cảm giác hoặc dáng đi không vững.',
    ['頭がくらくらする','Đầu choáng váng.'],['暑さでくらくらする','Choáng váng vì nóng.'],
    ['急に立ち上がったら、頭がくらくらした。','Khi đột ngột đứng dậy, tôi thấy đầu choáng váng.']],
  ['ぞくぞく','rùng mình, ớn lạnh; phấn khích','shiver / feel a thrill',
    'ぞくぞくする chỉ cảm giác ớn lạnh hoặc phấn khích. Không đồng nhất với 続々（ぞくぞく） nghĩa là liên tiếp.',
    ['寒気でぞくぞくする','Rùng mình vì ớn lạnh.'],['期待でぞくぞくする','Rùng mình vì háo hức.'],
    ['新しい舞台の演出にぞくぞくした。','Tôi rùng mình phấn khích trước cách dàn dựng sân khấu mới.']],
  ['そわそわ','bồn chồn, thấp thỏm','fidget / feel restless',
    'Dùng そわそわする hoặc そわそわと để biểu đạt không thể bình tĩnh vì chờ đợi, lo lắng hoặc háo hức.',
    ['結果が気になってそわそわする','Bồn chồn vì bận tâm đến kết quả.'],['そわそわと待つ','Chờ đợi một cách bồn chồn.'],
    ['選考結果の連絡を待っていると、そわそわして落ち着かない。','Khi chờ thông báo kết quả tuyển chọn, tôi bồn chồn không yên.']],
  ['わくわく','háo hức, phấn khích mong đợi','be excited / look forward to',
    'Diễn tả sự mong đợi tích cực; khác そわそわ thường nhấn mạnh trạng thái không yên.',
    ['わくわくする体験','Trải nghiệm khiến người ta háo hức.'],['期待に胸がわくわくする','Lòng háo hức mong đợi.'],
    ['初めての北海道旅行を控え、胸がわくわくしている。','Trước chuyến du lịch Hokkaido đầu tiên, tôi đang rất háo hức.']],
  ['じめじめ','ẩm ướt khó chịu; u ám, dai dẳng','damp / gloomy',
    'Thường dùng じめじめする cho nơi ẩm ướt; cũng có thể mô tả không khí hoặc tính cách u ám, thiếu dứt khoát.',
    ['じめじめした部屋','Căn phòng ẩm ướt.'],['梅雨でじめじめする','Ẩm ướt khó chịu vì mùa mưa.'],
    ['じめじめした客室にならないように、換気を徹底する。','Đảm bảo thông gió kỹ để phòng khách không bị ẩm ướt.']],
]
export const reviewedSuruContent = new Map(rows.map(([jp,vi,en,note,c1,c2,example])=>[jp,{vi,en,note,
  collocations:[c1,c2].map(([jp,vi])=>({jp,vi})),
  examples:[{jp:example[0],vi:example[1],source:'KITSUNE original semantic review'}],
}]))
export function enrichReviewedSuru(noun, verb) {
  const content=reviewedSuruContent.get(noun.jp)
  if (!content) return noun
  const merge = (left,right,key) => {
    const result=[...(left??[])]
    const seen=new Set(result.map(key))
    for(const x of right??[]) if(!seen.has(key(x))){result.push(x);seen.add(key(x))}
    return result
  }
  const phrase=x=>typeof x==='string'?x:Array.isArray(x)?x[0]:x?.jp
  return {...noun,vi:content.vi,en:noun.en||content.en,
    note:noun.note?.includes(content.note)?noun.note:[noun.note,content.note].filter(Boolean).join('\n'),
    sources:merge(noun.sources,verb.sources,JSON.stringify),
    domains:[...new Set([...(noun.domains??[]),...(verb.domains??[])])],
    examples:merge(noun.examples,content.examples,phrase),
    collocations:merge(noun.collocations,content.collocations,phrase),
  }
}
