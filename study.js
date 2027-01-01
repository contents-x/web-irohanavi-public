(() => {
  'use strict';
  const panel = document.getElementById('study-test');
  if (!panel) return;
  const rows = Array.from(document.querySelectorAll('#review-times tbody tr'));
  if (rows.some(r => !r.dataset.start?.trim() || !r.dataset.end?.trim())) return;
  const spans = rows.map(row => ({
    start: Number(row.dataset.start), end: Number(row.dataset.end),
    title: row.querySelector('th')?.textContent.trim(),
    link: row.querySelector('td a')?.getAttribute('href')
  }));
  if (spans.length !== 10 || spans.some(r => !r.title || !r.link || !Number.isFinite(r.end) || !(r.end > r.start && r.start >= 0))) return;
  const select = panel.querySelector('select');
  if (!select) return;
  const render = () => {
    const step = Number(select.value);
    if (![15, 20, 30, 45, 60, 90, 120].includes(step)) { panel.hidden = true; return; }
    panel.hidden = false;
    const hits = [];
    const bars = panel.querySelector('.study-nums');
    const list = panel.querySelector('ul');
    list.replaceChildren();
    bars.replaceChildren();
    for (const r of spans) {
      const mark = (Math.floor(r.start / step) + 1) * step;
      if (mark < r.end) hits.push({...r, mark});
    }
    panel.querySelector('output').textContent = step + '秒ごとに切ると、10問中' + hits.length + '問で復習区間が分かれます。';
    for (let i = 0; i < spans.length; i++) {
      const bar = document.createElement('i');
      if (i < hits.length) bar.className = 'split';
      bars.append(bar);
    }
    for (const r of hits) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.textContent = r.title + '（' + r.start + '秒から見る）';
      a.href = r.link;
      li.append(a, '　最初の境目は' + r.mark + '秒');
      list.append(li);
    }
    panel.querySelector('details').hidden = hits.length === 0;
  };
  select.addEventListener('change', render);
  render();
})();
