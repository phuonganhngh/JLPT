import { items, seasons, poses, stages, growth } from './kitsune.js'
import { escape } from './markup.js'

const art = import.meta.glob('./assets/kitsune/*.webp', { eager: true, query: '?url', import: 'default' })
const foxStages = ['baby', 'little', 'growing', 'magical', 'legendary']
const reactions = {
  sitting: 'おかえり！', sleeping: 'おやすみ。', reading: '一緒に読もう！', studying: '今日も頑張ろう！',
  eating: 'いただきます！', playing: 'また一緒に遊ぼう！', celebrating: 'よくできました！',
}
const tabs = { companion: 'Bạn đồng hành', wear: 'Tủ đồ', furniture: 'Trang trí nhà', keepsake: 'Bộ sưu tập' }

export function illustration(name, options = {}) {
  const source = art[`./assets/kitsune/${name}.webp`]
  if (!source) return ''
  const { alt = '', style = '', immediate = false } = options
  return `<img class="${style}" src="${source}" alt="${escape(alt)}" loading="${immediate ? 'eager' : 'lazy'}" decoding="async">`
}

function avatarKey(stage, pose) {
  if (pose === 'sitting') return `fox-${foxStages[stage]}`
  if (stage >= 2) return `fox-${foxStages[stage]}-${pose}`
  if (pose === 'reading') return 'fox-little'
  return `fox-${pose}`
}

export function reviewCompanion(game) {
  return illustration(avatarKey(growth(game).stage, 'celebrating'))
}

function foxPose(game, summary, pose) {
  const key = avatarKey(summary.stage, pose)
  return illustration(key, { immediate: true, style: 'fox-character', alt: `${game.name} · ${stages[summary.stage].label}` })
    || illustration(`fox-${foxStages[summary.stage]}`, { immediate: true, style: 'fox-character', alt: game.name })
}

export function foxWorld(game, summary, celebrate = false) {
  const phase = stages[summary.stage]
  const pose = celebrate ? 'celebrating' : game.pose
  const winter = game.season === 'winter'
  const backdrop = `home-${phase.art}${winter ? '-winter' : ''}`
  const furniture = game.furniture === 'cushion' && winter ? 'cushion-winter' : game.furniture
  return `<section class="fox-world season-${game.season} home-${phase.art} stage-${summary.stage} pose-${pose}" aria-label="${escape(phase.home)}">
    ${illustration(backdrop, { style: 'world-background', immediate: true })}
    <span class="world-light" aria-hidden="true"></span>
    <div class="world-copy">
      <span class="world-home">${escape(phase.home)}</span>
      <h2>${escape(game.name)}</h2>
      <div class="world-stage"><span>Cấp ${summary.level}</span> ${escape(phase.label)}</div>
      <div class="growth-meter" role="progressbar" aria-label="Tiến độ lên cấp" aria-valuenow="${Math.round(summary.percent)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${summary.percent}%"></span></div>
      <div class="world-xp">${summary.xp.toLocaleString('vi-VN')} XP${summary.next ? ` <span>· Kế tiếp cấp ${summary.next.at}</span>` : ''}</div>
      ${summary.showGate ? `<p class="world-gate">${summary.days}/${summary.next.days} ngày ôn · ${summary.retained}/${summary.next.retained} mục ghi nhớ ổn định</p>` : ''}
      <button type="button" class="button world-button" data-action="companion">Ghé nhà Kitsune</button>
    </div>
    <div class="world-fox">
      ${foxPose(game, summary, pose)}
      ${game.wear ? illustration(`item-${game.wear}`, { style: `fox-accessory wear-${game.wear}`, immediate: true }) : ''}
      <span class="fox-hello" lang="ja">${reactions[pose]}</span>
    </div>
    ${furniture ? illustration(`item-${furniture}`, { style: 'world-furniture' }) : ''}
    <div class="world-season" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${game.season === 'summer' ? illustration('season-summer', { style: 'summer-flowers' }) : ''}
  </section>`
}

export function rewardsStrip(game) {
  const latest = items.filter(item => game.collection[item.id] && item.rule !== 'starter')
    .sort((a, b) => Date.parse(game.collection[b.id]) - Date.parse(game.collection[a.id])).slice(0, 4)
  return `<section class="panel reward-panel"><div class="card-heading"><h2>Quà mới mở</h2><button type="button" class="button text-button" data-action="companion" data-value="keepsake">Bộ sưu tập</button></div>
    ${latest.length ? `<ul class="reward-strip">${latest.map(item => `<li>${illustration(`item-${item.id}`)}<span>${escape(item.label)}</span></li>`).join('')}</ul>` : '<p>Quà sẽ xuất hiện sau khi bạn hoàn thành hoạt động học đầu tiên.</p>'}
  </section>`
}

function optionList(entries, selected) {
  return Object.entries(entries).map(([id, label]) =>
    `<option value="${id}" ${id === selected ? 'selected' : ''}>${escape(label)}</option>`).join('')
}

function itemCollection(game, category) {
  return `<div class="collection-grid">${items.filter(item => item.category === category).map(item => {
    const unlocked = Object.hasOwn(game.collection, item.id)
    const selected = game[category] === item.id
    return `<article class="collection-card ${unlocked ? '' : 'collection-locked'}">
      ${illustration(`item-${item.id}`, { style: 'collection-art' })}
      <h3>${escape(item.label)}</h3>
      <p>${unlocked ? 'Đã mở' : escape(item.needs)}</p>
      ${category === 'keepsake' ? '' : `<button type="button" class="button ${selected ? 'primary' : 'secondary'} compact" data-action="equip" data-id="${item.id}" data-value="${category}" aria-pressed="${selected}" ${unlocked ? '' : 'disabled'}>${selected ? 'Bỏ dùng' : unlocked ? 'Dùng vật phẩm' : 'Chưa mở'}</button>`}
    </article>`
  }).join('')}</div>`
}

export function companionDialog(game, tab) {
  const summary = growth(game)
  const phase = stages[summary.stage]
  return `<dialog id="item-dialog" class="companion-dialog" aria-labelledby="companion-title">
    <div class="dialog-body">
      <div class="dialog-top"><h2 id="companion-title">Nhà Kitsune</h2><form method="dialog"><button class="icon-button" aria-label="Đóng">×</button></form></div>
      <div class="companion-tabs" role="group" aria-label="Tùy chỉnh Kitsune">${Object.entries(tabs).map(([id, label]) =>
        `<button type="button" class="button ${id === tab ? 'primary' : 'secondary'}" data-action="game-tab" data-value="${id}" aria-pressed="${id === tab}">${escape(label)}</button>`).join('')}</div>
      ${tab === 'companion' ? `<div class="companion-settings">
        <div class="companion-portrait">${foxPose(game, summary, game.pose)}<strong>${escape(game.name)}</strong><span>Cấp ${summary.level} · ${escape(phase.label)}</span></div>
        <div class="companion-controls"><form class="stack" data-form="fox-name">
          <label for="fox-name">Tên của cáo</label><input id="fox-name" name="name" maxlength="24" required value="${escape(game.name)}">
          <button class="button secondary" type="submit">Lưu tên</button>
        </form>
        <label for="fox-season">Mùa trong nhà</label><select id="fox-season">${optionList(seasons, game.season)}</select>
        <label for="fox-pose">Hoạt động của cáo</label><select id="fox-pose">${optionList(poses, game.pose)}</select>
        </div></div>
        <div class="growth-stages" aria-label="Các giai đoạn lớn lên">${stages.map((entry,index) =>
          `<div class="${summary.stage === index ? 'stage-current' : ''}">${illustration(`fox-${foxStages[index]}`)}<strong>${escape(entry.label)}</strong><span>Cấp ${entry.at}${entry.days ? ` · ${entry.days} ngày ôn · ${entry.retained} mục ghi nhớ` : ''}</span></div>`).join('')}</div>
        ` : itemCollection(game, Object.hasOwn(tabs, tab) ? tab : 'keepsake')}
    </div>
  </dialog>`
}
