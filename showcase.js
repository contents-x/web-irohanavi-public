// 画像への通常リンクを残し、対応ブラウザでは同じダイアログ内で比較する。
(() => {
  const links = [...document.querySelectorAll('[data-view]')];
  if (!links.length || typeof openModal !== 'function' || typeof modal?.showModal !== 'function') return;
  const names = links.map(a => a.closest('div').querySelector('h3 span').textContent);
  const plainClick = e => !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0;
  document.querySelector('[data-iv-film]')?.addEventListener('click', event => {
    if (!plainClick(event) || typeof showVideo !== 'function') return;
    event.preventDefault();
    showVideo(event.currentTarget.dataset.ivFilm);
  });
  const openView = (link, start) => link.addEventListener('click', event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    openModal('screen-dialog iv-dialog', names[start]+'の画面例',
      '<div class="iv-image-area"></div><div class="iv-actions" role="group" aria-label="画面例の切り替え">'+
      names.map(name => '<button type="button" data-page>'+name+'</button>').join('')+
      '<button type="button" data-size>拡大する</button></div>');
    const holder = body.querySelector('.iv-image-area');
    const buttons = [...body.querySelectorAll('[data-page]')];
    const size = body.querySelector('[data-size]');
    const title = document.getElementById('dialog-title');
    const resize = large => {
      holder.classList.toggle('is-large', large);
      holder.scrollTop = holder.scrollLeft = 0;
      size.textContent = large ? '全体を表示' : '拡大する';
      holder.tabIndex = large ? 0 : -1;
    };
    const show = index => {
      const img = links[index].querySelector('img').cloneNode();
      img.loading = 'eager';
      holder.replaceChildren(img);
      title.textContent = names[index]+'の画面例';
      press(buttons, buttons[index]);
      resize(false);
    };
    buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
    size.addEventListener('click', () => resize(!holder.classList.contains('is-large')));
    show(start);
  });
  links.forEach(openView);
  const course = document.querySelector('[data-iv-learn]');
  if (course) openView(course, links.findIndex(a => a.dataset.view === 'learn'));
})();
