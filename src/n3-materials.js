export function n3Materials(installed) {
  return `<section class="panel content-panel unlock-panel" aria-labelledby="n3-curriculum-heading">
    <h2 id="n3-curriculum-heading">N3 学習教材</h2>
    <form class="stack" data-form="unlock-n3">
      <label>パスワード <input type="password" name="access" placeholder="パスワード" required autocomplete="off" spellcheck="false"></label>
      <button class="button primary" type="submit">${installed ? '教材を更新' : 'ロックを解除'}</button>
      <p role="status" aria-live="polite"></p>
    </form>
    <a class="button secondary" href="#adventure">未知の世界へ</a>
  </section>`
}
