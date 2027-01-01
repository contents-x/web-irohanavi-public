(() => {
  const showTranscript=()=>{
    if (location.hash!=='#transcript') return;
    const text=document.getElementById('transcript');
    const parent=text?.closest('details');
    if(parent&&!parent.open){
      parent.open=true;
      parent.scrollIntoView({block:'start'});
    }
  };
  showTranscript();
  window.addEventListener('hashchange',showTranscript);
  const player = document.getElementById('wv-player');
  if (!player) return;
  const chapters = Array.from(document.querySelectorAll('.wv-scenes a[data-time]'));
  const offsets = chapters.map(a => Number(a.dataset.time));
  let active = 0, chosen = false;
  const mark = () => {
    const n = offsets.findIndex(t => t > player.currentTime);
    const current = (n === -1 ? chapters.length : n) - 1;
    if (current < 0 || current === active) return;
    chapters[active].removeAttribute('aria-current');
    chapters[current].setAttribute('aria-current','time');
    active = current;
  };
  const begin = () => {
    if (chosen) return;
    const t = new URLSearchParams(location.search).get('t');
    if (t && /^\d{1,3}$/.test(t) && Number(t) < player.duration) {
      player.currentTime = Number(t);
      mark();
    }
  };
  if (player.readyState >= 1) begin();
  else player.addEventListener('loadedmetadata', begin, {once:true});
  player.addEventListener('timeupdate', mark);
  player.addEventListener('seeked', mark);
  chapters.forEach((a,i) => a.addEventListener('click',ev => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey) return;
    ev.preventDefault();
    chosen = true;
    player.currentTime = offsets[i];
    player.play().catch(() => player.focus());
    if (location.protocol === 'https:' || location.protocol === 'http:') {
      try{history.replaceState(history.state, '', a.href)}catch{}
    }
    const rect = player.getBoundingClientRect();
    const header = document.querySelector('.header').offsetHeight;
    if (rect.top < header || rect.bottom > window.innerHeight) player.scrollIntoView({block:'center'});
  }));
})();
