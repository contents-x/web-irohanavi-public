// 製品画面の見本（開発中の画面をもとにした説明用の絵）。<div class="mock" data-mock="portal"></div> のように置く
(function () {
  var ic = function (n) { return '<svg class="icon"><use href="#i-' + n + '"/></svg>'; };

  var portal =
    '<div class="mock-window">' +
      '<div class="mock-top"><span class="mock-dots"><i></i><i></i><i></i></span>' +
        '<span class="mock-app">社内ポータル</span>' +
        '<span class="mock-search">' + ic('search') + '資料・動画をさがす</span></div>' +
      '<div class="mock-body">' +
        '<nav class="mock-side">' +
          '<a>ホーム</a><h6>資料と動画</h6>' +
          '<a class="on">会社・理念<span>3</span></a>' +
          '<a>人事制度・社内ルール<span>5</span></a>' +
          '<a>サービス・営業資料<span>4</span></a>' +
          '<a>提案の事例<span>2</span></a>' +
          '<h6>確かめる</h6><a>チェッククイズ<span>6</span></a>' +
          '<h6>つくる</h6><a>資料・動画を載せる</a>' +
        '</nav>' +
        '<div class="mock-main">' +
          '<p class="mock-h">会社・理念</p>' +
          '<p class="mock-lead">会社の紹介と、私たちが大事にしていること。</p>' +
          '<p class="mock-label">動画で見る</p>' +
          '<div class="mock-cards">' +
            '<div class="mock-vcard"><div class="mock-thumb"><span class="mock-dur">1:19</span><span class="mock-play"></span><b>会社の紹介</b></div>' +
              '<div class="mock-vmeta"><b>会社の紹介</b><span>全員・入社した人 ・ <em class="mock-seen">見た</em></span></div></div>' +
            '<div class="mock-vcard"><div class="mock-thumb is-alt"><span class="mock-dur">1:42</span><span class="mock-play"></span><b>理念と行動の指針</b></div>' +
              '<div class="mock-vmeta"><b>理念と行動の指針</b><span>全員 ・ 期限 4月30日</span></div></div>' +
          '</div>' +
          '<p class="mock-label">資料 <span class="mock-new">いつも最新版</span></p>' +
          '<div class="mock-docs">' +
            '<div class="mock-doc"><a>会社案内（最新版）</a><span>PDF</span></div>' +
            '<div class="mock-doc"><a>理念・行動指針</a><span>PDF</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  var quiz = function (compact) {
    return '<div class="mock-quiz">' +
      '<p class="mock-quiz-head">確認テスト 1 / 3<span>｜</span>カスタマーハラスメントの方針</p>' +
      '<p class="mock-quiz-q">店頭でお客様から強い言葉を受けました。最初に相談するのは誰ですか？</p>' +
      '<p class="mock-opt">A. その場で自分だけで対応する</p>' +
      '<p class="mock-opt is-ok">B. 店長に相談する<span>' + ic('check') + '正解</span></p>' +
      '<p class="mock-opt">C. 後で同僚に話す</p>' +
      (compact ? '' : '<p class="mock-expl"><b>解説</b>当社では、まず店長に相談します。1人で抱えないことが方針です。相談した人が不利になることはありません。</p>') +
    '</div>';
  };

  var row = function (name, dept, view, viewCls, test, testCls) {
    return '<tr><td>' + name + '</td><td>' + dept + '</td><td><span class="mock-pill ' + viewCls + '">' + view + '</span></td><td><span class="mock-pill ' + testCls + '">' + test + '</span></td></tr>';
  };
  var admin =
    '<div class="mock-window mock-admin">' +
      '<div class="mock-admin-head"><div><b>就業規則（新入社員向け）</b><span>期限 4月30日</span></div>' +
        '<div class="mock-admin-sum"><span>視聴 <b>4</b>/5人</span><span>理解 <b>3</b>/5人</span></div></div>' +
      '<table><thead><tr><th>氏名</th><th>部署</th><th>動画の視聴</th><th>確認テスト</th></tr></thead><tbody>' +
        row('社員A', '営業', '視聴済み（2回）', 'is-ok', '理解を確認', 'is-ok') +
        row('社員B', '営業', '視聴済み（1回）', 'is-ok', '理解を確認', 'is-ok') +
        row('社員C', '製造', '視聴済み（1回）', 'is-ok', '解説を見て再確認', 'is-mid') +
        row('社員D', '製造', '未視聴', 'is-ng', '未回答', 'is-ng') +
        row('社員E', '総務', '視聴済み（3回）', 'is-ok', '理解を確認', 'is-ok') +
      '</tbody></table>' +
    '</div>';

  var p2v =
    '<div class="mock-p2v">' +
      '<div class="p2v-pdf"><span class="p2v-tag">PDF</span><b>会社案内</b><i></i><i></i><i class="s"></i><i></i><i></i><i class="s"></i></div>' +
      '<div class="p2v-arrow">' + ic('arrow-right') + '<small>自動で動画に</small></div>' +
      '<div class="p2v-video"><div class="p2v-screen"><span class="mock-dur">1:20</span>' +
        '<b>大切にしている3つのこと</b>' +
        '<ol><li>お客様の声から始める</li><li>約束の期日を守る</li><li>困ったら1人で抱えない</li></ol>' +
        '<span class="p2v-sub">私たちが大切にしていることを、3つご紹介します。</span></div>' +
        '<div class="p2v-bar"><span></span></div></div>' +
    '</div>';

  var flowRow = function (who, steps) {
    var h = '<div class="flow-row"><span class="flow-who">' + who + '</span><div class="flow-steps">';
    steps.forEach(function (s) { h += '<span class="flow-step">' + s + '</span>'; });
    return h + '<span class="flow-step is-test">確認テスト</span></div></div>';
  };
  var flow =
    '<div class="mock-flow">' +
      flowRow('新卒社員', ['会社の理念', '就業規則', '人事制度', '自社のサービス']) +
      flowRow('新人の営業', ['会社の理念', '商品の資料', '提案の事例', '営業の進め方']) +
    '</div>';

  var make = { portal: function () { return portal; }, quiz: quiz, admin: function () { return admin; }, p2v: function () { return p2v; }, flow: function () { return flow; } };
  document.querySelectorAll('[data-mock]').forEach(function (el) {
    var f = make[el.getAttribute('data-mock')];
    if (f) el.innerHTML = f(el.hasAttribute('data-compact'));
  });
})();
