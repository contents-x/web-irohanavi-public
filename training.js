/* 入力はこのページでのみ利用し、保存・送信しない。 */
(() => {
  const plan = document.querySelector('.tr-plan');
  const tools = plan.querySelector('.tr-tools');
  const boxes = Array.from(plan.querySelectorAll('input[type=checkbox]'));
  function progress() {
    tools.querySelector('output').textContent =
      boxes.filter(el => el.checked).length + ' / ' + boxes.length + ' 項目を確認';
  }
  plan.addEventListener('change', progress);
  window.addEventListener('pageshow', progress);
  tools.querySelector('button').addEventListener('click', () => window.print());
  progress();
  tools.hidden = false;
})();
