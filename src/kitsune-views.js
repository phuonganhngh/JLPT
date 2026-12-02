import { items, stages, growth } from './kitsune.js'
import { escape } from './markup.js'
import { ui, seasonsJa, posesJa, itemsJa, homesJa, foxStagesJa, petJa } from './ui-ja.js'

const art = import.meta.glob('./assets/kitsune/*.webp', { eager: true, query: '?url', import: 'default' })
const motion = import.meta.glob('./assets/kitsune/motion/*.webp', { eager: true, query: '?url', import: 'default' })
const foxStages = ['baby', 'little', 'growing', 'magical', 'legendary']
const clipTiming = {
  blink: [5, 430], 'ear-twitch': [7, 700], 'tail-wag': [9, 1120], look: [9, 1200], 'head-tilt': [9, 1200],
  'lie-down': [12, 1450], wake: [12, 1150], stretch: [14, 1550], turn: [12, 1200], 'roll-over': [15, 1450],
  walk: [12, 1050], run: [12, 850], jump: [12, 1150], play: [15, 1900], eat: [12, 1600],
  study: [9, 1600], celebrate: [14, 1750], 'level-up': [16, 1950], curious: [9, 1100],
}
const reactions = {
  sitting: 'おかえり！', sleeping: 'おやすみ。', reading: '一緒に読もう！', studying: '今日も頑張ろう！',
  eating: 'いただきます！', playing: 'また一緒に遊ぼう！', celebrating: 'よくできました！',
}
const tabs = { companion: ui.companion, wear: ui.wardrobe, furniture: ui.decoration, keepsake: ui.collection }
const locomotion = [['turn', petJa.turnControl], ['walk', petJa.walkControl], ['run', petJa.runControl], ['jump', petJa.jumpControl]]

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

export function petArt(stage, pose, object) {
  return pose === 'object' ? art[`./assets/kitsune/item-${object}.webp`]
    : art[`./assets/kitsune/${avatarKey(stage, pose)}.webp`] ?? art[`./assets/kitsune/fox-${foxStages[stage]}.webp`]
}

export function petClip(stage, cue) {
  if (!Object.hasOwn(clipTiming, cue)) return null
  const url = motion[`./assets/kitsune/motion/${foxStages[stage]}-${cue}.webp`]
  const [frames, duration] = clipTiming[cue]
  return url ? { url, frames, duration } : null
}

function foxPose(game, summary, pose) {
  const key = avatarKey(summary.stage, pose)
  return illustration(key, { immediate: true, style: 'fox-character', alt: `${game.name} · ${foxStagesJa[summary.stage]}` })
    || illustration(`fox-${foxStages[summary.stage]}`, { immediate: true, style: 'fox-character', alt: game.name })
}

function petLayers(game, summary, pose, interactive) {
  const src = petArt(summary.stage, pose)
  const label = `${escape(game.name)} · ${foxStagesJa[summary.stage]}`
  const interaction = interactive ? `<div class="pet-touch" role="group" aria-label="${petJa.controls}">
    <button type="button" class="pet-hit pet-hit-ear" data-pet-action="ears" aria-label="${petJa.ear}" title="${petJa.ear}"></button>
    <button type="button" class="pet-hit pet-hit-head" data-pet-action="pet" aria-label="${petJa.head}" title="${petJa.head}"></button>
    <button type="button" class="pet-hit pet-hit-belly" data-pet-action="belly" aria-label="${petJa.tummy}" title="${petJa.tummy}"></button>
  </div>` : ''
  return `<div class="pet-actors">
    <div class="pet-body" role="img" aria-label="${label}">
      <span class="pet-sprite" data-pet-sprite aria-hidden="true" hidden></span>
      <img class="fox-character pet-pose is-active" src="${src}" alt="" decoding="async" data-pet-pose>
      <img class="fox-character pet-pose" src="${src}" alt="" decoding="async" data-pet-pose>
      ${interactive && game.wear ? illustration(`item-${game.wear}`, { style: `fox-accessory wear-${game.wear}`, immediate: true }) : ''}
    </div>
    <img class="pet-prop" data-pet-object alt="" hidden>
    <span class="pet-effect" aria-hidden="true"><i></i><i></i><i></i></span>
    ${interaction}
  </div>`
}

export function learningPet(game, stage) {
  return `<div class="study-pet" data-pet-scene hidden>
    ${petLayers(game, { stage }, 'sitting', false)}
    <span data-pet-words data-default="" role="status" lang="ja"></span>
  </div>`
}

export function foxWorld(game, summary) {
  const phase = stages[summary.stage]
  const pose = game.pose
  const winter = game.season === 'winter'
  const backdrop = `home-${phase.art}${winter ? '-winter' : ''}`
  const furniture = game.furniture === 'cushion' && winter ? 'cushion-winter' : game.furniture
  const movements = locomotion.filter(([name]) => petClip(summary.stage, name))
  return `<section class="fox-world season-${game.season} home-${phase.art} stage-${summary.stage}" aria-label="${homesJa[phase.art]}">
    ${illustration(backdrop, { style: 'world-background', immediate: true })}
    <span class="world-light" aria-hidden="true"></span>
    <div class="world-copy">
      <span class="world-home">${homesJa[phase.art]}</span>
      <h2>${escape(game.name)}</h2>
      <div class="world-stage"><span>${ui.level} ${summary.level}</span> ${foxStagesJa[summary.stage]}</div>
      <div class="growth-meter" role="progressbar" aria-label="${ui.growthMeter}" aria-valuenow="${Math.round(summary.percent)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${summary.percent}%"></span></div>
      <div class="world-xp">${ui.experience} ${summary.xp.toLocaleString('ja-JP')}${summary.next ? ` <span>· ${ui.nextLevel} ${summary.next.at}</span>` : ''}</div>
      ${summary.showGate ? `<p lang="vi" class="world-gate">${summary.days}/${summary.next.days} ngày ôn · ${summary.retained}/${summary.next.retained} mục ghi nhớ ổn định</p>` : ''}
      <button type="button" class="button world-button" data-action="companion">${ui.homeVisit}</button>
    </div>
    <div class="world-fox" data-pet-scene data-pet-pose="${pose}">
      ${petLayers(game, summary, pose, true)}
      <span class="fox-hello" data-pet-words data-default="${reactions[pose]}" role="status" lang="ja">${reactions[pose]}</span>
    </div>
    <div class="pet-items" role="group" aria-label="${petJa.controls}">
      ${movements.length ? `<details class="pet-movement"><summary>${petJa.controls}</summary><div>${movements.map(([name, label]) =>
        `<button type="button" data-pet-action="${name}">${label}</button>`).join('')}</div></details>` : ''}
      <button type="button" data-pet-action="play" aria-label="${petJa.toy}" title="${petJa.toy}">${illustration('item-toy', { immediate: true })}</button>
      <button type="button" data-pet-action="feed" aria-label="${petJa.treat}" title="${petJa.treat}">${illustration('item-taiyaki', { immediate: true })}</button>
    </div>
    ${furniture ? illustration(`item-${furniture}`, { style: 'world-furniture' }) : ''}
    <div class="world-season" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${game.season === 'summer' ? illustration('season-summer', { style: 'summer-flowers' }) : ''}
  </section>`
}

export function rewardsStrip(game) {
  const latest = items.filter(item => game.collection[item.id] && item.rule !== 'starter')
    .sort((a, b) => Date.parse(game.collection[b.id]) - Date.parse(game.collection[a.id])).slice(0, 4)
  return `<section class="panel reward-panel"><div class="card-heading"><h2>${ui.recentRewards}</h2><button type="button" class="button text-button" data-action="companion" data-value="keepsake">${ui.collection}</button></div>
    ${latest.length ? `<ul class="reward-strip">${latest.map(item => `<li>${illustration(`item-${item.id}`)}<span>${itemsJa[item.id]}</span></li>`).join('')}</ul>` : '<p lang="vi">Quà sẽ xuất hiện sau khi bạn hoàn thành hoạt động học đầu tiên.</p>'}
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
      <h3>${itemsJa[item.id]}</h3>
      <p lang="${unlocked ? 'ja' : 'vi'}">${unlocked ? ui.unlocked : escape(item.needs)}</p>
      ${category === 'keepsake' ? '' : `<button type="button" class="button ${selected ? 'primary' : 'secondary'} compact" data-action="equip" data-id="${item.id}" data-value="${category}" aria-pressed="${selected}" ${unlocked ? '' : 'disabled'}>${selected ? ui.unequip : unlocked ? ui.equip : ui.locked}</button>`}
    </article>`
  }).join('')}</div>`
}

export function companionDialog(game, tab, reducedMotion) {
  const summary = growth(game)
  return `<dialog id="item-dialog" class="companion-dialog" aria-labelledby="companion-title">
    <div class="dialog-body">
      <div class="dialog-top"><h2 id="companion-title">${ui.foxHome}</h2><form method="dialog"><button class="icon-button" aria-label="${ui.close}">×</button></form></div>
      <div class="companion-tabs" role="group" aria-label="${ui.customization}">${Object.entries(tabs).map(([id, label]) =>
        `<button type="button" class="button ${id === tab ? 'primary' : 'secondary'}" data-action="game-tab" data-value="${id}" aria-pressed="${id === tab}">${escape(label)}</button>`).join('')}</div>
      ${tab === 'companion' ? `<div class="companion-settings">
        <div class="companion-portrait">${foxPose(game, summary, game.pose)}<strong>${escape(game.name)}</strong><span>${ui.level} ${summary.level} · ${foxStagesJa[summary.stage]}</span>
          <span lang="vi">Ở trang <span lang="ja">${ui.today}</span>, chạm vào đầu, tai hoặc bụng Kitsune. Hai nút trong phòng dùng để chơi hoặc cho ăn.</span></div>
        <div class="companion-controls"><form class="stack" data-form="fox-name">
          <label for="fox-name">${ui.foxName}</label><input id="fox-name" name="name" maxlength="24" required value="${escape(game.name)}">
          <button class="button secondary" type="submit">${ui.saveName}</button>
        </form>
        <label for="fox-season">${ui.season}</label><select id="fox-season">${optionList(seasonsJa, game.season)}</select>
        <label for="fox-pose">${ui.pose}</label><select id="fox-pose">${optionList(posesJa, game.pose)}</select>
        <label class="pet-motion-setting"><input type="checkbox" id="pet-motion-setting" ${reducedMotion ? 'checked' : ''}> ${petJa.reduce}</label>
        <small lang="vi">Giảm chuyển động của Kitsune và hiệu ứng trong phòng. Ứng dụng cũng tôn trọng cài đặt giảm chuyển động trên thiết bị.</small>
        </div></div>
        <div class="growth-stages" aria-label="${ui.growthStages}">${stages.map((entry,index) =>
          `<div class="${summary.stage === index ? 'stage-current' : ''}">${illustration(`fox-${foxStages[index]}`)}<strong>${foxStagesJa[index]}</strong><span>${ui.level} ${entry.at}${entry.days ? ` · ${ui.reviewDays} ${entry.days}日 · ${ui.retention} ${entry.retained}項目` : ''}</span></div>`).join('')}</div>
        ` : itemCollection(game, Object.hasOwn(tabs, tab) ? tab : 'keepsake')}
    </div>
  </dialog>`
}
