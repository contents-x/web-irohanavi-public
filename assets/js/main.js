// イロハナビ 公式サイトの動き：ヘッダーの影、スクロールで現れる、数字の数え上げ、
// 解説動画の小窓と質問ごとの頭出し、料金の組み立て、お問い合わせ先の案内
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("motion-ready"); // 3秒の保険（head のスクリプト）を止める
  var motion = root.classList.contains("js-motion");

  /* ヘッダー：スクロールしたら影をつける */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 数字を0から数え上げる（小数点の桁はそのまま。数字以外の文字は触らない） */
  function countUp(el) {
    Array.prototype.forEach.call(el.childNodes, function (node) {
      if (node.nodeType !== 3 || !/^\s*\d+(\.\d+)?\s*$/.test(node.nodeValue)) return;
      var text = node.nodeValue.trim();
      var end = parseFloat(text);
      var digits = (text.split(".")[1] || "").length;
      var start = null;
      var duration = 1100;
      node.nodeValue = (0).toFixed(digits);
      function step(now) {
        if (start === null) start = now;
        var p = Math.min((now - start) / duration, 1);
        node.nodeValue = (end * (1 - Math.pow(1 - p, 3))).toFixed(digits);
        if (p < 1) requestAnimationFrame(step); else node.nodeValue = text;
      }
      requestAnimationFrame(step);
    });
  }

  /* スクロールで現れる・製品画面の見本が動き出す */
  if (motion) {
    var selector = [
      ".issue", ".eyebrow", ".h2", ".sec-lead", ".ba-box", ".ba-arrow", ".stat", ".law-table tbody tr", ".law-note",
      ".sub-title", ".law-bridge", ".feature", ".more-grid", ".consult-card", ".movie-player", ".chapters", ".admin-block",
      ".scene", ".fit", ".bbox", ".op", ".result", ".plan-notes", ".cmp-wrap", ".step", ".ask", ".trial",
      ".faq-list details", ".final-card", ".company-table", ".contact-card", ".form-card", ".side-card", ".legal-body"
    ].join(",");
    var targets = Array.prototype.filter.call(document.querySelectorAll(selector), function (el) {
      return !el.closest(".hero");
    });
    var order = new Map();
    targets.forEach(function (el) {
      var n = order.get(el.parentElement) || 0;
      order.set(el.parentElement, n + 1);
      el.classList.add("rv");
      el.style.setProperty("--rv-delay", Math.min(n, 5) * 80 + "ms");
    });
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        entry.target.querySelectorAll(".stat-num").forEach(countUp);
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { reveal.observe(el); });

    var live = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-live");
        live.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    document.querySelectorAll(".mock").forEach(function (el) { live.observe(el); });
  }

  /* 解説動画：ファーストビューのボタンで小窓を開いて再生 */
  var dialog = document.getElementById("video-modal");
  var opener = document.querySelector("[data-open-video]");
  if (dialog && opener && typeof dialog.showModal === "function") {
    var modalVideo = dialog.querySelector("video");
    opener.addEventListener("click", function () {
      dialog.showModal();
      var p = modalVideo.play();
      if (p && p.catch) p.catch(function () {});
    });
    dialog.querySelector("[data-close-video]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () { modalVideo.pause(); });
  } else if (opener) {
    opener.addEventListener("click", function () { location.hash = "#example"; });
  }

  /* 解説動画：質問ごとに頭出しし、いま見ている質問に色をつける */
  var movie = document.getElementById("movie-video");
  var chapterButtons = Array.prototype.slice.call(document.querySelectorAll(".chapters [data-t]"));
  if (movie && chapterButtons.length) {
    chapterButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        movie.currentTime = +b.getAttribute("data-t");
        var p = movie.play();
        if (p && p.catch) p.catch(function () {});
      });
    });
    movie.addEventListener("timeupdate", function () {
      var current = null;
      chapterButtons.forEach(function (b) { if (movie.currentTime >= +b.getAttribute("data-t")) current = b; });
      chapterButtons.forEach(function (b) { b.classList.toggle("is-current", b === current); });
    });
  }

  /* 料金の組み立て：プランと人数から月額を出す */
  var builder = document.getElementById("builder");
  if (builder) {
    var price = {
      light: [19800, 24800, 29800, 39800, 49800, 69800, 98000],
      standard: [29800, 39800, 49800, 64800, 79800, 118000, 168000],
      premium: [49800, 59800, 79800, 99800, 128000, 178000, 248000]
    };
    var planName = { light: "ライト", standard: "スタンダード", premium: "プレミアム" };
    var peopleName = ["30人まで", "50人まで", "100人まで", "200人まで", "300人まで", "500人まで", "1,000人まで"];
    var priceEl = document.getElementById("r-price");
    var yearEl = document.getElementById("r-year");
    var shown = 29800;
    var tween = 0;
    var yen = function (n) { return Math.round(n).toLocaleString("ja-JP"); };
    var render = function (value) {
      priceEl.textContent = yen(value);
      yearEl.textContent = yen(Math.round(value) * 11);
    };
    var update = function () {
      var plan = builder.querySelector('input[name="plan"]:checked').value;
      var n = +builder.querySelector('input[name="people"]:checked').value;
      var target = price[plan][n];
      document.getElementById("r-plan").textContent = planName[plan] + "・" + peopleName[n];
      cancelAnimationFrame(tween);
      if (!motion) { shown = target; render(target); return; }
      var from = shown, start = null;
      var step = function (now) {
        if (start === null) start = now;
        var p = Math.min((now - start) / 350, 1);
        shown = from + (target - from) * (1 - Math.pow(1 - p, 3));
        render(p < 1 ? shown : target);
        if (p < 1) tween = requestAnimationFrame(step); else shown = target;
      };
      tween = requestAnimationFrame(step);
    };
    builder.addEventListener("change", update);
    update();
  }

  // 過去の画面を開いた場合も、現在の専用窓口へ案内する。
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    var params = new URLSearchParams(location.search);
    var intent = params.get("source");
    var next = new URL("https://contentsx.jp/irohanavi-contact.html");
    if (["meeting", "estimate", "video", "document", "trial", "contact"].indexOf(intent) >= 0) {
      next.searchParams.set("source", intent === "trial" ? "video" : intent);
    }
    var link = document.createElement("a");
    link.textContent = "イロハナビの専用窓口へ進む";
    link.href = next.href;
    form.parentNode.insertBefore(link, form);
    form.hidden = true;
    if (location.origin === "https://irohanavi.jp" || location.origin === "https://www.irohanavi.jp") {
      location.replace(next.href);
    }
  }
})();
