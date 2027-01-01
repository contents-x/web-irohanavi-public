// 提示例はページ内でのみ切り替える。問い合わせに渡すのは既存の料金試算項目だけ。
(() => {
  const budget = document.querySelector('#budget');
  if (budget) {
    const users = budget.querySelector('#ihd-users');
    const times = budget.querySelector('#ihd-times');
    const tiers = JSON.parse(budget.querySelector('[data-tiers]').dataset.tiers);
    const error = budget.querySelector('.ihd-error');
    const result = budget.querySelector('.ihd-out');
    const detail = budget.querySelector('#ihd-quote');
    const quote = document.querySelector('#cost a[href^="contact.html?source=estimate"]');
    function update() {
      const n = Number(users.value);
      const f = Number(times.value);
      const validN = users.validity.valid && Number.isInteger(n) && n >= 1 && n <= 500;
      const validF = times.validity.valid && Number.isInteger(f) && f >= 1 && f <= 365;
      users.setAttribute('aria-invalid', String(!validN));
      times.setAttribute('aria-invalid', String(!validF));
      result.hidden = !validN || !validF;
      error.hidden = !result.hidden;
      detail.href = validN ? 'pricing.html?people=' + n + '&months=12#estimate' : 'pricing.html#estimate';
      quote.href = 'contact.html?source=estimate' + (validN ? '&people=' + n + '&months=12&files=0' : '');
      if (result.hidden) {
        error.textContent = !validN ? (n > 500 ? '501名以上は個別にお見積もりします。' : '利用人数は1〜500名の整数で入力してください。') : '年間の研修回数は1〜365回の整数で入力してください。';
        return;
      }
      const month = tiers.find(tier => tier[0] >= n)[1];
      const renew = 12 * month, first = renew + 98000, all = n * f;
      const values = {n, f, all, month, first, renew, unit: Math.round(first / all)};
      for (const el of result.querySelectorAll('[data-result]')) {
        el.textContent = values[el.dataset.result].toLocaleString('ja-JP');
      }
    }
    budget.querySelector('.ihd-fields').hidden = false;
    budget.addEventListener('input', update);
    window.addEventListener('pageshow', update);
    update();
  }
  const group = document.querySelector('.ihd-switch');
  if (group) {
    const buttons = group.querySelectorAll('button');
    function show(button) {
      for (const control of buttons) {
        control.setAttribute('aria-pressed', String(control === button));
        document.getElementById(control.getAttribute('aria-controls')).hidden = control !== button;
      }
    }
    group.hidden = false;
    buttons.forEach(button => button.addEventListener('click', () => show(button)));
    show(buttons[0]);
  }
})();
