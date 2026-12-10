import { escape } from './markup.js'
import { ui } from './ui-ja.js'
import { vocabularyHanViet } from './vocabulary-han-viet.js'

const figure = (type, description, contents) =>
  `<figure class="memory-diagram" data-memory-diagram="${type}" aria-label="${description}">${contents}</figure>`
const svg = (viewBox, contents) =>
  `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${contents}</svg>`

function spokenAndThought(type, description) {
  return figure(type, description, `<div class="memory-voices">
    <div class="${type === 'outward' ? 'memory-emphasis' : ''}"><strong>建前</strong><span>「また今度ね」</span></div>
    <div class="${type === 'honest' ? 'memory-emphasis' : ''}"><strong>本音</strong><span>「本当は行きたくない」</span></div>
  </div>`)
}

function tideDiagram(high) {
  const type = high ? 'high-tide' : 'low-tide'
  const label = high ? 'Nước chạm mốc triều cao' : 'Nước rút xuống mốc triều thấp'
  const water = high
    ? 'M15 31Q38 23 62 31T110 31 158 31 206 31 245 31V77H15Z'
    : 'M15 54Q38 46 62 54T110 54 158 54 206 54 245 54V77H15Z'
  return figure(type, label, svg('0 0 260 81', `
    <path d="M15 77H245" fill="none" stroke="#aa8650" stroke-width="2"/>
    <path d="M42 57l10-16 17-2 14 18Z" fill="#aa8650" opacity=".65"/>
    <path d="${water}" fill="#659bbd" opacity=".42"/>
    <path d="M129 8V75" stroke="#aa8650" stroke-width="6"/>
    <path d="M129 29h113M129 53h113" stroke="#365b71" stroke-dasharray="4 4"/>
    <path d="M119 ${high ? 29 : 53}h22" stroke="#365b71" stroke-width="3"/>
    <g fill="currentColor" font-size="12">
      <text x="149" y="23" font-weight="${high ? 700 : 400}">Triều cao</text>
      <text x="149" y="47" font-weight="${high ? 400 : 700}">Triều thấp</text>
    </g>
  `))
}

function waterMeasure(type, label, reference) {
  const arrowEnd = reference - 4
  return figure(type, label, svg('0 0 260 92', `
    <path d="M11 26h166v37H11Z" fill="#659bbd" opacity=".24"/>
    <path d="M11 26h166" stroke="#365b71" stroke-width="2"/>
    <path d="M11 63h166" stroke="#aa8650" stroke-width="3"/>
    <path d="M11 81h166" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/>
    <path d="M73 30V${arrowEnd}M69 35l4-5 4 5M69 ${arrowEnd - 5}l4 5 4-5" fill="none" stroke="#568a78" stroke-width="2" stroke-linecap="round"/>
    <g fill="currentColor" font-size="13"><text x="186" y="30">Mặt nước</text><text x="186" y="67">Đáy</text><text x="186" y="85">Mốc đo</text></g>
  `))
}

function deliveryRoute(direct) {
  const type = direct ? 'direct-route' : 'indirect-route'
  const label = direct ? 'Nguồn tác động thẳng tới người nhận' : 'Tác động đến người nhận qua một khâu trung gian'
  const middle = direct
    ? '<path d="M63 36h119m-6-5 6 5-6 5"/>'
    : '<path d="M63 36h34m-6-5 6 5-6 5m61-5h30m-6-5 6 5-6 5"/><circle cx="125" cy="36" r="14"/>'
  return figure(type, label, svg('0 0 250 70', `
    <g stroke="#568a78" stroke-width="2" fill="none"><circle cx="44" cy="36" r="14"/><circle cx="202" cy="36" r="14"/>${middle}</g>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="44" y="66">Nguồn</text>${direct ? '' : '<text x="125" y="66">Trung gian</text>'}<text x="202" y="66">Người nhận</text></g>
  `))
}

function rainfall(heavy) {
  const type = heavy ? 'heavy-rain' : 'light-rain'
  const label = heavy ? 'Mưa to, các vệt nước rơi dày' : 'Mưa nhẹ, các vệt mưa nhỏ rơi đều'
  const columns = heavy ? [37, 57, 77, 97, 117, 137, 157, 177, 197, 217] : [43, 83, 123, 163, 203]
  const marks = columns.map(x => heavy ? `M${x} 20l-9 24m12-4-7 19` : `M${x} 33l-2 9`).join('')
  return figure(type, label, svg('0 0 250 78', `
    <path d="${marks}" fill="none" stroke="#659bbd" stroke-width="${heavy ? 3 : 2}" stroke-linecap="round"/>
    <text x="125" y="75" text-anchor="middle" fill="currentColor" font-size="12">${heavy ? 'Mưa rào dồn dập' : 'Mưa nhẹ, rơi đều'}</text>
  `))
}

function switchDiagram(on) {
  const type = on ? 'switch-on' : 'switch-off'
  const label = on ? 'Nút gạt ở vị trí bật và bóng đèn sáng' : 'Nút gạt ở vị trí tắt và bóng đèn tắt'
  return figure(type, label, svg('0 0 250 78', `
    <rect x="35" y="25" width="75" height="28" rx="14" fill="#568a78" fill-opacity="${on ? '.31' : '.13'}" stroke="#568a78" stroke-width="2"/>
    <circle cx="${on ? 95 : 50}" cy="39" r="10" fill="#568a78"/>
    <path d="M112 39h45" stroke="#568a78" stroke-dasharray="${on ? '0' : '4 4'}" stroke-width="2"/>
    <circle cx="182" cy="39" r="14" fill="#aa8650" fill-opacity="${on ? '.82' : '.0'}" stroke="#aa8650" stroke-width="2"/>
    ${on ? '<path d="M182 20v-7m0 46v7m19-27h7m-51 0h-7" stroke="#aa8650" stroke-width="2"/>' : ''}
    <text x="72" y="74" text-anchor="middle" fill="currentColor" font-size="12">${on ? 'Bật' : 'Tắt'}</text>
  `))
}

const diagrams = {
  'recovery-trend': () => figure('recovery-trend', 'Đường kết quả đã hạ xuống rồi quay đầu đi lên', svg('0 0 250 75', `
    <path d="M15 11v53h219" fill="none" stroke="currentColor" opacity=".4"/>
    <path d="M26 26h34l50 28h20l81-32m-10-2 10 2-5 9" fill="none" stroke="#568a78" stroke-width="3"/>
    <circle cx="130" cy="54" r="4" fill="#aa8650"/>
    <text x="183" y="57" text-anchor="middle" fill="currentColor" font-size="12">Hồi lại</text>
  `)),
  'first-train-time': () => figure('first-train-time', 'Mốc giờ tàu đầu tiên được khoanh trên trục thời gian buổi sáng', svg('0 0 250 76', `
    <path d="M25 45h210m-7-5 7 5-7 5" fill="none" stroke="#568a78" stroke-width="2"/>
    <circle cx="49" cy="45" r="9" fill="#aa8650" opacity=".75"/><circle cx="119" cy="45" r="4" fill="#568a78"/><circle cx="189" cy="45" r="4" fill="#568a78"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="49" y="25">Chuyến đầu</text><text x="49" y="70">05:10</text><text x="119" y="70">05:30</text><text x="189" y="70">05:50</text></g>
  `)),
  'break-even': () => figure('break-even', 'Thanh doanh thu dài bằng thanh chi phí, đủ bù chi', svg('0 0 250 83', `
    <rect x="83" y="20" width="125" height="15" rx="3" fill="#568a78" opacity=".75"/>
    <rect x="83" y="46" width="125" height="15" rx="3" fill="#aa8650" opacity=".64"/>
    <path d="M208 16v50" stroke="currentColor" stroke-dasharray="4 4" opacity=".65"/>
    <g fill="currentColor" font-size="12"><text x="14" y="32">Tiền thu</text><text x="14" y="58">Chi phí</text><text x="145" y="79" text-anchor="middle">Đủ bù chi</text></g>
  `)),
  footlights: () => figure('footlights', 'Một người đứng trong vùng đèn sân khấu nên được mọi người chú ý', svg('0 0 250 79', `
    <path d="M12 64h225" stroke="#568a78" stroke-width="2"/>
    <path d="M54 63l67-52 55 52Z" fill="#aa8650" opacity=".25"/>
    <circle cx="122" cy="35" r="7" fill="#568a78"/><path d="M122 43v13m-10 7 10-7 10 7m-17-16h14" fill="none" stroke="#568a78" stroke-width="2.5"/>
    <circle cx="54" cy="64" r="4" fill="#aa8650"/><circle cx="177" cy="64" r="4" fill="#aa8650"/>
  `)),
  'between-lines': () => figure('between-lines', 'Giữa hai dòng chữ có khoảng trống gợi phần ý người viết không nói thẳng', svg('0 0 250 76', `
    <rect x="16" y="10" width="218" height="55" rx="5" fill="#568a78" fill-opacity=".14" stroke="#568a78"/>
    <path d="M28 24h161M28 52h174" stroke="#568a78" stroke-width="2" opacity=".55"/>
    <path d="M31 38h42m-6-5 6 5-6 5" stroke="#aa8650" stroke-width="2" fill="none"/>
    <text x="82" y="42" fill="currentColor" font-size="13">Ý nằm giữa lời</text>
  `)),
  'practice-reps': () => figure('practice-reps', 'Qua nhiều lần thực hành, kinh nghiệm được tích lũy', svg('0 0 250 76', `
    <path d="M16 57h55V43h56V31h54V19h54" fill="none" stroke="#568a78" stroke-width="3"/>
    <g fill="#aa8650"><circle cx="43" cy="53" r="5"/><circle cx="99" cy="39" r="5"/><circle cx="154" cy="27" r="5"/><circle cx="209" cy="15" r="5"/></g>
    <text x="126" y="74" text-anchor="middle" font-size="12" fill="currentColor">Thêm kinh nghiệm qua từng lần</text>
  `)),
  'setup-and-reveal': () => figure('setup-and-reveal', 'Chi tiết chiếc chìa khóa đầu truyện trở lại để mở cửa ở đoạn sau', svg('0 0 250 77', `
    <circle cx="48" cy="29" r="8" fill="none" stroke="#aa8650" stroke-width="3"/>
    <path d="M56 29h21v6m-7-6v5m21-4h61m-8-5 8 5-8 5" fill="none" stroke="#aa8650" stroke-width="2"/>
    <path d="M177 54V12h31v42M177 13l21 9v31l-21 1" fill="#568a78" fill-opacity=".21" stroke="#568a78" stroke-width="2"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="53" y="71">Gài chi tiết</text><text x="194" y="71">Hiểu tác dụng</text></g>
  `)),
  'ink-spreads': () => figure('ink-spreads', 'Một chấm mực sắc nét lan thành quầng nhòe trên giấy', svg('0 0 250 76', `
    <g fill="#568a78" fill-opacity=".14" stroke="#568a78"><rect x="22" y="10" width="77" height="55" rx="4"/><rect x="151" y="10" width="77" height="55" rx="4"/></g>
    <path d="M107 37h35m-6-6 6 6-6 6" fill="none" stroke="#aa8650" stroke-width="2"/>
    <circle cx="61" cy="37" r="7" fill="#365b71"/><circle cx="190" cy="37" r="17" fill="#365b71" opacity=".19"/><circle cx="190" cy="37" r="12" fill="#365b71" opacity=".36"/><circle cx="190" cy="37" r="7" fill="#365b71"/>
  `)),
  'hairline-crack': () => figure('hairline-crack', 'Một đường rạn nằm trên chiếc cốc chưa vỡ rời', svg('0 0 250 80', `
    <path d="M66 15h100l-8 53H74Zm100 9h16q14 0 14 12t-14 12h-21" fill="#568a78" fill-opacity=".16" stroke="#568a78" stroke-width="2"/>
    <path d="m118 15-6 17 10 7-9 10 7 12m2-22 11-4" fill="none" stroke="#a24a40" stroke-width="2.5"/>
  `)),
  'plus-half': () => figure('plus-half', 'Thanh mức gốc một trăm cộng thêm năm mươi thành một trăm năm mươi', svg('0 0 250 76', `
    <rect x="18" y="24" width="138" height="23" rx="4" fill="#568a78" opacity=".55"/>
    <rect x="156" y="24" width="69" height="23" rx="4" fill="#aa8650" opacity=".55"/>
    <g fill="currentColor" font-size="13" text-anchor="middle"><text x="87" y="40">100</text><text x="190" y="40">+ 50</text><text x="125" y="67">Thành 150</text></g>
  `)),
  'five-minute-steps': () => figure('five-minute-steps', 'Ba thời điểm liên tiếp, cách nhau đúng năm phút', svg('0 0 250 76', `
    <path d="M28 39h194m-7-5 7 5-7 5m-176-9v8m85-8v8m78-8v8" fill="none" stroke="#568a78" stroke-width="2"/>
    <g fill="currentColor" text-anchor="middle" font-size="12"><text x="39" y="61">9:00</text><text x="124" y="61">9:05</text><text x="202" y="61">9:10</text><text x="82" y="22">5 phút</text><text x="163" y="22">5 phút</text></g>
  `)),
  'just-two': () => figure('just-two', 'Chỉ hai người nằm trong vòng giới hạn', svg('0 0 250 74', `
    <ellipse cx="125" cy="32" rx="68" ry="25" fill="#568a78" fill-opacity=".16" stroke="#568a78" stroke-width="2"/>
    <g fill="#aa8650"><circle cx="105" cy="32" r="10"/><circle cx="145" cy="32" r="10"/></g>
    <text x="125" y="72" text-anchor="middle" fill="currentColor" font-size="12">Chỉ hai người</text>
  `)),
  'below-needed': () => figure('below-needed', 'Thanh đang có còn thiếu một đoạn để đến vạch cần', svg('0 0 250 77', `
    <rect x="20" y="23" width="202" height="24" rx="5" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="M23 26h117v18H23Z" fill="#568a78" opacity=".55"/>
    <path d="M151 35h58m-52-5-6 5 6 5m46-10 6 5-6 5" fill="none" stroke="#aa8650" stroke-width="2"/>
    <g fill="currentColor" text-anchor="middle" font-size="12"><text x="82" y="69">Đang có</text><text x="180" y="69">Còn thiếu</text></g>
  `)),
  'drowsy-eyes': () => figure('drowsy-eyes', 'Mắt mở, khép xuống rồi hé lại trong lúc lơ mơ', svg('0 0 250 77', `
    <path d="M19 34q20-20 40 0-20 21-40 0Zm83 0q20 9 40 0m43 0q20-9 40 0-20 10-40 0Z" fill="none" stroke="#568a78" stroke-width="2.5"/>
    <g fill="#aa8650"><circle cx="39" cy="34" r="5"/><circle cx="205" cy="34" r="3"/></g>
    <text x="122" y="64" text-anchor="middle" fill="currentColor" font-size="12">Chợp mắt lơ mơ</text>
  `)),
  'snake-extra-legs': () => figure('snake-extra-legs', 'Hình con rắn uốn lượn có hai nét chân được vẽ thêm', svg('0 0 250 77', `
    <path d="M14 47q25-33 55-7t51-2q22-26 52-4" fill="none" stroke="#568a78" stroke-width="4" stroke-linecap="round"/>
    <circle cx="172" cy="34" r="6" fill="#568a78"/>
    <path d="M79 48l-7 14h13m23-16-3 16h13" fill="none" stroke="#a24a40" stroke-width="2.5"/>
    <text x="179" y="68" text-anchor="middle" font-size="12" fill="currentColor">Nét vẽ thêm</text>
  `)),
  'glimpse-through-gap': () => figure('glimpse-through-gap', 'Hai tấm ván che phần lớn, chỉ lộ một khe để nhìn qua', svg('0 0 250 78', `
    <path d="M15 54q54-38 96 0t123-4" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M13 10h93v56H13zm131 0h93v56h-93Z" fill="#aa8650" fill-opacity=".85" stroke="#aa8650" stroke-width="2"/>
    <path d="M125 18v14m-5-5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="125" y="76" text-anchor="middle" font-size="12" fill="currentColor">Nhìn qua khe</text>
  `)),
  'pay-for-someone': () => figure('pay-for-someone', 'A trả cho cửa hàng trước. Sau đó B hoàn lại số tiền cho A.', svg('0 0 250 88', `
    <g fill="#568a78" opacity=".23"><circle cx="30" cy="32" r="16"/><circle cx="90" cy="69" r="16"/><rect x="169" y="17" width="72" height="30" rx="6"/></g>
    <path d="M49 32h113m-7-5 7 5-7 5M71 69H30V51m-5 6 5-6 5 6" fill="none" stroke="#aa8650" stroke-width="2"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="30" y="36">A</text><text x="90" y="73">B</text><text x="205" y="36">Cửa hàng</text><text x="106" y="22">Trả trước</text><text x="164" y="73">B hoàn tiền cho A</text></g>
  `)),
  'countdown-timer': () => figure('countdown-timer', 'Đồng hồ hẹn giờ đếm ngược từ ba phút về không', svg('0 0 260 76', `
    <g fill="#568a78" fill-opacity=".17" stroke="#568a78"><rect x="13" y="18" width="60" height="29" rx="5"/><rect x="100" y="18" width="60" height="29" rx="5"/><rect x="187" y="18" width="60" height="29" rx="5"/></g>
    <path d="M75 33h22m-5-5 5 5-5 5m70-5h22m-5-5 5 5-5 5" fill="none" stroke="#aa8650" stroke-width="2"/>
    <g fill="currentColor" font-size="13" text-anchor="middle"><text x="43" y="37">03:00</text><text x="130" y="37">01:00</text><text x="217" y="37">00:00</text><text x="217" y="68">Chuông báo</text></g>
  `)),
  'performance-slump': () => figure('performance-slump', 'Đường phong độ hạ dưới mức quen thuộc rồi hồi lại', svg('0 0 250 74', `
    <path d="M13 23h225" stroke="#568a78" stroke-dasharray="4 4" opacity=".55"/>
    <path d="M13 23h34q21 0 37 19t65 7q21 0 45-21t44-5" fill="none" stroke="#a24a40" stroke-width="3"/>
    <text x="126" y="68" text-anchor="middle" fill="currentColor" font-size="12">Quãng sa sút</text>
  `)),
  'practice-gap': () => figure('practice-gap', 'Hai quãng làm việc cách nhau bởi một khoảng gián đoạn', svg('0 0 250 74', `
    <rect x="13" y="23" width="68" height="22" rx="4" fill="#568a78" opacity=".58"/>
    <rect x="168" y="23" width="68" height="22" rx="4" fill="#568a78" opacity=".58"/>
    <path d="M83 34h83" stroke="#aa8650" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="124" y="68" text-anchor="middle" fill="currentColor" font-size="12">Khoảng gián đoạn</text>
  `)),
  'inflation-basket': () => figure('inflation-basket', 'Cùng một giỏ hàng tăng giá từ 3000 lên 3600 yên', svg('0 0 250 78', `
    <g fill="#568a78" fill-opacity=".17" stroke="#568a78" stroke-width="2"><path d="M19 23h72l-9 25H28Z"/><path d="M159 23h72l-9 25h-54Z"/></g>
    <path d="M104 35h42m-7-6 7 6-7 6M42 23l13-14 13 14m114 0 13-14 13 14" fill="none" stroke="#aa8650" stroke-width="2"/>
    <g fill="currentColor" text-anchor="middle" font-size="13"><text x="55" y="69">3.000円</text><text x="195" y="69">3.600円</text></g>
  `)),
  'pass-threshold': () => figure('pass-threshold', 'Vạch 60 điểm chia phần dưới ngưỡng và phần đạt ngưỡng', svg('0 0 250 77', `
    <rect x="25" y="26" width="100" height="18" rx="4" fill="#aa8650" opacity=".41"/><rect x="125" y="26" width="100" height="18" rx="4" fill="#568a78" opacity=".62"/>
    <path d="M125 18v33" stroke="currentColor" stroke-width="2"/>
    <g fill="currentColor" text-anchor="middle" font-size="12"><text x="125" y="14">60 điểm</text><text x="72" y="66">Chưa đỗ</text><text x="175" y="66">Đỗ</text></g>
  `)),
  'detour-route': () => figure('detour-route', 'Hai đường đi cùng đích, một đường vòng qua đoạn nằm ngoài đường thẳng', svg('0 0 250 81', `
    <path d="M24 41h202" stroke="#568a78" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>
    <path d="M24 41q36-35 101-30t101 30m-11-3 11 3-4-10" fill="none" stroke="#aa8650" stroke-width="2.5"/>
    <circle cx="24" cy="41" r="5" fill="#568a78"/><circle cx="226" cy="41" r="5" fill="#568a78"/>
    <text x="125" y="70" text-anchor="middle" fill="currentColor" font-size="13">Đường vòng</text>
  `)),
  'one-sided-feeling': () => figure('one-sided-feeling', 'Mũi tên tình cảm chỉ đi từ người A đến người B', svg('0 0 250 72', `
    <g fill="#568a78" fill-opacity=".23" stroke="#568a78"><circle cx="45" cy="34" r="19"/><circle cx="205" cy="34" r="19"/></g>
    <path d="M67 34h115m-8-6 8 6-8 6" fill="none" stroke="#aa8650" stroke-width="3"/>
    <g fill="currentColor" text-anchor="middle" font-size="13"><text x="45" y="38">A</text><text x="205" y="38">B</text><text x="125" y="66">Tình cảm một chiều</text></g>
  `)),
  'matching-details': () => figure('matching-details', 'Hai mảnh câu chuyện có đường viền vừa khớp nhau', svg('0 0 250 74', `
    <path d="M21 17h77v15h17q14 13 0 25H21Z" fill="#568a78" fill-opacity=".22" stroke="#568a78" stroke-width="2"/>
    <path d="M131 17h98v40h-98q14-12 0-25Z" fill="#aa8650" fill-opacity=".28" stroke="#aa8650" stroke-width="2"/>
    <path d="M116 15h22m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/>
  `)),
  'free-time-block': () => figure('free-time-block', 'Giữa hai việc đã đặt còn một khối thời gian chưa bị chiếm', svg('0 0 250 78', `
    <rect x="13" y="21" width="224" height="25" rx="4" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="M14 23h71v21H14Zm151 0h71v21h-71Z" fill="#568a78" opacity=".46"/>
    <path d="M86 51v8h78v-8" fill="none" stroke="#aa8650" stroke-width="2"/>
    <text x="125" y="75" fill="currentColor" font-size="12" text-anchor="middle">Thời gian còn dư</text>
  `)),
  'uneven-balance': () => figure('uneven-balance', 'Một cân có hai đĩa nghiêng lệch vì tải trọng hai bên khác nhau', svg('0 0 250 80', `
    <path d="M125 37l-21 35h42Z" fill="#568a78" fill-opacity=".25" stroke="#568a78" stroke-width="2"/>
    <path d="M52 23l146 28m-146-28v20m146 8v17" stroke="#568a78" stroke-width="2.5" fill="none"/>
    <path d="M25 43h54M173 69h50" stroke="#aa8650" stroke-width="3"/>
    <g fill="#aa8650"><circle cx="53" cy="36" r="6"/><circle cx="183" cy="62" r="6"/><circle cx="199" cy="62" r="6"/><circle cx="215" cy="62" r="6"/></g>
  `)),
  'switch-on': () => switchDiagram(true),
  'switch-off': () => switchDiagram(false),
  'sale-tag': () => figure('sale-tag', 'Giá cũ 3000 yên bị gạch và giá khuyến mãi còn 2000 yên', svg('0 0 250 79', `
    <path d="M46 13h140l19 26-19 27H46Z" fill="#568a78" fill-opacity=".14" stroke="#568a78" stroke-width="2"/>
    <circle cx="189" cy="40" r="4" fill="none" stroke="#568a78"/>
    <text x="63" y="34" fill="currentColor" font-size="13">3.000円</text>
    <path d="M59 29h53" stroke="#a24a40" stroke-width="2"/>
    <text x="63" y="56" fill="currentColor" font-size="16" font-weight="700">2.000円</text>
  `)),
  bottleneck: () => figure('bottleneck', 'Nhiều món chờ trước điểm thắt chỉ đủ để qua từng món', svg('0 0 250 74', `
    <path d="M13 14h65l47 15h102M13 61h65l47-15h102" fill="none" stroke="#568a78" stroke-width="2"/>
    <g fill="#aa8650"><circle cx="35" cy="29" r="6"/><circle cx="35" cy="46" r="6"/><circle cx="61" cy="29" r="6"/><circle cx="61" cy="46" r="6"/><circle cx="87" cy="37" r="6"/><circle cx="132" cy="37" r="6"/></g>
    <path d="M144 37h58m-8-5 8 5-8 5" stroke="#568a78" fill="none" stroke-width="2"/>
    <text x="129" y="15" font-size="12" fill="currentColor">Chỗ thắt</text>
  `)),
  'prevent-before': () => figure('prevent-before', 'Bước kiểm tra được đặt trước mốc sự cố có thể xảy ra', svg('0 0 250 80', `
    <path d="M21 41h208m-7-5 7 5-7 5" stroke="currentColor" opacity=".55" fill="none" stroke-width="2"/>
    <path d="M80 22v38" stroke="#568a78" stroke-width="4"/>
    <path d="M183 22v38" stroke="#aa8650" stroke-width="2" stroke-dasharray="4 3"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="80" y="16">Kiểm tra trước</text><text x="183" y="74">Mốc có thể xảy ra sự cố</text></g>
  `)),
  'back-to-back': () => figure('back-to-back', 'Các cuộc gọi nối ngay nhau trên cùng dòng thời gian', svg('0 0 250 73', `
    <g fill="#568a78" fill-opacity=".22" stroke="#568a78">
      <rect x="13" y="21" width="54" height="24" rx="4"/><rect x="68" y="21" width="54" height="24" rx="4"/><rect x="123" y="21" width="54" height="24" rx="4"/><rect x="178" y="21" width="54" height="24" rx="4"/>
    </g>
    <g fill="currentColor" text-anchor="middle" font-size="12"><text x="40" y="37">Gọi</text><text x="95" y="37">Gọi</text><text x="150" y="37">Gọi</text><text x="205" y="37">Gọi</text><text x="122" y="67">Cuộc sau nối cuộc trước</text></g>
  `)),
  'empty-room': () => figure('empty-room', 'Nhìn qua cửa thấy phòng trống đến tận tường phía sau', svg('0 0 250 80', `
    <path d="M26 8h197v64H26Z" fill="#568a78" fill-opacity=".13" stroke="#568a78" stroke-width="2"/>
    <path d="M61 18h129v37H61Zm0 37L26 72m164-17 33 17M61 18l-35-10m164 10 33-10" fill="none" stroke="#568a78" opacity=".65"/>
    <text x="125" y="43" text-anchor="middle" font-size="13" fill="currentColor">Căn phòng trống</text>
  `)),
  'lone-house': () => figure('lone-house', 'Một ngôi nhà nhỏ đứng riêng giữa đồi trống', svg('0 0 250 75', `
    <path d="M12 62q113-43 224 0" fill="none" stroke="#568a78" opacity=".6" stroke-width="2"/>
    <path d="m113 34 13-12 13 12v15h-26Zm10 15V39h6v10" fill="#aa8650" fill-opacity=".48" stroke="#aa8650" stroke-width="1.5"/>
    <text x="125" y="71" text-anchor="middle" font-size="12" fill="currentColor">Một căn nhà đứng riêng</text>
  `)),
  'sudden-step-down': () => figure('sudden-step-down', 'Đường đang ổn định đột ngột tụt xuống mức thấp hơn', svg('0 0 250 73', `
    <path d="M18 8v54h210" fill="none" stroke="currentColor" opacity=".4"/>
    <path d="M27 20h81l19 32h99" fill="none" stroke="#a24a40" stroke-width="3.5"/>
    <text x="154" y="32" font-size="12" fill="currentColor">Tụt mạnh</text>
  `)),
  'row-of-notices': () => figure('row-of-notices', 'Một dãy cửa hàng cùng dán thông báo giống nhau', svg('0 0 250 74', `
    <g fill="#568a78" fill-opacity=".19" stroke="#568a78"><path d="M16 19h45v36H16Zm57 0h45v36H73Zm57 0h45v36h-45Zm57 0h45v36h-45Z"/></g>
    <path d="M11 19h55M68 19h55m2 0h55m2 0h55" stroke="#568a78" stroke-width="2.5"/>
    <path d="M29 29h18v12H29Zm57 0h18v12H86Zm57 0h18v12h-18Zm57 0h18v12h-18Z" fill="#aa8650" opacity=".75"/>
    <text x="124" y="70" fill="currentColor" font-size="12" text-anchor="middle">Cả dãy cùng treo thông báo</text>
  `)),
  'whole-fruit': () => figure('whole-fruit', 'Cả quả táo được giữ nguyên, trước khi chia thành phần', svg('0 0 250 71', `
    <path d="M66 23q12-10 22 0 11 14-1 35-9 7-18 0-9 6-17-1-14-19-8-32 9-10 22-2Z" fill="#aa8650" fill-opacity=".4" stroke="#aa8650" stroke-width="2"/>
    <path d="M66 24l2-14m0 4q10-11 17-2" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="M94 37h36" stroke="currentColor" opacity=".55"/>
    <text x="136" y="41" fill="currentColor" font-size="13">Nguyên cả quả</text>
  `)),
  'unit-price': () => figure('unit-price', 'Hai mức giá được quy về cùng một lượng một trăm gam', svg('0 0 250 84', `
    <rect x="12" y="12" width="87" height="23" rx="4" fill="#aa8650" fill-opacity=".3"/>
    <rect x="12" y="49" width="87" height="23" rx="4" fill="#568a78" fill-opacity=".24"/>
    <path d="M107 23h26m-5-5 5 5-5 5m-21 32h26m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <g fill="currentColor" font-size="12">
      <text x="18" y="27">100 g · 300円</text><text x="18" y="64">200 g · 500円</text>
      <text x="141" y="27">300円 / 100 g</text><text x="141" y="64">250円 / 100 g</text>
    </g>
  `)),
  'direct-route': () => deliveryRoute(true),
  'indirect-route': () => deliveryRoute(false),
  'last-minute': () => figure('last-minute', 'Mốc gửi 16 giờ 59 nằm sát hạn 17 giờ', svg('0 0 250 73', `
    <path d="M12 42h226" stroke="#568a78" opacity=".55" stroke-width="2"/>
    <path d="M173 31v23" stroke="#aa8650" stroke-width="3"/><path d="M194 23v36" stroke="#a24a40" stroke-width="3"/>
    <g fill="currentColor" font-size="12"><text x="171" y="20" text-anchor="end">Gửi 16:59</text><text x="196" y="71" text-anchor="end">Hạn 17:00</text></g>
  `)),
  'daily-savings': () => figure('daily-savings', 'Mỗi ngày thêm một đồng, đến ngày thứ ba đã có ba đồng', svg('0 0 250 76', `
    <g fill="#aa8650"><circle cx="45" cy="46" r="7"/><circle cx="125" cy="46" r="7"/><circle cx="125" cy="30" r="7"/><circle cx="205" cy="46" r="7"/><circle cx="205" cy="30" r="7"/><circle cx="205" cy="14" r="7"/></g>
    <path d="M66 34h36m-6-5 6 5-6 5m50-5h36m-6-5 6 5-6 5" fill="none" stroke="#568a78" stroke-width="2"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="45" y="72">Ngày 1</text><text x="125" y="72">Ngày 2</text><text x="205" y="72">Ngày 3</text></g>
  `)),
  'heavy-rain': () => rainfall(true),
  'light-rain': () => rainfall(false),
  'broken-signal': () => figure('broken-signal', 'Tín hiệu âm thanh có ba đoạn, với khoảng hở giữa chúng', svg('0 0 250 72', `
    <path d="M10 36h230" stroke="currentColor" stroke-dasharray="3 5" opacity=".4"/>
    <path d="M16 36h8l5-14 6 28 6-14h13m29 0h8l5-14 6 28 6-14h18m31 0h8l5-14 6 28 6-14h35" fill="none" stroke="#568a78" stroke-width="2.5"/>
    <text x="125" y="67" text-anchor="middle" font-size="12" fill="currentColor">Nghe được · mất tiếng · nghe lại</text>
  `)),
  'heavy-in-hand': () => figure('heavy-in-hand', 'Một vật nặng kéo tay cầm trĩu xuống', svg('0 0 250 73', `
    <path d="M43 23h65l17 12h40" fill="none" stroke="#568a78" stroke-width="4" stroke-linecap="round"/>
    <path d="M145 34v12m-11 0h23l9 19h-41Z" fill="#aa8650" fill-opacity=".5" stroke="#aa8650" stroke-width="2"/>
    <path d="M190 28v30m-6-7 6 7 6-7" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="10" y="63" fill="currentColor" font-size="12">Tay bị kéo trĩu</text>
  `)),
  'closed-door': () => figure('closed-door', 'Cánh cửa khép, lời chưa chia sẻ ở phía trong', svg('0 0 250 76', `
    <path d="M77 66V11h58v55" fill="#568a78" fill-opacity=".23" stroke="#568a78" stroke-width="3"/>
    <circle cx="123" cy="40" r="3" fill="#aa8650"/>
    <path d="M148 43h67" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/>
    <text x="214" y="32" fill="currentColor" font-size="12" text-anchor="end">Cửa khép</text>
  `)),
  'clip-a-sprout': () => figure('clip-a-sprout', 'Chồi mới bị cắt ở thân, gần mặt đất', svg('0 0 250 78', `
    <path d="M20 68h158" stroke="#aa8650" stroke-width="2"/>
    <path d="M99 66V46m0-10V20q-16-11-29-3 6 16 29 14 16-18 35-10-4 13-35 15" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M87 41h65" stroke="#a24a40" stroke-width="2" stroke-dasharray="4 3"/>
    <text x="158" y="45" fill="currentColor" font-size="12">Ngắt chồi</text>
  `)),
  'hidden-below': () => figure('hidden-below', 'Mặt nước có vẻ yên, một khối đá nằm khuất bên dưới', svg('0 0 250 78', `
    <path d="M16 23h216v48H16Z" fill="#659bbd" opacity=".28"/>
    <path d="M16 23q18-7 36 0t36 0 36 0 36 0 36 0 36 0" fill="none" stroke="#365b71" stroke-width="2"/>
    <path d="M61 68l19-28 29-5 24 33Z" fill="#aa8650" opacity=".72"/>
    <text x="144" y="55" fill="currentColor" font-size="12">Đá ẩn dưới nước</text>
  `)),
  'bubble-vanishes': () => figure('bubble-vanishes', 'Bọt xuất hiện rồi vỡ và biến mất', svg('0 0 250 78', `
    <circle cx="49" cy="32" r="16" fill="#659bbd" fill-opacity=".25" stroke="#365b71" stroke-width="2"/>
    <path d="M75 32h36m-7-6 7 6-7 6" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M154 31l-17-9m21 4-2-15m10 15 15-12m-15 23 17 6m-23-3-2 15m-12-20-14 6" stroke="#aa8650" stroke-width="2"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="49" y="69">Bọt nổi</text><text x="159" y="69">Vỡ tan</text></g>
  `)),
  'draw-a-line': () => figure('draw-a-line', 'Một đường kẻ giữa hai nhóm làm ranh giới rõ ràng', svg('0 0 250 76', `
    <g fill="#568a78" opacity=".7"><circle cx="50" cy="24" r="7"/><circle cx="75" cy="47" r="7"/><circle cx="37" cy="53" r="7"/></g>
    <g fill="#aa8650" opacity=".75"><circle cx="164" cy="22" r="7"/><circle cx="204" cy="42" r="7"/><circle cx="173" cy="59" r="7"/></g>
    <path d="M117 9v58" stroke="currentColor" stroke-width="2.5"/>
  `)),
  'turns-to-loss': () => figure('turns-to-loss', 'Đường kết quả đi qua mốc không, từ lãi sang lỗ', svg('0 0 250 82', `
    <path d="M14 39h196" fill="none" stroke="currentColor" opacity=".55" stroke-dasharray="4 4"/>
    <path d="M30 19q62-8 98 20t63 24m-4-7 4 7-8 3" fill="none" stroke="#a24a40" stroke-width="3"/>
    <g fill="currentColor" font-size="12"><text x="219" y="43">0</text><text x="29" y="12">Lãi</text><text x="196" y="69">Lỗ</text></g>
  `)),
  'sparse-seats': () => figure('sparse-seats', 'Một hàng ghế có vài người ngồi và nhiều ghế trống xen giữa', svg('0 0 250 75', `
    <g stroke="#568a78" fill="none" stroke-width="2">
      <rect x="13" y="23" width="22" height="22" rx="4"/><rect x="43" y="23" width="22" height="22" rx="4"/><rect x="73" y="23" width="22" height="22" rx="4"/><rect x="103" y="23" width="22" height="22" rx="4"/><rect x="133" y="23" width="22" height="22" rx="4"/><rect x="163" y="23" width="22" height="22" rx="4"/><rect x="193" y="23" width="22" height="22" rx="4"/>
    </g>
    <g fill="#aa8650"><circle cx="24" cy="34" r="7"/><circle cx="114" cy="34" r="7"/><circle cx="204" cy="34" r="7"/></g>
    <text x="114" y="66" text-anchor="middle" font-size="12" fill="currentColor">Chỉ có vài chỗ có người</text>
  `)),
  'fits-in-bag': () => figure('fits-in-bag', 'Cuốn sách nằm trong túi và khóa túi đóng lại được', svg('0 0 250 75', `
    <path d="M51 24h148l-10 43H61Z" fill="#568a78" fill-opacity=".2" stroke="#568a78" stroke-width="2"/>
    <rect x="101" y="32" width="48" height="28" rx="3" fill="#aa8650" fill-opacity=".45" stroke="#aa8650"/>
    <path d="M52 24h144m-22 0v10h10V24" fill="none" stroke="#568a78" stroke-width="3"/>
    <text x="126" y="15" fill="currentColor" font-size="13" text-anchor="middle">Nằm gọn, khóa được túi</text>
  `)),
  'tangled-threads': () => figure('tangled-threads', 'Hai sợi chỉ quấn thành nút rối ở giữa', svg('0 0 250 73', `
    <path d="M13 55c32 0 100-48 119-39 31 14-33 62-42 31-7-27 98-27 146 0" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M13 21c58 0 68 55 111 37 24-10 27-44 2-44-21 0-23 37 17 34 40-3 58-28 93-28" fill="none" stroke="#aa8650" stroke-width="3"/>
  `)),
  'strength-depleted': () => figure('strength-depleted', 'Thanh sức lực trước đó đầy, sau đó trở về vạch không', svg('0 0 250 78', `
    <g fill="none" stroke="#568a78" stroke-width="2"><rect x="23" y="20" width="78" height="28" rx="4"/><rect x="149" y="20" width="78" height="28" rx="4"/></g>
    <rect x="27" y="24" width="70" height="20" rx="2" fill="#568a78"/>
    <path d="M109 34h31m-8-5 8 5-8 5" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="62" y="70" fill="currentColor" font-size="12" text-anchor="middle">Còn sức</text><text x="188" y="70" fill="currentColor" font-size="12" text-anchor="middle">Sức cạn</text>
  `)),
  'knot-loosens': () => figure('knot-loosens', 'Dây chuyển từ có nút thắt sang hai đầu tách khỏi nhau', svg('0 0 250 72', `
    <path d="M14 37h26q26-30 40-7T55 45q-16-9 23-10h23" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M110 36h30m-8-5 8 5-8 5" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M151 46q16-19 28-13m9-1q21 14 47-9" fill="none" stroke="#568a78" stroke-width="3"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="56" y="66">Còn nút</text><text x="194" y="66">Tuột nút</text></g>
  `)),
  'show-through-paper': () => figure('show-through-paper', 'Một phần hình được nhìn thấy mờ qua tờ giấy mỏng', svg('0 0 250 78', `
    <circle cx="108" cy="38" r="22" fill="#568a78"/>
    <rect x="108" y="9" width="81" height="58" rx="4" fill="#f1e4cc" fill-opacity=".78" stroke="#aa8650" stroke-width="2"/>
    <path d="M128 39h64" fill="none" stroke="currentColor" opacity=".45"/>
    <text x="197" y="42" fill="currentColor" font-size="12">Giấy</text>
  `)),
  'water-beads': () => figure('water-beads', 'Giọt nổi trên bề mặt và lăn theo chiều dốc', svg('0 0 250 75', `
    <path d="M12 34l225 29" stroke="#aa8650" stroke-width="5"/>
    <path d="M53 16q12 11 12 16a12 8 0 1 1-24 0q0-5 12-16Zm97 14q12 11 12 16a12 8 0 1 1-24 0q0-5 12-16Z" fill="#659bbd" stroke="#365b71"/>
    <path d="M73 27l55 7m-8-6 8 6-9 3" fill="none" stroke="#365b71" stroke-width="2"/>
  `)),
  'time-slot': () => figure('time-slot', 'Một khối ba mươi phút được tách khỏi lịch để dành cho tư vấn', svg('0 0 250 80', `
    <rect x="19" y="13" width="212" height="26" rx="4" fill="#568a78" fill-opacity=".17" stroke="#568a78"/>
    <path d="M62 13v26m43-26v26m43-26v26m43-26v26" stroke="#568a78" opacity=".55"/>
    <rect x="106" y="14" width="41" height="24" fill="#aa8650" fill-opacity=".55"/>
    <path d="M127 40v16m-5-5 5 5 5-5" fill="none" stroke="#aa8650" stroke-width="2"/>
    <text x="127" y="73" fill="currentColor" font-size="13" text-anchor="middle">Dành 30 phút để tư vấn</text>
  `)),
  'idea-flash': () => figure('idea-flash', 'Một ý mới bất chợt xuất hiện như một chớp sáng', svg('0 0 250 75', `
    <path d="M15 40h85m-62-8h50m-68 16h68" fill="none" stroke="#568a78" opacity=".4" stroke-width="2"/>
    <path d="M124 7l-19 32h17l-10 27 36-40h-21l13-19Z" fill="#aa8650" opacity=".8"/>
    <text x="157" y="40" fill="currentColor" font-size="13">Ý nghĩ lóe lên</text>
  `)),
  'faint-sound': () => figure('faint-sound', 'Những vạch nhỏ là tiếng tích tắc cần tập trung để nghe', svg('0 0 250 78', `
    <path d="M14 36h33l4-6 4 12 4-6h43l4-6 4 12 4-6h43l4-6 4 12 4-6h67" fill="none" stroke="#568a78" stroke-width="2"/>
    <g fill="none" stroke="#aa8650" opacity=".65"><circle cx="55" cy="36" r="13"/><circle cx="110" cy="36" r="13"/><circle cx="165" cy="36" r="13"/></g>
    <text x="125" y="68" fill="currentColor" font-size="13" text-anchor="middle">Tích · tắc · tích</text>
  `)),
  'intonation-contour': () => figure('intonation-contour', 'Đường cao độ của giọng lúc lên, lúc xuống', svg('0 0 250 75', `
    <path d="M13 57H237" stroke="currentColor" opacity=".34"/>
    <path d="M20 43q29 1 48-16t35 6q17 19 36 6t35-17q16-1 34 14l22 11" fill="none" stroke="#568a78" stroke-width="3"/>
    <circle cx="174" cy="22" r="4" fill="#aa8650"/><circle cx="230" cy="47" r="4" fill="#aa8650"/>
    <text x="175" y="14" fill="currentColor" font-size="12" text-anchor="middle">Giọng lên</text><text x="229" y="71" fill="currentColor" font-size="12" text-anchor="end">Giọng xuống</text>
  `)),
  'lattice-grid': () => figure('lattice-grid', 'Các thanh ngang dọc cắt nhau và tạo nhiều ô lưới', svg('0 0 250 75', `
    <rect x="70" y="8" width="112" height="59" rx="3" fill="#568a78" fill-opacity=".14" stroke="#568a78" stroke-width="2"/>
    <path d="M98 8v59m28-59v59m28-59v59M70 28h112M70 47h112" stroke="#aa8650" stroke-width="3"/>
    <rect x="127" y="29" width="26" height="17" fill="#568a78" opacity=".37"/>
  `)),
  'height-drop': () => figure('height-drop', 'Mũi tên đo phần chênh cao giữa mặt nước trên và dưới', svg('0 0 250 79', `
    <path d="M20 20h97v43h104" fill="none" stroke="#659bbd" stroke-width="4"/>
    <path d="M117 22h91m0 41h-87" stroke="currentColor" opacity=".4" stroke-dasharray="3 4"/>
    <path d="M174 24v37m-5-32 5-5 5 5m-10 27 5 5 5-5" fill="none" stroke="#aa8650" stroke-width="2.5"/>
    <text x="183" y="46" fill="currentColor" font-size="12">Độ chênh</text>
  `)),
  'light-block': () => figure('light-block', 'Tấm chắn nằm giữa nguồn sáng và vùng bóng phía sau', svg('0 0 250 82', `
    <circle cx="35" cy="34" r="11" fill="#aa8650"/>
    <path d="M49 34h63m-63-5 63-15M49 39l63 15" stroke="#aa8650" stroke-width="2.5"/>
    <path d="M124 16l90-8v52l-90-8Z" fill="currentColor" opacity=".16"/>
    <path d="M118 12v44" stroke="#568a78" stroke-width="8"/>
    <g fill="currentColor" text-anchor="middle" font-size="12"><text x="45" y="75">Đèn</text><text x="117" y="75">Tấm chắn</text><text x="187" y="75">Vùng bóng</text></g>
  `)),
  'mountain-chain': () => figure('mountain-chain', 'Ba đỉnh núi nối tiếp trên cùng một đường chân trời', svg('0 0 250 73', `
    <path d="M10 61l41-42 32 28 39-39 37 39 35-32 45 46Z" fill="#568a78" fill-opacity=".22" stroke="#568a78" stroke-width="2"/>
    <g fill="#aa8650"><circle cx="51" cy="19" r="4"/><circle cx="122" cy="8" r="4"/><circle cx="194" cy="15" r="4"/></g>
  `)),
  'turn-a-page': () => figure('turn-a-page', 'Góc trang bên phải được nhấc lên để lật sang trái', svg('0 0 250 79', `
    <path d="M125 30q-37-17-89-4v41q53-12 89 2 36-14 89-2V26q-52-13-89 4Z" fill="#568a78" fill-opacity=".17" stroke="#568a78" stroke-width="2"/>
    <path d="M125 30v38m4-37q41-22 73-21l-10 40-63 15" fill="#aa8650" fill-opacity=".22" stroke="#aa8650" stroke-width="2"/>
    <path d="M195 19Q148-8 96 20m5-8-5 8 10 0" fill="none" stroke="currentColor" stroke-width="2"/>
  `)),
  'gap-narrows': () => figure('gap-narrows', 'Trên cùng thang đo, chênh lệch giảm từ năm điểm còn hai điểm', svg('0 0 250 82', `
    <g fill="none" stroke="#568a78" stroke-width="6" stroke-linecap="round"><path d="M68 25h150"/><path d="M68 60h150"/></g>
    <g fill="none" stroke="#aa8650" stroke-width="2"><path d="M118 15v20m0-10h100m0-10v20"/><path d="M178 50v20m0-10h40m0-10v20"/></g>
    <g fill="currentColor" font-size="12"><text x="9" y="29">Trước</text><text x="9" y="64">Sau</text><text x="168" y="12" text-anchor="middle">5 điểm</text><text x="198" y="79" text-anchor="middle">2 điểm</text></g>
  `)),
  'ticket-allocation': () => figure('ticket-allocation', 'Mười vé được phân thành sáu vé cho nhóm A và bốn vé cho nhóm B', svg('0 0 250 80', `
    <g fill="#568a78" fill-opacity=".17" stroke="#568a78"><rect x="8" y="26" width="61" height="28" rx="5"/><rect x="144" y="5" width="98" height="28" rx="5"/><rect x="144" y="47" width="98" height="28" rx="5"/></g>
    <path d="M69 40h41V19h34m-6-4 6 4-6 4m-28 17v21h34m-6-4 6 4-6 4" fill="none" stroke="#aa8650" stroke-width="2"/>
    <g text-anchor="middle" fill="currentColor" font-size="12"><text x="38" y="44">10 vé</text><text x="193" y="23">Nhóm A: 6 vé</text><text x="193" y="65">Nhóm B: 4 vé</text></g>
  `)),
  'connection-break': () => figure('connection-break', 'Một chỗ đứt giữa hai đầu làm tín hiệu không đi qua được', svg('0 0 250 70', `
    <circle cx="22" cy="29" r="8" fill="#568a78"/><circle cx="228" cy="29" r="8" fill="#568a78"/>
    <path d="M31 29h65m58 0h65" stroke="#568a78" stroke-width="3"/>
    <path d="m112 21 26 16m0-16-26 16" stroke="#a24a40" stroke-width="3"/>
    <text x="125" y="64" text-anchor="middle" fill="currentColor" font-size="13">Mất kết nối</text>
  `)),
  'center-of-gravity': () => figure('center-of-gravity', 'Thanh nằm ngang khi điểm tựa ở đúng dưới trọng tâm', svg('0 0 250 79', `
    <path d="M45 34h160" stroke="#568a78" stroke-width="7" stroke-linecap="round"/>
    <path d="M125 38l-27 25h54Z" fill="#aa8650" opacity=".66"/>
    <circle cx="125" cy="34" r="6" fill="#a24a40"/>
    <path d="M125 28V19" stroke="#a24a40" stroke-width="1.5"/>
    <text x="125" y="14" text-anchor="middle" font-size="13" fill="currentColor">Trọng tâm</text>
  `)),
  'river-join': () => figure('river-join', 'Hai nhánh sông từ bên trái nhập lại thành một dòng', svg('0 0 250 80', `
    <path d="M17 13c63 0 66 26 106 26m-106 27c63 0 66-27 106-27h112" fill="none" stroke="#659bbd" stroke-width="7" stroke-linecap="round"/>
    <path d="M158 39h40m-8-6 8 6-8 6" fill="none" stroke="#365b71" stroke-width="2"/>
    <circle cx="123" cy="39" r="5" fill="#365b71"/>
    <text x="125" y="71" font-size="13" text-anchor="middle" fill="currentColor">Điểm nhập dòng</text>
  `)),
  'suitable-temperature': () => figure('suitable-temperature', 'Khoảng nhiệt độ thích hợp nằm giữa hai vùng quá lạnh và quá nóng', svg('0 0 250 75', `
    <rect x="13" y="24" width="72" height="16" rx="5" fill="#659bbd" opacity=".48"/>
    <rect x="87" y="22" width="76" height="20" rx="5" fill="#568a78"/>
    <rect x="165" y="24" width="72" height="16" rx="5" fill="#c16b60" opacity=".55"/>
    <g text-anchor="middle" fill="currentColor" font-size="12"><text x="49" y="61">Quá lạnh</text><text x="125" y="61">Vừa mức</text><text x="200" y="61">Quá nóng</text></g>
  `)),
  'miniature-map': () => figure('miniature-map', 'Các đường chính giữ nguyên hình khi thu từ khung lớn vào khung nhỏ', svg('0 0 250 77', `
    <rect x="17" y="5" width="94" height="63" rx="5" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="M7 45l26-24 21 12 23-18M35 22V8m19 25v18" transform="translate(21 7)" fill="none" stroke="#aa8650" stroke-width="2"/>
    <path d="M122 37h33m-7-6 7 6-7 6" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect x="168" y="18" width="62" height="43" rx="5" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="M7 45l26-24 21 12 23-18M35 22V8m19 25v18" transform="translate(171 20) scale(.65)" fill="none" stroke="#aa8650" stroke-width="3"/>
  `)),
  trapezoid: () => figure('trapezoid', 'Hình thang có đáy trên và đáy dưới song song', svg('0 0 250 83', `
    <path d="M83 21h84l34 45H49Z" fill="#568a78" fill-opacity=".16" stroke="#568a78" stroke-width="2"/>
    <path d="M83 21h84M49 66h152" stroke="#aa8650" stroke-width="4"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="125" y="13">Đáy trên</text><text x="125" y="81">Đáy dưới</text></g>
  `)),
  plateau: () => figure('plateau', 'Mặt đất cao và tương đối bằng nằm trên hai sườn dốc', svg('0 0 250 76', `
    <path d="M11 63h32l49-38h77l40 38h29v10H11Z" fill="#568a78" fill-opacity=".20" stroke="#568a78" stroke-width="2"/>
    <path d="M92 25h77" stroke="#aa8650" stroke-width="5"/>
    <text x="130" y="14" fill="currentColor" font-size="13" text-anchor="middle">Mặt cao, khá bằng</text>
  `)),
  'parallel-lines': () => figure('parallel-lines', 'Hai công việc tiến hành cùng lúc theo hai mũi tên song song', svg('0 0 250 74', `
    <path d="M20 35h203m-9-6 9 6-9 6" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M20 65h203m-9-6 9 6-9 6" fill="none" stroke="#aa8650" stroke-width="3"/>
    <g fill="currentColor" font-size="13"><text x="22" y="26">Dịch văn bản</text><text x="22" y="56">Chuẩn bị hình</text></g>
  `)),
  'crossing-lines': () => figure('crossing-lines', 'Hai đường khác màu cắt nhau ở giữa', svg('0 0 250 72', `
    <path d="M15 12c76 0 115 48 215 48m-9-6 9 6-9 6" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M15 62c76 0 115-48 215-48m-9-6 9 6-9 6" fill="none" stroke="#aa8650" stroke-width="3"/>
    <circle cx="115" cy="36" r="5" fill="currentColor"/>
  `)),
  'wheel-spin': () => figure('wheel-spin', 'Bánh quay nhưng vị trí của xe không thay đổi', svg('0 0 250 80', `
    <path d="M11 65h222" stroke="#659bbd" stroke-width="4" opacity=".5"/>
    <path d="M49 46h113l19-18h33" fill="none" stroke="#568a78" stroke-width="3"/>
    <circle cx="93" cy="48" r="17" fill="none" stroke="#aa8650" stroke-width="4"/>
    <path d="M75 29a24 24 0 0 1 36 2m-8 0 8 0-1-8" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M93 39v18m-9-9h18" stroke="#aa8650" stroke-width="2"/>
    <text x="149" y="79" text-anchor="middle" fill="currentColor" font-size="12">Bánh quay, xe đứng tại chỗ</text>
  `)),
  'pick-up-drop-off': () => figure('pick-up-drop-off', 'Xe đưa khách từ khách sạn đến sân bay và đón về theo chiều ngược lại', svg('0 0 260 78', `
    <g fill="currentColor" font-size="12"><text x="5" y="44">Khách sạn</text><text x="205" y="44">Sân bay</text></g>
    <path d="M75 25h110m-7-6 7 6-7 6" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M185 54H75m7-6-7 6 7 6" fill="none" stroke="#aa8650" stroke-width="3"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="130" y="14">Đưa đi</text><text x="130" y="73">Đón về</text></g>
  `)),
  'line-break': () => figure('line-break', 'Con trỏ rời cuối dòng trên rồi về đầu dòng dưới', svg('0 0 250 75', `
    <path d="M25 19h129M25 59h129" fill="none" stroke="#568a78" stroke-width="2" opacity=".4"/>
    <path d="M162 10v18M27 49v18" stroke="#aa8650" stroke-width="3"/>
    <path d="M171 19h19v21H33m8-6-8 6 8 6" fill="none" stroke="currentColor" stroke-width="2"/>
  `)),
  'track-marks': () => figure('track-marks', 'Dấu chân còn lại ở nơi người đã đi qua', svg('0 0 250 73', `
    <path d="M18 63c52-8 107 5 158-14 27-10 41-21 53-34" fill="none" stroke="#568a78" opacity=".27" stroke-width="2"/>
    <g fill="#aa8650" opacity=".75"><ellipse cx="54" cy="53" rx="5" ry="9" transform="rotate(70 54 53)"/><ellipse cx="83" cy="61" rx="5" ry="9" transform="rotate(73 83 61)"/><ellipse cx="111" cy="47" rx="5" ry="9" transform="rotate(64 111 47)"/><ellipse cx="139" cy="52" rx="5" ry="9" transform="rotate(58 139 52)"/></g>
    <path d="M110 37l21-14h33" fill="none" stroke="currentColor" opacity=".6"/>
    <text x="170" y="26" fill="currentColor" font-size="13">Dấu còn lại</text>
  `)),
  'step-back': () => figure('step-back', 'Một bước tiến theo mũi tên trên, rồi một bước lùi theo mũi tên dưới', svg('0 0 250 80', `
    <g fill="currentColor" font-size="13" text-anchor="middle"><text x="125" y="15">Tiến một bước</text><text x="125" y="76">Lùi một bước</text></g>
    <path d="M62 26h126m-10-7 10 7-10 7" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M188 55H62m10-7-10 7 10 7" fill="none" stroke="#aa8650" stroke-width="3"/>
  `)),
  'cat-back': () => figure('cat-back', 'Nét cong lưng mèo nổi bật so với phần còn lại', svg('0 0 250 75', `
    <path d="M65 56c-28-5-35-27-14-36m19 34c11-40 62-49 101-6" fill="none" stroke="#568a78" stroke-width="3"/>
    <path d="M70 54l-3 16m80-22 3 22m21-22 9-13 7 6 8-4 2 11-9 11-18 3" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="M83 27q35-32 67-7" fill="none" stroke="#aa8650" stroke-width="2" stroke-dasharray="3 4"/>
  `)),
  'water-level': () => waterMeasure('water-level', 'Đo từ mốc quy ước đến mặt nước', 81),
  'water-depth': () => waterMeasure('water-depth', 'Đo từ mặt nước xuống đáy', 63),
  'water-gate': () => figure('water-gate', 'Bên trái cửa hạ chặn nước, bên phải cửa nâng cho nước đi qua', svg('0 0 260 78', `
    <g fill="#659bbd" opacity=".38"><path d="M12 32h50v23H12Z"/><path d="M147 42h102v13H147Z"/></g>
    <path d="M62 17v39M198 10v25" stroke="#aa8650" stroke-width="8"/>
    <path d="M159 47h72m-6-4 6 4-6 4" fill="none" stroke="#365b71" stroke-width="2"/>
    <g fill="currentColor" text-anchor="middle" font-size="13"><text x="63" y="73">Hạ cửa</text><text x="198" y="73">Nâng cửa</text></g>
  `)),
  'braille-cell': () => figure('braille-cell', 'Ô chữ nổi với sáu vị trí chấm, trong đó ba chấm nhô lên', svg('0 0 240 81', `
    <rect x="54" y="7" width="53" height="68" rx="8" fill="none" stroke="#568a78" stroke-width="2"/>
    <g fill="#568a78"><circle cx="70" cy="22" r="5"/><circle cx="70" cy="41" r="5"/><circle cx="90" cy="22" r="5"/></g>
    <g fill="none" stroke="#568a78" opacity=".55"><circle cx="70" cy="60" r="5"/><circle cx="90" cy="41" r="5"/><circle cx="90" cy="60" r="5"/></g>
    <path d="M96 22h30" fill="none" stroke="currentColor" opacity=".6"/>
    <text x="132" y="26" font-size="13" fill="currentColor">Chấm nổi</text>
  `)),
  'dotted-line': () => figure('dotted-line', 'Vạch chỉ đường cắt bằng những nét rời trên tờ giấy', svg('0 0 240 74', `
    <rect x="38" y="8" width="164" height="58" rx="5" fill="#aa8650" opacity=".16"/>
    <path d="M51 37h138" fill="none" stroke="#568a78" stroke-width="3" stroke-dasharray="5 6"/>
    <path d="M59 18h28m-28 37h28" fill="none" stroke="currentColor" opacity=".4"/>
  `)),
  'flashing-light': () => figure('flashing-light', 'Cùng một đèn theo thời gian: sáng, tắt, rồi sáng lại', svg('0 0 260 73', `
    <g fill="#aa8650"><circle cx="52" cy="32" r="14"/><circle cx="208" cy="32" r="14"/></g>
    <circle cx="130" cy="32" r="14" fill="none" stroke="currentColor" opacity=".45"/>
    <path d="M77 32h26m-6-5 6 5-6 5m58-5h26m-6-5 6 5-6 5" fill="none" stroke="currentColor" opacity=".65"/>
    <g fill="currentColor" text-anchor="middle" font-size="13"><text x="52" y="66">Sáng</text><text x="130" y="66">Tắt</text><text x="208" y="66">Sáng</text></g>
  `)),
  'tree-rings': () => figure('tree-rings', 'Ba vòng sinh trưởng lồng nhau trên mặt cắt gốc cây', svg('0 0 250 82', `
    <ellipse cx="81" cy="41" rx="44" ry="36" fill="#aa8650" fill-opacity=".18" stroke="#aa8650" stroke-width="2"/>
    <g fill="none" stroke="#8a6239" stroke-width="1.7">
      <ellipse cx="81" cy="41" rx="32" ry="26"/><ellipse cx="81" cy="41" rx="21" ry="17"/><ellipse cx="81" cy="41" rx="10" ry="8"/>
    </g>
    <path d="M108 28h40" stroke="currentColor" opacity=".65"/>
    <text x="154" y="32" font-size="13" fill="currentColor">Một vòng</text>
  `)),
  'trunk-line': () => figure('trunk-line', 'Các đường nhánh nhập vào tuyến chính', svg('0 0 260 71', `
    <path d="M36 12l51 34m33-34 30 34m51-34 24 34" fill="none" stroke="#aa8650" stroke-width="2.5"/>
    <path d="M15 46h230m-11-7 11 7-11 7" fill="none" stroke="#568a78" stroke-width="4"/>
    <text x="130" y="67" text-anchor="middle" font-size="13" fill="currentColor">Tuyến chính</text>
  `)),
  'through-tunnel': () => figure('through-tunnel', 'Đường hầm xuyên từ cửa bên này núi sang cửa bên kia', svg('0 0 250 73', `
    <path d="M41 58l53-37 18 9 27-24 59 52Z" fill="#568a78" fill-opacity=".20" stroke="#568a78" stroke-width="2"/>
    <path d="M24 52h196m-9-7 9 7-9 7" fill="none" stroke="#aa8650" stroke-width="3"/>
    <circle cx="50" cy="52" r="5" fill="currentColor"/><circle cx="191" cy="52" r="5" fill="currentColor"/>
  `)),
  'thermal-barrier': () => figure('thermal-barrier', 'Lớp cách nhiệt làm chậm nhiệt truyền từ trong ra ngoài', svg('0 0 260 83', `
    <rect x="12" y="11" width="106" height="38" rx="7" fill="#c16b60" opacity=".17"/>
    <rect x="143" y="11" width="105" height="38" rx="7" fill="#659bbd" opacity=".19"/>
    <rect x="119" y="7" width="22" height="47" rx="4" fill="#568a78"/>
    <path d="M44 30h64m-8-7 8 7-8 7" stroke="#a24a40" stroke-width="3" fill="none"/>
    <path d="M150 30h26m-6-5 6 5-6 5" stroke="#a24a40" stroke-width="2" stroke-dasharray="3 3" fill="none" opacity=".65"/>
    <path d="M130 55v10" stroke="#568a78" stroke-width="2"/>
    <text x="130" y="78" text-anchor="middle" fill="currentColor" font-size="13">Lớp cách nhiệt</text>
  `)),
  'torn-piece': () => figure('torn-piece', 'Một góc ảnh bị rách rời khỏi tấm ảnh', svg('0 0 260 77', `
    <path d="M58 9h104v25l-22 7 7 11-26 13H58Z" fill="#568a78" fill-opacity=".17" stroke="#568a78" stroke-width="2"/>
    <circle cx="82" cy="28" r="6" fill="#aa8650"/>
    <path d="m69 54 21-18 12 10 15-14 15 12" fill="none" stroke="#568a78" stroke-width="2"/>
    <path d="m177 46 24-9v35h-44l26-13Z" fill="#aa8650" fill-opacity=".27" stroke="#aa8650" stroke-width="2"/>
  `)),
  'high-tide': () => tideDiagram(true),
  'low-tide': () => tideDiagram(false),
  'lingering-heat': () => figure('lingering-heat', 'Dải nóng kéo dài qua mốc lập thu', svg('0 0 260 78', `
    <path d="M14 54H244m-8-6 8 6-8 6" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".55"/>
    <path d="M21 33H113" stroke="#aa8650" stroke-width="12" stroke-linecap="round"/>
    <path d="M125 33H205" stroke="#c16b60" stroke-width="12" stroke-linecap="round"/>
    <path d="M119 21V59" stroke="currentColor" stroke-dasharray="3 3"/>
    <g fill="currentColor" font-size="12" text-anchor="middle"><text x="162" y="15">Nóng còn kéo dài</text><text x="119" y="73">Lập thu</text></g>
  `)),
  'accept-adopt': () => figure('accept-adopt', 'Phân biệt tiếp nhận nghiêm túc, chấp nhận và áp dụng', `
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px"><div style="min-width:0;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:5px"><strong lang="ja">受け止める</strong><small lang="ja">うけとめる</small>${svg('0 0 100 65', "<circle cx=\"50\" cy=\"10\" r=\"7\" fill=\"#aa8650\"/><path d=\"M50 20V36M45 31L50 36 55 31\" stroke=\"#aa8650\" stroke-width=\"2\" fill=\"none\"/><path d=\"M23 34Q25 62 50 54Q75 62 77 34\" stroke=\"#568a78\" stroke-width=\"4\" fill=\"none\"/><circle cx=\"50\" cy=\"46\" r=\"7\" fill=\"#aa8650\"/>")}<small lang="vi">Tiếp nhận nghiêm túc, chưa chắc đã đồng ý.</small><small lang="ja">意見を受け止める</small></div>
<div style="min-width:0;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:5px"><strong lang="ja">受け入れる</strong><small lang="ja">うけいれる</small>${svg('0 0 100 65', "<path d=\"M35 9H87V58H35V42M35 9V23\" stroke=\"#568a78\" stroke-width=\"2\" fill=\"#568a78\" fill-opacity=\".08\"/><circle cx=\"12\" cy=\"32\" r=\"7\" fill=\"#aa8650\"/><path d=\"M22 32H59M53 26L59 32 53 38\" stroke=\"#aa8650\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"72\" cy=\"32\" r=\"7\" fill=\"#568a78\"/>")}<small lang="vi">Chấp nhận, cho phép tiếp nhận vào.</small><small lang="ja">意見を受け入れる</small></div>
<div style="min-width:0;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:5px"><strong lang="ja">取り入れる</strong><small lang="ja">とりいれる</small>${svg('0 0 100 65', "<rect x=\"45\" y=\"8\" width=\"45\" height=\"50\" rx=\"3\" stroke=\"#568a78\" fill=\"none\"/><g fill=\"#568a78\"><rect x=\"53\" y=\"16\" width=\"12\" height=\"12\" rx=\"2\"/><rect x=\"70\" y=\"16\" width=\"12\" height=\"12\" rx=\"2\"/></g><g fill=\"#aa8650\"><rect x=\"7\" y=\"37\" width=\"12\" height=\"12\" rx=\"2\"/><rect x=\"53\" y=\"37\" width=\"12\" height=\"12\" rx=\"2\"/></g><path d=\"M25 43H46M40 37L46 43 40 49\" stroke=\"#aa8650\" stroke-width=\"2\" fill=\"none\"/>")}<small lang="vi">Tiếp thu và đưa vào sử dụng.</small><small lang="ja">意見を取り入れる</small></div></div>`),
  'togaru-otoru': () => figure('togaru-otoru', 'Phân biệt 尖る và 劣る bằng hình ảnh và cấu tạo chữ', `
    <div class="memory-pair" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:left">
      <div><strong lang="ja">尖る（とがる）</strong><small lang="vi">TIÊM · Nhọn, sắc nhọn</small>
        ${svg('0 0 140 75','<rect x="8" y="24" width="85" height="29" rx="2" fill="#aa8650"/><path d="M93 24L132 38.5 93 53Z" fill="#d9bd92"/><path d="M119 33L132 38.5 119 44Z" fill="currentColor"/><path d="M130 8V25m-5-5 5 5 5-5" fill="none" stroke="#c16b60" stroke-width="2"/>')}
        <strong lang="ja">尖って（とがって）</strong><small lang="ja">鉛筆の先が尖っている。</small><small lang="vi">Đầu bút chì nhọn.</small>
        <strong lang="ja" style="font-size:1.3em"><span style="color:#568a78">小</span>＋<span style="color:#aa8650">大</span>＝尖</strong><small lang="vi">Trên nhỏ, dưới lớn → hình chóp nhọn.</small>
      </div>
      <div><strong lang="ja">劣る（おとる）</strong><small lang="vi">LIỆT · Kém hơn, thua kém</small>
        ${svg('0 0 140 75','<rect x="24" y="8" width="35" height="48" rx="3" fill="#568a78"/><rect x="82" y="35" width="35" height="21" rx="3" fill="#c16b60"/><g font-size="11" fill="currentColor" text-anchor="middle"><text x="41" y="70">優れる</text><text x="99" y="70">劣る</text></g>')}
        <strong lang="ja">劣って（おとって）</strong><small lang="ja">性能が劣っている。</small><small lang="vi">Hiệu năng kém hơn.</small>
        <strong lang="ja" style="font-size:1.3em"><span style="color:#568a78">少</span>＋<span style="color:#aa8650">力</span>＝劣</strong><small lang="vi">少ない力 — Ít sức mạnh → thua kém.</small>
      </div>
    </div>`),
  'kakou-homophones': () => figure('kakou-homophones', 'Ba từ đồng âm かこう: gia công, suy giảm, cửa sông', `
    <div lang="ja" style="display:grid;gap:10px">
      <div style="display:flex;align-items:center;gap:12px"><div style="flex:1"><strong>加工（かこう）</strong><br/><small lang="vi">GIA CÔNG · Chế biến, gia công</small><br/><small>食品加工 — Chế biến thực phẩm</small></div><div style="width:92px;flex-shrink:0">${svg('0 0 100 65', '<rect x="5" y="18" width="25" height="28" rx="3" fill="#aa8650"/><path d="M37 32H61m-7-6 7 6-7 6" stroke="currentColor" fill="none" stroke-width="2"/><g fill="#568a78"><rect x="68" y="19" width="26" height="8" rx="2"/><rect x="68" y="31" width="26" height="8" rx="2"/><rect x="68" y="43" width="26" height="8" rx="2"/></g>')}</div></div>
      <div style="display:flex;align-items:center;gap:12px;border-top:1px solid rgba(128,128,128,.3);padding-top:10px"><div style="flex:1"><strong>下降（かこう）</strong><br/><small lang="vi">HẠ GIÁNG · Đi xuống, suy giảm</small><br/><small>気温が下降する — Nhiệt độ giảm</small></div><div style="width:92px;flex-shrink:0">${svg('0 0 100 65','<path d="M10 8V56H94" stroke="currentColor" opacity=".4" fill="none"/><path d="M15 12 36 25 53 19 88 49m-12-1 12 1-2-12" stroke="#c16b60" stroke-width="3" fill="none"/>')}</div></div>
      <div style="display:flex;align-items:center;gap:12px;border-top:1px solid rgba(128,128,128,.3);padding-top:10px"><div style="flex:1"><strong>河口（かこう）</strong><br/><small lang="vi">HÀ KHẨU · Cửa sông</small><br/><small>川の河口 — Cửa sông</small></div><div style="width:92px;flex-shrink:0">${svg('0 0 100 65','<path d="M42 0Q70 20 41 39L14 65H95L62 39Q88 15 62 0Z" fill="#659bbd" opacity=".7"/><path d="M0 53Q25 47 50 53T100 53V65H0Z" fill="#659bbd"/>')}</div></div>
    </div>`),
  rust: () => figure('rust', '金 và 青 tạo thành mặt chữ 錆; liên tưởng kim loại bị gỉ', svg('0 0 250 82', `
    <g text-anchor="middle" font-weight="700" font-size="39">
      <text x="43" y="43" fill="#aa8650" lang="ja">金</text>
      <text x="125" y="43" fill="#568a78" lang="ja">青</text>
      <text x="209" y="43" fill="currentColor" lang="ja">錆</text>
    </g>
    <g fill="currentColor" font-size="22" text-anchor="middle"><text x="85" y="39">+</text><text x="166" y="39">=</text></g>
    <g fill="currentColor" font-size="13" text-anchor="middle"><text x="43" y="66">Kim loại</text><text x="125" y="66">Xanh</text><text x="209" y="66">Gỉ</text></g>
  `)),
  'sharp-dull': () => figure('sharp-dull', 'Đặt cạnh nhau chữ, cách đọc và hình mũi sắc hoặc cùn', `
    <div class="memory-pair">
      <div><strong>鋭い（するどい）</strong><small>金 ＋ <b>兑</b></small>
      ${svg('0 0 100 32', '<path class="memory-hill" d="M8 8h83L8 26Z"/>')}
      <small lang="vi">Sắc bén. “Sắc” gợi âm す.</small></div>
      <span class="memory-arrow" aria-hidden="true">↔</span>
      <div><strong>鈍い（にぶい）</strong><small>金 ＋ <b>屯</b></small>
      ${svg('0 0 100 32', '<path d="M8 8h66q13 1 18 9-5 8-18 9H8Z" fill="#edd0b1" stroke="#9a6242" stroke-width="2"/>')}
      <small lang="vi">Cùn. Nét dưới của 屯 cong, gợi đầu tù.</small></div>
    </div>
    <figcaption lang="vi">Hình mũi dao và âm “sắc” chỉ dùng để liên tưởng.</figcaption>`),
  eel: () => figure('eel', 'Thúc con lươn bơi nhanh hơn', svg('0 0 260 72', `
    <path class="memory-water" d="M9 58q15-5 30 0t30 0m116 0q15-5 30 0t30 0M20 15q13-5 26 0t26 0m124 0q13-5 26 0t26 0"/>
    <path class="memory-lead" d="M7 33h29M18 45h21"/>
    <path class="memory-eel" d="M47 46c22-30 35-31 50-15 13 14 21 20 36 15 16-5 22-18 38-18h10c10 0 16 7 9 12-5 5-13 1-20 4-14 6-19 15-35 18-20 5-31-4-43-18-14-18-24-14-45 2Z"/>
    <circle cx="180" cy="34" r="2.3" fill="var(--text)"/>
    <path class="memory-lead" d="M208 35h40m-10-9 10 9-10 9"/>`)),

  remaining: () => figure('remaining', 'Phần đã sử dụng và khoảng còn trống để cải thiện', `
    <div class="memory-space"><span>${ui.memoryUsedSpace}</span><strong>${ui.memoryFreeSpace}</strong></div>
    <figcaption lang="vi">Còn chỗ để làm thêm.</figcaption>`),

  threads: () => figure('threads', 'Hai sợi chỉ màu khác nhau bị rối, khó lần theo từng sợi', `
    <div class="memory-threads">
      ${svg('0 0 150 77', `
        <path d="M5 14c47 3 67 59 111 48 28-7 15-40-11-34-25 5-55 46-78 33C9 51 32 9 73 11c22 1 42 15 68 5" class="memory-thread-pink"/>
        <path d="M6 60c26-28 92-50 119-39 23 9 14 28-8 31-37 3-66-43-86-36C8 25 32 66 68 68c27 1 52-14 73-11" class="memory-thread-green"/>`)}
      <span class="memory-arrow" aria-hidden="true">→</span><div><strong>紛らわしい</strong><small lang="vi">Khó phân biệt</small></div>
    </div>`),

  choice: () => figure('choice', 'Có đường dễ nhưng người leo chủ động chọn đường dốc', `
    ${svg('0 0 250 76', `
      <path class="memory-hill" d="M12 67 101 17l29 22 25-13 79 41Z"/>
      <path class="memory-alternative" d="M28 61c41 3 87 4 116-7 21-7 40-11 68-3"/>
      <path class="memory-lead" d="M28 61 101 17m-13 2 13-2-6 12"/>
      <circle cx="28" cy="61" r="4" fill="var(--green-dark)"/>
      <path class="memory-lead" d="M101 17V5h18l-4 4 4 4h-18"/>`)}
    <div class="memory-key"><span><i aria-hidden="true"></i>${ui.memoryEasyPath}</span><strong><i aria-hidden="true"></i>${ui.memoryChosenPath}</strong></div>`),

  overview: () => figure('overview', 'Từ từng mảng riêng lẻ lùi ra để thấy toàn bộ bức tranh', `
    <div class="memory-overview">
      <div>${svg('0 0 80 52', `
        <rect x="5" y="4" width="70" height="44" rx="5" class="memory-viewfinder"/>
        <path d="M8 37 29 16l21 23m7-21h10m-5-5v10" class="memory-lead"/>`)}<small>${ui.memoryDetail}</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div>${svg('0 0 100 52', `
        <rect x="4" y="4" width="92" height="44" rx="5" class="memory-viewfinder"/>
        <path d="M7 38 31 15l16 17 13-9 19 15H7Z" class="memory-hill"/>
        <circle cx="75" cy="15" r="5" fill="#be744f"/>
        <path class="memory-water" d="M14 42h69"/>`)}<small>${ui.memoryWholeView}</small></div>
    </div>`),

  revenue: () => figure('revenue', 'Doanh thu 3.000 yên trừ chi phí 2.000 yên còn lợi nhuận 1.000 yên', `
    <div class="memory-equation">
      <div><span>収益</span><strong>3,000円</strong></div><span aria-hidden="true">−</span>
      <div><span>費用</span><strong>2,000円</strong></div><span aria-hidden="true">＝</span>
      <div><span>利益</span><strong>1,000円</strong></div>
    </div>`),

  media: () => figure('media', 'Cùng một quảng cáo đi qua ba kênh khác nhau để đến công chúng', `
    <div class="memory-media">
      <strong>${ui.memoryAd}</strong>
      ${svg('0 0 220 19', '<path class="memory-lead" d="M110 1v16M110 4 37 17m73-13 73 13"/>')}
      <div><span>${ui.memoryNewspaper}</span><span>${ui.memoryRadio}</span><span>SNS</span></div>
      ${svg('0 0 220 19', '<path class="memory-lead" d="M37 2l73 13L183 2m-73 0v14"/>')}
      <span>${ui.memoryAudience}</span>
    </div>`),

  cut: () => figure('cut', 'Chi phí sau khi gọt bớt ngắn hơn phần chi phí ban đầu', `
    <div class="memory-cut"><span>${ui.memoryBefore}</span><i aria-hidden="true"></i><span>${ui.memoryAfter}</span><i aria-hidden="true"></i></div>`),

  transfer: () => figure('transfer', 'Cùng một người được chuyển từ phòng kế toán sang phòng kinh doanh', `
    <div class="memory-pair">
      <div><strong>経理部</strong><small lang="vi">Phòng kế toán</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div><strong>営業部</strong><small lang="vi">Phòng kinh doanh</small></div>
    </div>`),

  handhold: () => figure('handhold', 'Tay bám vào chỗ vịn, người điều tra bám vào một manh mối để lần tiếp', `
    <div class="memory-pair">
      <div><strong>手 → 手すり</strong><small lang="vi">Bám tay vào chỗ vịn</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div><strong>捜査 → 手掛かり</strong><small lang="vi">Bám vào manh mối</small></div>
    </div>`),

  overlook: () => figure('overlook', 'Ba dòng cần xem, mắt nhảy từ dòng một sang dòng ba và bỏ sót dòng hai', `
    <ol class="memory-checklist"><li>✓ 1</li><li>2 · ${ui.memoryMissed}</li><li>✓ 3</li></ol>`),

  mismatch: () => figure('mismatch', 'Hai lời khai cùng một sự việc ghi hai giờ khác nhau', `
    <div class="memory-pair">
      <div><strong>${ui.memoryAccount} A</strong><small>10:00</small></div>
      <span class="memory-arrow" aria-hidden="true">≠</span>
      <div><strong>${ui.memoryAccount} B</strong><small>12:00</small></div>
    </div>`),

  stop: () => figure('stop', 'Lịch ban đầu có năm tập. Chương trình dừng hẳn ở tập ba', `
    <ol class="memory-episodes"><li>1</li><li>2</li><li>3</li><li><s>4</s></li><li><s>5</s></li></ol>
    <figcaption>${ui.memoryStopped}</figcaption>`),

  consult: () => figure('consult', 'Trao đổi với từng bên trước khi đưa đề xuất ra cuộc họp', `
    <div class="memory-pair">
      <div><strong>${ui.memoryBeforeMeeting}</strong><small lang="vi">Hỏi từng bên</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div><strong>${ui.memoryMeeting}</strong><small lang="vi">Đưa đề xuất ra bàn</small></div>
    </div>`),

  'dead-end': () => figure('dead-end', 'Mũi tên tiến vào ngõ cụt và dừng ở bức tường', svg('0 0 240 70', `
    <path class="memory-alternative" d="M14 20h198v31H14"/>
    <path class="memory-lead" d="M34 35h162m-11-8 11 8-11 8"/>
    <path class="memory-barrier" d="M211 10v50"/>`)),

  afterwave: () => figure('afterwave', 'Sỏi đã chìm, sóng vẫn lan xa', svg('0 0 240 76', `
    <ellipse class="memory-water" cx="120" cy="33" rx="102" ry="25"/>
    <ellipse class="memory-water" cx="120" cy="33" rx="69" ry="16"/>
    <ellipse class="memory-water" cx="120" cy="33" rx="35" ry="8"/>
    <path class="memory-alternative" d="M120 36v21"/>
    <ellipse cx="120" cy="64" rx="9" ry="4" fill="var(--brown)"/>`)),

  honest: () => spokenAndThought('honest', 'Làm nổi bật lời nghĩ thật trong lòng'),
  outward: () => spokenAndThought('outward', 'Làm nổi bật lời nói ra ngoài'),

  ceiling: () => figure('ceiling', 'Đường doanh số đi lên, chạm trần và chuyển sang đi ngang', svg('0 0 240 76', `
    <path class="memory-alternative" d="M19 64H224M19 64V12"/>
    <path class="memory-barrier" d="M86 23h129"/>
    <path class="memory-lead" d="M21 59 48 52l24-6 26-17h112"/>`)),

  'view-field': () => figure('view-field', 'Cửa hé chỉ thấy một cây. Mở cửa ra thấy cả công viên.', `
    <div class="memory-pair">
      <div>${svg('0 0 108 66', `
        <rect x="5" y="5" width="98" height="55" rx="4" class="memory-viewfinder"/>
        <path class="memory-hill" d="M41 49q13-7 26 0v11H41Z"/>
        <path class="memory-lead" d="M54 48V34"/>
        <circle cx="54" cy="29" r="10" class="memory-hill"/>
        <path d="M5 8q0-3 4-3h32v55H9q-4 0-4-4Zm62-3h32q4 0 4 4v47q0 4-4 4H67Z" fill="#dec5ad"/>
        <path d="M37 35h4m26 0h4" stroke="var(--brown)" stroke-width="2"/>`)}
        <strong>視野が狭い</strong><small lang="vi">Cửa hé, chỉ thấy một cây.</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div>${svg('0 0 108 66', `
        <rect x="5" y="5" width="98" height="55" rx="4" class="memory-viewfinder"/>
        <path class="memory-hill" d="M5 49q20-6 44 0 26-11 54 0v11H5Z"/>
        <circle cx="84" cy="18" r="6" fill="#be744f"/>
        <path class="memory-lead" d="M26 49V34m21 15V38m16 5h27m-27 4h27m-25 0v5m23-5v5"/>
        <circle cx="26" cy="29" r="10" class="memory-hill"/><circle cx="47" cy="34" r="8" class="memory-hill"/>`)}
        <strong>視野が広い</strong><small lang="vi">Mở cửa, thấy cả công viên.</small></div>
    </div>`),

  'time-zone': () => figure('time-zone', 'Cùng một lúc, đồng hồ Hà Nội chỉ 8 giờ và đồng hồ Tokyo chỉ 10 giờ', `
    <div class="memory-pair">
      <div><strong>08:00</strong><small>ハノイ</small></div>
      <strong class="memory-arrow">＋2時間</strong>
      <div><strong>10:00</strong><small>東京</small></div>
    </div>`),

  podium: () => figure('podium', 'Vị trí thứ nhất đứng cao nhất trên bục', `
    <div class="memory-podium"><span>2</span><strong>1</strong><span>3</span></div>`),

  plots: () => figure('plots', 'Ranh giới chia một mảnh đất thành ba ô riêng', svg('0 0 240 70', `
    <path class="memory-viewfinder" d="M43 8h155v54H43Z"/>
    <path class="memory-hill" d="M43 8h50v54H43Zm101 0h54v54h-54Z"/>
    <path class="memory-alternative" d="M93 8v54m51-54v54"/>`)),

  fall: () => figure('fall', 'Đường giá hạ dần theo thời gian', svg('0 0 240 70', `
    <path class="memory-alternative" d="M14 59h212M14 59V9"/>
    <path class="memory-lead" d="M20 13h42v10h44v11h44v12h49m-9-7 9 7-9 7"/>`)),

  hills: () => figure('hills', 'Con đường lên đồi, xuống thung lũng rồi lại lên', svg('0 0 240 66', `
    <path class="memory-hill" d="M10 50C37 50 39 9 64 9s29 42 56 42 38-32 61-32 29 23 49 28v11H10Z"/>
    <path class="memory-lead" stroke-dasharray="4 4" d="M10 50C37 50 39 9 64 9s29 42 56 42 38-32 61-32 29 23 49 28"/>`)),

  coordinates: () => figure('coordinates', 'Đi ba ô sang phải và hai ô lên để đến điểm (3, 2)', svg('0 0 200 88', `
    <path class="memory-water" d="M46 13h108m-108 17h108m-108 17h108m-108 17h108M46 13v51m21-51v51m21-51v51m21-51v51m21-51v51m24-51v51"/>
    <path class="memory-lead" d="M46 64h63V30"/>
    <circle cx="109" cy="30" r="4" fill="var(--green-dark)"/>
    <text x="116" y="25" font-size="12" fill="var(--green-dark)">(3, 2)</text>`)),

  buoyancy: () => figure('buoyancy', 'Nước đẩy quả bóng lên trên', svg('0 0 200 76', `
    <path d="M28 33q14-5 28 0t28 0 28 0 28 0 28 0v37H28Z" fill="#c7e0dc"/>
    <circle cx="100" cy="36" r="15" fill="#f1cfb4" stroke="var(--brown)" stroke-width="2"/>
    <path class="memory-lead" d="M100 67V53m-5 5 5-5 5 5"/>
    <path class="memory-water" d="M37 47h40m46 0h37"/>`)),

  'tree-rings': () => figure('tree-rings', 'Các vòng năm hiện rõ ở mặt cắt thân cây', svg('0 0 200 77', `
    <ellipse cx="87" cy="38" rx="53" ry="33" fill="#efd5ba"/>
    <g fill="none" stroke="#a46e50" stroke-width="2">
      <ellipse cx="87" cy="38" rx="48" ry="30"/>
      <ellipse cx="85" cy="39" rx="36" ry="22"/>
      <ellipse cx="83" cy="39" rx="24" ry="14"/>
      <ellipse cx="80" cy="40" rx="11" ry="7"/>
    </g>
    <path class="memory-lead" d="M163 26h-26m5-4-5 4 5 4"/>`)),

  layers: () => figure('layers', 'Ba dải đất đá xếp chồng trên một vách đất', svg('0 0 200 73', `
    <path d="M22 12q42-8 78 0t78 0v16q-42 8-78 0t-78 0Z" fill="#d6b58f"/>
    <path d="M22 28q42-8 78 0t78 0v17q-42 8-78 0t-78 0Z" fill="#c38e70"/>
    <path d="M22 45q42-8 78 0t78 0v17q-42 8-78 0t-78 0Z" fill="#8c6653"/>`)),

  balance: () => figure('balance', 'Hai đĩa cân nằm ngang bằng nhau', svg('0 0 200 75', `
    <path class="memory-hill" d="M100 13 86 65h28Z"/>
    <path class="memory-lead" d="M38 23h124m-112 0-14 28h28L50 23Zm100 0-14 28h28l-14-28Z"/>
    <path class="memory-barrier" d="M33 51h34m66 0h34"/>`)),

  fork: () => figure('fork', 'Một đường tách làm hai ngả', svg('0 0 200 72', `
    <path class="memory-lead" d="M17 36h56q16 0 29-12l16-14h58M73 36q16 0 29 12l16 14h58m-7-58 7 6-7 6m0 40 7 6-7 6"/>
    <circle cx="78" cy="36" r="4" fill="var(--green-dark)"/>`)),
  'cross-section': () => figure('cross-section', 'Cắt ngang quả táo làm lộ mặt cắt với hạt bên trong', svg('0 0 200 72', `
    <path d="M38 24c-13-10-27 0-27 15 0 23 17 30 27 22 10 8 27 1 27-22 0-15-14-25-27-15ZM151 24c-13-10-27 0-27 15 0 23 17 30 27 22 10 8 27 1 27-22 0-15-14-25-27-15Z" fill="#d9a684" stroke="#925f45" stroke-width="2"/>
    <path d="M151 30c-11-8-21 0-21 11 0 18 13 23 21 15 8 8 21 3 21-15 0-11-10-19-21-11Z" fill="#fff4cf"/>
    <path class="memory-lead" d="M38 23l5-12m39 29h27m-6-6 6 6-6 6"/>
    <path d="m148 38-4 5 3 3 4-5Zm8 0 4 5-3 3-4-5Z" fill="#76523c"/>`)),
  denominator: () => figure('denominator', 'Số bốn ở dưới vạch phân số là mẫu số', svg('0 0 200 72', `
    <circle cx="51" cy="36" r="24" class="memory-viewfinder"/>
    <path d="M51 36V12a24 24 0 0 1 24 24Z" fill="var(--sage)"/>
    <path class="memory-lead" d="M27 36h48M51 12v48m61-24h40"/>
    <text x="126" y="30" font-size="17">1</text>
    <rect x="116" y="41" width="32" height="25" rx="4" fill="var(--sage)"/>
    <text x="126" y="59" font-size="17" fill="var(--green-dark)">4</text>`)),
  'outside-range': () => figure('outside-range', 'Điện thoại nằm ngoài vòng phủ sóng', svg('0 0 200 72', `
    <ellipse cx="70" cy="36" rx="57" ry="26" class="memory-hill"/>
    <path class="memory-lead" d="M55 31q15-13 30 0m-25 6q10-8 20 0m-15 6q5-4 10 0"/>
    <rect x="151" y="15" width="25" height="43" rx="4" class="memory-viewfinder"/>
    <path class="memory-barrier" d="m158 31 10 10m0-10-10 10"/>`)),
  'margin-note': () => figure('margin-note', 'Một ghi chú nằm bên ngoài khung chữ, ở lề trang', svg('0 0 200 72', `
    <rect x="43" y="6" width="113" height="60" rx="3" class="memory-viewfinder"/>
    <rect x="53" y="13" width="63" height="46" class="memory-viewfinder"/>
    <path class="memory-alternative" d="M58 21h52m-52 9h52m-52 9h52m-52 9h52"/>
    <path class="memory-lead" d="M123 27q7-7 11 0t13 0m-24 10h22"/>`)),

  'side-by-side': () => figure('side-by-side', 'Hai cách ghi tên địa danh xuất hiện cạnh nhau trên một biển', `
    <div class="memory-pair">
      <div><strong lang="ja">東京</strong></div><span aria-hidden="true">｜</span>
      <div><strong lang="en">Tokyo</strong></div>
    </div>`),
  strait: () => figure('strait', 'Hai bờ với lối nước hẹp ở giữa để tàu đi qua', svg('0 0 200 72', `
    <rect x="8" y="4" width="184" height="64" rx="6" fill="#c4ded9"/>
    <path class="memory-hill" d="M8 4h57l16 11 8 18-17 20-5 15H8Zm184 0h-53l-8 13-19 17 10 17 18 17h52Z"/>
    <path d="M99 49h9l-1-14-4-7-3 7Z" fill="var(--card)" stroke="var(--brown)" stroke-width="1.5"/>
    <path class="memory-lead" d="M102 24V13m-4 4 4-4 4 4"/>`)),
  'sea-level': () => figure('sea-level', 'Đo từ vạch mực nước biển lên tới điểm đang xét', svg('0 0 200 72', `
    <path d="M10 55h180v12H10Z" fill="#c4ded9"/>
    <path class="memory-hill" d="M72 55l23-23 28 6 14-21h20l29 38Z"/>
    <path class="memory-alternative" d="M10 55h129m-92-33h90"/>
    <path class="memory-lead" d="M47 55V22m-5 5 5-5 5 5"/>
    <text x="15" y="50" font-size="12">0 m</text>
    <text x="54" y="18" font-size="12">100 m</text>`)),
  'price-spike': () => figure('price-spike', 'Đường giá đang thấp rồi tăng rất nhanh', svg('0 0 200 72', `
    <path class="memory-alternative" d="M17 58h171M17 58V9"/>
    <path class="memory-lead" d="M26 51 58 50l24 2 29-41h60m-7-5 7 5-7 5"/>`)),
  postbox: () => figure('postbox', 'Phong bì đi qua khe ở mặt trước hòm thư', svg('0 0 200 83', `
    <rect x="48" y="32" width="103" height="46" rx="5" class="memory-viewfinder"/>
    <path class="memory-barrier" d="M66 52h67"/>
    <rect x="84" y="7" width="31" height="20" rx="2" class="memory-viewfinder"/>
    <path class="memory-lead" d="m84 9 16 11 15-11m-15 21v13m-5-5 5 5 5-5"/>
  `)),
  'grace-period': () => figure('grace-period', 'Ba ngày được gia hạn nằm giữa hạn cũ và hạn mới', `
    <div class="memory-pair">
      <div lang="vi"><strong>Hạn cũ</strong><small>Ngày 10</small></div>
      <span class="memory-arrow" lang="vi">+ 3 ngày →</span>
      <div lang="vi"><strong>Hạn mới</strong><small>Ngày 13</small></div>
    </div>
    <figcaption lang="vi">Ba ngày được phép hoãn là 猶予.</figcaption>
  `),
  'blind-spot': () => figure('blind-spot', 'Chiếc xe bên cạnh nằm ngoài vùng nhìn qua gương', `
    ${svg('0 0 200 85', `
      <path class="memory-alternative" d="M16 8v69M67 8v69m67-69v69m51-69v69"/>
      <path class="memory-hill" d="m115 29-32 26v26h29Z"/>
      <rect x="96" y="12" width="25" height="42" rx="6" class="memory-viewfinder"/>
      <rect x="44" y="37" width="21" height="38" rx="6" fill="#eed0b7" stroke="#925f45" stroke-width="2"/>
      <path class="memory-lead" d="M54 28V14m-4 4 4-4 4 4M108 9V1"/>
    `)}
    <figcaption lang="vi">Xe màu cam ở ngoài vùng xanh mà gương nhìn thấy.</figcaption>
  `),
  'mid-slope': () => figure('mid-slope', 'Vị trí lưng chừng nằm trên sườn giữa chân và đỉnh', svg('0 0 200 76', `
    <path class="memory-hill" d="M13 69 102 10l85 59Z"/>
    <circle cx="61" cy="37" r="5" fill="#925f45"/>
    <path class="memory-alternative" d="M61 37h-30"/>
    <text x="5" y="33" font-size="13" lang="ja">中腹</text>
  `)),
  distillation: () => figure('distillation', 'Nước muối được đun, hơi đi qua ống lạnh rồi ngưng tụ vào bình hứng', `
    <div class="memory-pair">
      <div lang="vi"><strong>Nước muối</strong><small>Đun sôi</small></div>
      <div lang="vi"><strong>Hơi nước →</strong><small>Qua ống lạnh</small></div>
      <div lang="vi"><strong>Nước ngưng</strong><small>Rơi vào bình hứng</small></div>
    </div>
    <figcaption lang="vi">Muối ở lại bình đầu.</figcaption>
  `),
  'focus-rays': () => figure('focus-rays', 'Ba tia sáng qua thấu kính gặp nhau ở một điểm', svg('0 0 200 70', `
    <ellipse cx="91" cy="35" rx="10" ry="31" class="memory-viewfinder"/>
    <path class="memory-lead" d="M20 17h71l58 18M20 35h129M20 53h71l58-18"/>
    <circle cx="149" cy="35" r="4" fill="#925f45"/>
    <text x="157" y="30" font-size="13" lang="ja">焦点</text>
  `)),
  'tangled-thoughts': () => figure('tangled-thoughts', 'Những đường suy nghĩ chồng chéo thành một búi rối', svg('0 0 240 70', `
    <path class="memory-lead" d="M23 36h34c28 0 65-32 91-14s-45 48-63 27 17-41 50-32 39 28 79 26"/>
    <path class="memory-barrier" d="M23 51c52 1 56-38 92-38 56 0 14 57-17 40S98 20 146 41s44 13 68 12"/>
    <path class="memory-alternative" d="M23 17c32 0 44 2 65 18s48 17 69-3 36-15 57-15"/>
  `)),
  'clouded-answer': () => figure('clouded-answer', 'Điều cần biết thấy rõ trong nước trong, rồi bị che khuất trong nước đục', svg('0 0 240 70', `
    <path class="memory-viewfinder" d="M31 12h56l-5 49H36zm123 0h56l-5 49h-46z"/>
    <path class="memory-water" d="M34 30h50l-3 29H39z"/>
    <text x="59" y="53" text-anchor="middle" font-size="20" fill="currentColor">?</text>
    <path class="memory-hill" d="M157 30h50l-3 29h-44z"/>
    <path class="memory-barrier" d="M162 38h37m-34 6h32m-29 7h27"/>
    <path class="memory-lead" d="M103 36h34m-7-6 7 6-7 6"/>
  `)),
  'loosening-knot': () => figure('loosening-knot', 'Nút thắt chặt ở bên trái và sợi dây chùng ở bên phải', svg('0 0 240 70', `
    <path class="memory-lead" d="M12 41h23c33 0 41-26 24-25-23 2-13 30 28 25h14m38-1c19-19 39 20 59 0s21-13 30-13"/>
    <path class="memory-alternative" d="M105 41h26m-6-6 6 6-6 6"/>
  `)),
  'growth-plateau': () => figure('growth-plateau', 'Đường doanh số đi lên rồi chững lại gần như nằm ngang', svg('0 0 240 70', `
    <path class="memory-alternative" d="M24 9v49h193"/>
    <path class="memory-lead" d="m29 54 36-11 30-18 25-9 32 1 28-2 33 1"/>
    <circle class="memory-hill" cx="211" cy="16" r="4"/>
  `)),

  'parallel-positions': () => figure('parallel-positions', 'Hai đường song song biểu thị hai lập trường chưa gặp nhau', svg('0 0 240 70', `
    <path class="memory-lead" d="M18 22h200m-7-6 7 6-7 6"/>
    <path class="memory-barrier" d="M18 48h200m-7-6 7 6-7 6"/>
  `)),
  'head-droops': () => figure('head-droops', 'Đầu từ tư thế thẳng chuyển sang cúi gục về phía trước', svg('0 0 240 70', `
    <circle class="memory-hill" cx="59" cy="21" r="10"/>
    <circle class="memory-hill" cx="166" cy="31" r="10"/>
    <path class="memory-lead" d="M59 31v26m-14-9h28m81-9-8 10c-4 4-4 10-4 11m-11-9h27"/>
    <path class="memory-alternative" d="M91 29h37m-7-6 7 6-7 6"/>
  `)),
  'watching-range': () => figure('watching-range', 'Đứa trẻ ở trong vùng người trông có thể nhìn thấy', svg('0 0 240 70', `
    <path class="memory-hill" d="M51 36 203 10v52Z"/>
    <path class="memory-lead" d="M17 36q17-19 34 0-17 19-34 0Z"/>
    <circle class="memory-water" cx="34" cy="36" r="4"/>
    <circle class="memory-barrier" cx="153" cy="29" r="4"/>
    <path class="memory-barrier" d="M153 34v9m-5-5h10m-5 5-4 6m4-6 4 6"/>
  `)),
  'budget-overrun': () => figure('budget-overrun', 'Thanh chi tiêu vượt qua vạch giới hạn ngân sách', svg('0 0 240 70', `
    <rect class="memory-hill" x="21" y="25" width="147" height="18" rx="2"/>
    <path class="memory-barrier" d="M168 15v38m5-19h41m-6-5 6 5-6 5"/>
    <text x="164" y="66" text-anchor="end" font-size="11">Ngân sách</text>
  `)),

}

const semanticPictures = {
  "product-return": '<rect class="memory-viewfinder" x="16" y="18" width="38" height="32" rx="3"/><rect class="memory-hill" x="106" y="19" width="37" height="31" rx="4"/><path class="memory-lead" d="M104 34H63m6-5-6 5 6 5"/><path class="memory-alternative" d="M30 25v17m90-18v19"/>',
  'barren-ground': '<path class="memory-hill" d="M12 26h136v34H12z"/><path class="memory-barrier" d="M47 26l12 10-9 9 10 15m-1-24 12 2m43-12-7 14 14 20m-14-20-13 7"/>',
  'no-progress': '<path class="memory-lead" d="M106 36c0 25-62 26-62 0s62-25 62 0m-7-6 7 6 7-6"/><path class="memory-alternative" d="M118 36h30"/><path class="memory-barrier" d="M139 27v18"/>',
  'worn-rock': '<path class="memory-viewfinder" d="M16 51l6-23 17-9 19 12v20Z"/><path class="memory-lead" d="M68 38h28m-6-5 6 5-6 5"/><path class="memory-hill" d="M111 52l10-15 9 15zm19 0 7-8 9 8zm-4-16 8-10 7 10Z"/>',
  'fading-mark': '<g fill="#568a78"><circle cx="32" cy="35" r="13"/><circle cx="80" cy="35" r="13" opacity=".55"/><circle cx="128" cy="35" r="13" opacity=".23"/></g>',
  'thaw-food': '<path class="memory-viewfinder" d="M33 16h42v34H33z"/><path class="memory-lead" d="M86 33h31m-6-5 6 5-6 5"/><path class="memory-water" d="M130 24q12 14 12 22a12 12 0 1 1-24 0q0-8 12-22Z"/>',
  'unpack-file': '<rect class="memory-viewfinder" x="19" y="16" width="38" height="39" rx="4"/><path class="memory-alternative" d="M37 19v34"/><path class="memory-lead" d="M64 35h29m-6-5 6 5-6 5"/><path class="memory-hill" d="M100 10h43v12h-43zm0 21h43v12h-43zm0 21h43v12h-43z"/>',
  sprout: '<path class="memory-barrier" d="M18 52h124"/><path class="memory-lead" d="M82 53V21q-16-18-37-10 5 21 37 22 16-21 36-14-6 18-36 21"/>',
  collision: '<rect class="memory-viewfinder" x="10" y="21" width="35" height="28" rx="5"/><rect class="memory-viewfinder" x="115" y="21" width="35" height="28" rx="5"/><path class="memory-lead" d="M28 35h43m-6-5 6 5-6 5m67-5H90m6-5-6 5 6 5"/><path fill="#9a6242" d="m81 17 3 13 11-4-9 9 9 9-11-4-3 12-3-12-11 4 9-9-9-9 11 4z"/>',
  disagreement: '<path class="memory-viewfinder" d="M9 8h51v27H31l-11 10V35H9zm91 23h51v27h-11v10l-11-10h-29z"/><path class="memory-lead" d="M23 22h23m-11-6v12m80 17h22"/><path class="memory-barrier" d="m84 18-10 18h11l-9 16"/>',
  target: '<circle class="memory-viewfinder" cx="108" cy="32" r="28"/><circle class="memory-hill" cx="108" cy="32" r="18"/><circle cx="108" cy="32" r="6" fill="#925f45"/><path class="memory-lead" d="m16 52 91-20-10-4m10 4-7 8"/>',
  deviation: '<path class="memory-alternative" d="M13 20h130M13 55h130"/><path class="memory-lead" d="M13 37h58l68-30m-9-2 9 2-5 7"/>',
  sever: '<circle class="memory-viewfinder" cx="24" cy="33" r="13"/><circle class="memory-viewfinder" cx="136" cy="33" r="13"/><path class="memory-lead" d="M37 33h28m30 0h28"/><path class="memory-barrier" d="m73 24 14 18m0-18L73 42"/>',
  excerpt: '<path class="memory-viewfinder" d="M19 7h44v50H19zm77 10h45v40H96z"/><path class="memory-alternative" d="M27 18h28m-28 24h28m49-15h29m-29 18h29"/><path class="memory-lead" d="M27 30h28m12 0h23m-5-5 5 5-5 5m19 0h29"/>',
  chain: '<rect class="memory-viewfinder" x="18" y="23" width="39" height="21" rx="10"/><rect class="memory-hill" x="61" y="23" width="39" height="21" rx="10"/><rect class="memory-viewfinder" x="104" y="23" width="39" height="21" rx="10"/><path class="memory-lead" d="M47 33h23m20 0h23"/>',
  density: '<rect class="memory-viewfinder" x="17" y="11" width="48" height="45" rx="6"/><rect class="memory-viewfinder" x="95" y="11" width="48" height="45" rx="6"/><path d="M27 21h.1m10 0h.1m10 0h.1m9 0h.1M27 33h.1m10 0h.1m10 0h.1m9 0h.1M27 45h.1m10 0h.1m10 0h.1m9 0h.1m50-19h.1m18 17h.1" fill="none" stroke="var(--green-dark)" stroke-linecap="round" stroke-width="4"/>',
  indirect: '<circle class="memory-viewfinder" cx="25" cy="45" r="7"/><circle class="memory-viewfinder" cx="135" cy="45" r="7"/><path class="memory-alternative" d="M32 45h96"/><path class="memory-lead" d="M32 43q47-62 95-5m-8-1 8 1-3-8"/>',
  repetition: '<path class="memory-alternative" d="M12 47h136"/><path class="memory-lead" d="M15 45h12V26h10v19h24V26h10v19h24V26h10v19h24V26h10v19h7"/>',
  fragments: '<rect x="7" y="16" width="35" height="30" rx="3" class="memory-viewfinder"/><rect x="64" y="26" width="30" height="29" rx="3" class="memory-viewfinder"/><rect x="116" y="13" width="35" height="30" rx="3" class="memory-viewfinder"/><path class="memory-alternative" d="M13 25h23m-23 10h23m34 2h17m-17 9h17m35-24h23m-23 11h23"/>',
  tether: '<path class="memory-hill" d="M123 9h25v49h-25z"/><path class="memory-lead" d="M52 39q38 22 72-12m-69 8-13 5-8 14m20-13 2 12"/><circle cx="48" cy="27" r="6" class="memory-viewfinder"/><circle cx="124" cy="27" r="4" fill="var(--green-dark)"/>',
  'behind-curtain': '<path class="memory-viewfinder" d="M75 8h23v51H75z"/><path class="memory-lead" d="M81 11v44m8-44v44"/><circle cx="38" cy="22" r="8" class="memory-hill"/><path class="memory-lead" d="M38 31v19m-12 6 12-6 12 6"/><circle cx="122" cy="24" r="8" class="memory-viewfinder"/><path class="memory-alternative" d="M122 33v16m-12 7 12-7 12 7"/>',
  threshold: '<path class="memory-viewfinder" d="M45 57V9h70v48m-63 0V16h56v41"/><path class="memory-alternative" d="M10 57h140"/><path class="memory-barrier" d="M46 57h68"/>',
  'base-width': '<path class="memory-hill" d="M10 54 70 10l18 19 11-8 50 33Z"/><path class="memory-water" d="M15 59h130m-122-5-8 5 8 5m114-10 8 5-8 5"/><path fill="var(--sage)" d="M11 50h138v4H11Z"/>',
  fluctuation: '<path class="memory-alternative" d="M12 54h137M12 12v42"/><path class="memory-lead" d="m14 46 23-28 22 36 24-40 18 30 19-26 28 25"/>',
  'paper-thin': '<path class="memory-viewfinder" d="M9 15h65v39H9zm77 0h65v39H86z"/><path class="memory-barrier" d="M80 6v56"/>',
  imbalance: '<path class="memory-viewfinder" d="m80 34 17 24H63z"/><path class="memory-lead" d="m20 48 120-28"/><circle class="memory-hill" cx="31" cy="34" r="8"/><circle class="memory-hill" cx="51" cy="29" r="8"/><circle class="memory-viewfinder" cx="130" cy="12" r="7"/>',
  support: '<path class="memory-alternative" d="M19 59h123"/><path class="memory-lead" d="M79 59V18q-16-10-29-3 8 14 29 15 17-20 34-17-5 15-34 19"/><path class="memory-barrier" d="M101 60 83 32"/><path class="memory-water" d="M77 35h14"/>',
  shelter: '<circle class="memory-hill" cx="68" cy="19" r="8"/><path class="memory-lead" d="M68 28v17l-10 12m10-12 10 12m-22-20h24"/><circle class="memory-viewfinder" cx="108" cy="24" r="6"/><path class="memory-alternative" d="M108 31v23"/><path class="memory-barrier" d="M39 21v35"/><path class="memory-water" d="M15 37h17m-5-4 5 4-5 4"/>',
  'through-line': '<path class="memory-alternative" d="M45 15v39m34-39v39m34-39v39"/><path class="memory-lead" d="M13 35h134m-7-6 7 6-7 6"/>',
  bounce: '<path class="memory-alternative" d="M12 55h135"/><path class="memory-lead" d="M20 12q25-2 54 38 30-39 63-34m-7-6 7 6-7 5"/><circle class="memory-hill" cx="74" cy="46" r="6"/>',
  obstruction: '<path class="memory-lead" d="M18 34h77m-8-7 8 7-8 7"/><path class="memory-barrier" d="M105 11v46"/><path class="memory-alternative" d="M114 34h32"/>',
  watermark: '<circle class="memory-hill" cx="29" cy="31" r="11"/><path class="memory-water" d="M44 18h25m-25 13h25m-25 13h25"/><rect class="memory-viewfinder" x="73" y="7" width="60" height="53" rx="4"/><path class="memory-alternative" d="m103 17 16 16-16 16-16-16Z"/>',
  bridge: '<path class="memory-water" d="M62 53h38m-35 7h34"/><path class="memory-hill" d="M10 42h47v19H10zm94 0h46v19h-46z"/><path class="memory-lead" d="M48 44q32-38 63 0M51 31h57"/>',
  graduation: '<path class="memory-viewfinder" d="M42 10h75l-10 47H52z"/><path class="memory-water" d="M46 29h67l-6 28H52z"/><path class="memory-barrier" d="M89 29h22"/><path class="memory-lead" d="M97 17h16m-16 24h13m-13 10h11"/>',
  shortfall: '<rect class="memory-viewfinder" x="15" y="24" width="130" height="21" rx="5"/><path class="memory-hill" d="M18 26h99v17H18z"/><path class="memory-barrier" d="M117 20v29"/><path class="memory-alternative" d="M143 18v34"/>',
  horizon: '<path class="memory-water" d="M9 24h142"/><path class="memory-lead" d="M30 61 80 24l49 37"/><path class="memory-alternative" d="M80 31v31"/>',
  excess: '<path class="memory-alternative" d="M15 34h130"/><rect class="memory-hill" x="54" y="34" width="51" height="24" rx="3"/><path class="memory-barrier" d="M54 28V15h51v13m11-11v17"/>',
  'dashed-line': '<path class="memory-alternative" d="M12 34h136"/>',
  'lower-limit': '<path class="memory-alternative" d="M12 37h40"/><path class="memory-lead" d="M53 37h95m-7-6 7 6-7 6"/><path class="memory-barrier" d="M52 25v23"/>',
  foundation: '<rect class="memory-viewfinder" x="51" y="11" width="58" height="20" rx="3"/><rect class="memory-viewfinder" x="39" y="32" width="82" height="16" rx="3"/><rect class="memory-hill" x="25" y="49" width="110" height="13" rx="3"/>',
  blemish: '<rect class="memory-viewfinder" x="38" y="8" width="84" height="55" rx="5"/><path class="memory-alternative" d="M49 21h62m-62 12h62m-62 16h62"/><path class="memory-barrier" d="M94 41q-7-7 1-12 4-8 9-2 8 1 7 7-1 8-8 7-4 5-9 0Z"/>',
  'elevated-route': '<path class="memory-lead" d="M11 20h138M18 28h124m-111 0v27m46-27v27m47-27v27"/><path class="memory-alternative" d="M9 56h142"/><rect class="memory-hill" x="41" y="8" width="52" height="12" rx="3"/>',
  'canal-link': '<path class="memory-water" d="M5 19q15-8 31 0t30 0m28 0q14-8 30 0t30 0M5 49q15 8 31 0t30 0m28 0q14 8 30 0t30 0"/><path class="memory-lead" d="M22 34h114m-8-6 8 6-8 6"/><path class="memory-alternative" d="M58 24h44m-44 20h44"/>',
}

function semanticVisual({ type, label, glyph, stages } = {}) {
  const figureId = 'semantic-' + type
  if (stages) {
    const list = `<ol class="memory-stages">${stages.map(({ text, active }) => `<li${active ? ' class="memory-stage-active"' : ''}>${escape(text)}</li>`).join('')}</ol>`
    const loop = type === 'loop'
      ? svg('0 0 210 25', '<path class="memory-lead" d="M176 4v3q0 10-12 10H47Q35 17 35 7V4m-5 5 5-5 5 5"/>')
      : ''
    return figure(figureId, escape(label), list + loop)
  }
  const picture = semanticPictures[type]
  if (!picture) return ''
  const character = glyph ? `<text x="38" y="47" font-size="28" fill="currentColor">${escape(glyph)}</text>` : ''
  return figure(figureId, escape(label), svg('0 0 160 68', picture + character))
}

function marked([before, match, after]) {
  return `${escape(before)}<mark>${escape(match)}</mark>${escape(after)}`
}

function readingLinks(links) {
  return `<ul class="memory-reading-links">${links.map(({ word, kana, meaning, change, changedReading }) => `
    <li><strong lang="ja">${marked(word)}（${changedReading ? escape(kana.join('')) : marked(kana)}）</strong><small lang="vi">${escape(meaning)}</small>
      ${change ? `<small lang="vi">${escape(change)}</small>` : ''}</li>`).join('')}</ul>`
}

function meaningCards(senses) {
  return `<section class="memory-meaning-cards"><h4>${ui.memorySenses}</h4>
    <div class="memory-adaptive-grid">${senses.map(({ phrase, meaning, visual }) => `
      <div class="memory-adaptive-card">${semanticVisual(visual)}
        <strong lang="ja">${escape(phrase)}</strong><small lang="vi">${escape(meaning)}</small></div>`).join('')}</div>
  </section>`
}

function kanjiParts(parts, hanViet) {
  return `<div class="memory-parts">${parts.map(([kanji, kana, explanation]) => {
    const reading = vocabularyHanViet({ jp: kanji }).map(entry =>
      hanViet.find(character => character.character === entry.character)?.reading ?? entry.reading
    ).filter(Boolean).join(' · ')
    return `<div><strong lang="ja">${escape(kanji)}</strong>${kana ? `<span lang="ja">${escape(kana)}</span>` : ''}
      ${reading ? `<small class="memory-han" lang="vi">${escape(reading)}</small>` : ''}<small lang="vi">${escape(explanation)}</small></div>`
  }).join('')}</div>`
}

function associationSequence(sequence) {
  return `<ol class="memory-sequence">${sequence.map(([value, language, caption], index) =>
    `<li>${index ? '<span class="memory-arrow" aria-hidden="true">→</span>' : ''}<div><strong lang="${escape(language)}">${escape(value)}</strong>${caption ? `<small lang="vi">${escape(caption)}</small>` : ''}</div></li>`).join('')}</ol>`
}

export function vocabularyMemorySection(memory, word, hanViet = [], { compact = false } = {}) {
  const { reading, meaning, methods, parts, sequence, diagram, visual, cue, note, example, links, senses, collocation } = memory
  const soundMethod = methods.some(method => method === 'sound' || method === 'multilingual')
  const visualMarkup = visual ? semanticVisual(visual) : diagrams[diagram]?.() ?? ''
  const shape = parts || visual?.kind === 'shape'
    ? `<div><h4>${ui.memoryKanji}</h4>${parts ? kanjiParts(parts, hanViet) : ''}${visual?.kind === 'shape' ? visualMarkup : ''}</div>` : ''
  const readingMethod = links?.length ? (links.every(link => link.changedReading) ? '音の変化' : ui.memoryMethod.sharedReading) :
    methods.includes('multilingual') ? ui.memoryMethod.multilingual : ui.memoryMethod.sound
  const pronunciation = links?.length || (soundMethod && sequence)
    ? `<div><h4>${ui.memoryPronunciation}</h4><p class="memory-method-note">${readingMethod}</p>${links?.length ? readingLinks(links) : associationSequence(sequence)}</div>` : ''
  const title = `<strong>${escape(word)}</strong> <span class="memory-reading">${reading.map(segment => `<span>${escape(segment)}</span>`).join('')}</span>`
  return `<section class="vocabulary-memory" aria-label="${ui.grammarMemory}">
    ${compact ? '' : `<h3>${ui.grammarMemory}</h3><p class="memory-word" lang="ja">${title}</p>`}
    ${shape || pronunciation ? `<div class="memory-adaptive-grid">${shape}${pronunciation}</div>` : ''}
    ${senses?.length ? meaningCards(senses) : ''}
    ${sequence && (!soundMethod || links?.length) ? associationSequence(sequence) : ''}
    ${visual?.kind !== 'shape' ? visualMarkup : ''}
    ${cue ? `<p class="memory-cue" lang="vi">${escape(cue)}</p>` : ''}
    ${meaning ? `<p class="memory-meaning" lang="vi">${escape(meaning)}</p>` : ''}
    ${note ? `<p class="memory-note" lang="vi">${escape(note)}</p>` : ''}
    ${collocation && (!compact || methods.includes('collocation')) ? `<p class="memory-collocation"><strong>${ui.memoryCollocation}</strong> <span lang="ja">${escape(collocation[0])}（${escape(collocation[1])}）</span> <small lang="vi">${escape(collocation[2])}</small></p>` : ''}
    ${!compact && example ? `<div class="memory-example"><strong>${ui.memoryExample}</strong><div class="example"><strong lang="ja">${escape(example[0])}</strong><span lang="vi">${escape(example[1])}</span></div></div>` : ''}
  </section>`
}
