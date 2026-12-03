import { poseStyle } from './pet-alignment.js'
import { petControlArt, petTouchZones } from './pet-controls.js'
import { foxStages, petClip } from './pet-frames.js'
import { items, stages, growth } from './kitsune.js'
import { escape } from './markup.js'
import { ui, seasonsJa, posesJa, itemsJa, homesJa, foxStagesJa, petJa } from './ui-ja.js'

const art = import.meta.glob('./assets/kitsune/*.webp', { eager: true, query: '?url', import: 'default' })
const reactions = {
  sitting: 'おかえり！', sleeping: 'おやすみ。', reading: '一緒に読もう！', studying: '今日も頑張ろう！',
  eating: 'いただきます！', playing: 'また一緒に遊ぼう！', celebrating: 'よくできました！',
}
const tabs = { companion: ui.companion, wear: ui.wardrobe, furniture: ui.decoration, keepsake: ui.collection }
const locomotion = [['turn', petJa.turnControl], ['walk', petJa.walkControl], ['run', petJa.runControl], ['jump', petJa.jumpControl]]
const touchControls = [['ears', petJa.ear], ['pet', petJa.head], ['belly', petJa.tummy], ['tail', petJa.tailControl]]
const hitRegions = [
  ['earLeft', petJa.leftEar], ['earRight', petJa.rightEar], ['pet', petJa.touchHead],
  ['belly', petJa.touchBelly], ['tail', petJa.touchTail], ['tail', petJa.touchTail],
]

function petItem(name, label, art = petControlArt(name)) {
  return `<button type="button" data-pet-action="${name}" aria-label="${label}" title="${label}">${art}</button>`
}

function touchTargets(stage) {
  return petTouchZones[stage].map(([x, y, w, h], index) => {
    const [name, label] = hitRegions[index]
    return `<button type="button" class="pet-hit" tabindex="-1" data-pet-action="${name}" aria-label="${label}"
      style="--part-x:${x}%;--part-y:${y}%;--part-w:${w}%;--part-h:${h}%"></button>`
  }).join('')
}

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

export function petPoseName(stage, pose) {
  const name = avatarKey(stage, pose)
  return art[`./assets/kitsune/${name}.webp`] ? name : `fox-${foxStages[stage]}`
}

export function petArt(stage, pose, object) {
  return art[`./assets/kitsune/${pose === 'object' ? 'item-' + object : petPoseName(stage, pose)}.webp`]
}

function foxPose(game, summary, pose) {
  const key = avatarKey(summary.stage, pose)
  return illustration(key, { immediate: true, style: 'fox-character', alt: `${game.name} · ${foxStagesJa[summary.stage]}` })
    || illustration(`fox-${foxStages[summary.stage]}`, { immediate: true, style: 'fox-character', alt: game.name })
}

function petLayers(game, summary, pose, interactive) {
  const src = petArt(summary.stage, pose)
  const style = poseStyle(petPoseName(summary.stage, pose))
  const label = `${escape(game.name)} · ${foxStagesJa[summary.stage]}`
  const rig = interactive && summary.stage === 0 && pose === 'sitting' && !game.wear
  const interaction = interactive ? `<div class="pet-touch" role="group" aria-label="${petJa.controls}">
    ${touchTargets(summary.stage)}
    <button type="button" class="pet-hit pet-hit-wake" tabindex="-1" data-pet-action="wake" aria-label="${petJa.wakeControl}"></button>
  </div>` : ''
  return `<div class="pet-actors">
    <div class="pet-body" role="img" aria-label="${label}">
      <canvas class="pet-sprite" data-pet-sprite width="256" height="256" aria-hidden="true" hidden></canvas>
      ${rig ? '<canvas class="pet-rig" data-pet-rig aria-hidden="true" hidden></canvas>' : ''}
      <img class="fox-character pet-pose is-active" src="${src}" alt="" decoding="async" style="${style}" data-pet-pose>
      <img class="fox-character pet-pose" src="${src}" alt="" decoding="async" style="${style}" data-pet-pose>
      ${interactive && game.wear ? illustration(`item-${game.wear}`, { style: `fox-accessory wear-${game.wear}`, immediate: true }) : ''}
    </div>
    <img class="pet-prop" data-pet-object alt="" hidden>
    ${rig ? '<img class="pet-rig-prop" data-pet-rig-prop alt="" hidden>' : ''}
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
  return `<div class="pet-home" data-pet-home><section class="fox-world season-${game.season} home-${phase.art} stage-${summary.stage}" aria-label="${homesJa[phase.art]}">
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
    ${furniture ? illustration(`item-${furniture}`, { style: 'world-furniture' }) : ''}
    <div class="world-season" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${game.season === 'summer' ? illustration('season-summer', { style: 'summer-flowers' }) : ''}
  </section>
    <div class="pet-items" role="group" aria-label="${petJa.controls}">
      ${movements.length ? `<div class="pet-item-group">${movements.map(([name, label]) => petItem(name, label)).join('')}</div>` : ''}
      <div class="pet-item-group">
        ${touchControls.map(([name, label]) => petItem(name, label)).join('')}
        ${petItem('play', petJa.toy, illustration('item-toy', { immediate: true }))}
        ${petItem('feed', petJa.treat, illustration('item-taiyaki', { immediate: true }))}
      </div>
    </div>
  </div>`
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
