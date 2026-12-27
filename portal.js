// 研修の組み合わせを切り替える。
(()=>{
  const choices=$$('[data-path]');
  if(choices.length){
    const change=(active)=>{
      press(choices,active);
      choices.forEach(button=>document.getElementById(button.getAttribute('aria-controls')).hidden=active!==button);
    };
    choices.forEach(b=>b.addEventListener('click',()=>change(b)));
    const fromUrl=choices.find(b=>b.dataset.path===query.get('path'));
    if(fromUrl) change(fromUrl);
  }
})();
