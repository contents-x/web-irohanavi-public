// イロハナビ 公式サイトの動き：ヘッダーの影、スクロールで現れる、数字の数え上げ、
// 解説動画の小窓と質問ごとの頭出し、料金の組み立て、お問い合わせの送信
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

  /* お問い合わせ：HubSpot Forms API v3 に直接送る（姉妹サイトと同じ共用フォーム）。
     画面の表示は createElement と textContent で組み立てる（入力をそのまま HTML にしない） */
  var form = document.getElementById("contact-form");
  if (form) {
    var HUBSPOT_PORTAL_ID = "48367061";
    var HUBSPOT_FORM_GUID = "b6da14d0-d60d-4357-89fc-0015ed32b704";
    var SERVICE_NAME = "イロハナビ";
    var LIMITS = { company: 200, department: 100, fullName: 100, email: 254, phone: 30, message: 4000 };
    var TOPICS = {
      trial: {
        label: "14日間の無料お試しのお申し込み", title: "14日間 無料で試す",
        lead: "カード登録は要りません。お申し込みのあと、担当者からお試しの準備についてご連絡します。",
        submit: "お試しを申し込む", placeholder: "試してみたい資料（就業規則、カスハラの方針など）や、ご質問があればご記入ください。",
        next: ["このフォームでお申し込み", "担当者から、3営業日以内にメールでご連絡", "お試し用のアカウントをお渡しし、14日間お使いいただけます"],
        thanks: "お申し込みありがとうございます。", thanksNote: "担当者から、3営業日以内にメールでご連絡します。"
      },
      meeting: {
        label: "Web商談のご予約", title: "Web商談を予約する",
        lead: "30分のWeb商談で、その場で御社のPDFを動画にしてお見せします。",
        submit: "Web商談を申し込む", placeholder: "ご希望の日時の候補（いくつか）や、動画にしてみたい資料をご記入ください。",
        next: ["このフォームでお申し込み", "担当者から、日時の候補をメールでお送りします", "30分のWeb商談。その場で御社のPDFを動画にします"],
        thanks: "お申し込みありがとうございます。", thanksNote: "担当者から、3営業日以内に日時の候補をお送りします。"
      },
      document: {
        label: "資料のご請求", title: "資料をもらう",
        lead: "イロハナビでできること、料金、始めるまでの流れをまとめた資料をお送りします。社内で回して検討したい方に。",
        submit: "資料を請求する", placeholder: "ご質問などがあればご記入ください。",
        next: ["このフォームでご請求", "担当者から、資料をメールでお送りします", "ご不明な点は、いつでもご相談ください"],
        thanks: "ご請求ありがとうございます。", thanksNote: "3営業日以内に、資料をメールでお送りします。"
      },
      contact: {
        label: "そのほかのお問い合わせ", title: "お問い合わせ",
        lead: "イロハナビについてのご質問やご相談を承ります。",
        submit: "送信する", placeholder: "お問い合わせの内容をご記入ください。",
        next: ["このフォームで送信", "担当者から、3営業日以内にご連絡します"],
        thanks: "お問い合わせありがとうございます。", thanksNote: "3営業日以内にご連絡します。"
      }
    };
    var params = new URLSearchParams(location.search);
    var readParam = function (key) { var v = params.get(key); return v ? v.slice(0, 80) : null; };
    var source = readParam("source");
    var initial = { trial: "trial", meeting: "meeting", estimate: "meeting", document: "document" }[source] || "contact";
    var titleEl = document.getElementById("contact-title");
    var leadEl = document.getElementById("contact-lead");
    var nextEl = document.getElementById("contact-next");
    var submitBtn = form.querySelector(".form-submit");
    var messageEl = form.querySelector('[name="message"]');

    var applyTopic = function (key) {
      var t = TOPICS[key] || TOPICS.contact;
      titleEl.textContent = t.title;
      leadEl.textContent = t.lead;
      submitBtn.textContent = t.submit;
      messageEl.placeholder = t.placeholder;
      while (nextEl.firstChild) nextEl.removeChild(nextEl.firstChild);
      t.next.forEach(function (s) {
        var li = document.createElement("li");
        li.textContent = s;
        nextEl.appendChild(li);
      });
    };
    var radio = form.querySelector('input[name="topic"][value="' + initial + '"]');
    if (radio) radio.checked = true;
    applyTopic(initial);
    form.addEventListener("change", function (e) {
      if (e.target.name === "topic") applyTopic(e.target.value);
    });

    var read = function (fd, name) { return String(fd.get(name) || "").trim().slice(0, LIMITS[name] || 200); };
    var showError = function (text) {
      var box = form.querySelector(".form-error");
      if (!box) {
        box = document.createElement("p");
        box.className = "form-error";
        box.setAttribute("role", "alert");
        form.insertBefore(box, submitBtn);
      }
      box.textContent = text;
    };
    var showThanks = function (t) {
      var wrap = document.createElement("div");
      wrap.className = "form-thanks";
      wrap.setAttribute("role", "status");
      var ok = document.createElement("div");
      ok.className = "ok";
      ok.innerHTML = '<svg class="icon"><use href="#i-check"/></svg>';
      var h = document.createElement("h2");
      h.textContent = t.thanks;
      var p = document.createElement("p");
      p.textContent = t.thanksNote;
      var back = document.createElement("a");
      back.className = "btn btn-outline";
      back.href = "index.html";
      back.textContent = "トップページへ戻る";
      wrap.appendChild(ok); wrap.appendChild(h); wrap.appendChild(p); wrap.appendChild(back);
      form.parentNode.insertBefore(wrap, form);
      form.hidden = true;
      wrap.scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "center" });
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitBtn.disabled) return;
      var fd = new FormData(form);
      var topicKey = String(fd.get("topic") || "contact");
      var t = TOPICS[topicKey] || TOPICS.contact;

      if (String(fd.get("website") || "") !== "") { showThanks(t); return; } // 迷惑送信の対策（見えない欄が埋まっていたら送らない）

      var company = read(fd, "company");
      var department = read(fd, "department");
      var fullName = read(fd, "fullName");
      var email = read(fd, "email");
      var phone = read(fd, "phone");
      var size = String(fd.get("size") || "").slice(0, 40);
      var message = read(fd, "message");

      if (!company || !department || !fullName || !email) { showError("必須の項目が入っていません。ご確認ください。"); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError("メールアドレスの形をご確認ください。"); return; }
      if (!fd.get("consent")) { showError("プライバシーポリシーへの同意にチェックを入れてください。"); return; }

      submitBtn.disabled = true;
      submitBtn.classList.add("is-sending");

      var lines = ["[ご用件] " + t.label];
      if (size) lines.push("[従業員数] " + size);
      if (phone) lines.push("[電話番号] " + phone);
      var body = lines.join("\n") + (message ? "\n\n" + message : "");
      var tracking = ["[" + SERVICE_NAME + "経由のお問い合わせ]"];
      ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
        var v = readParam(k);
        if (v) tracking.push(k + ": " + v);
      });
      if (source) tracking.push("押したボタン: " + source);
      tracking.push("ページ: " + location.href.slice(0, 300));

      var payload = {
        fields: [
          { name: "company", value: company },
          { name: "busyo", value: department },
          { name: "lastname", value: fullName },
          { name: "firstname", value: fullName },
          { name: "email", value: email },
          { name: "message", value: body + "\n\n---\n" + tracking.join("\n") }
        ],
        context: { pageUri: location.href, pageName: SERVICE_NAME + " - " + t.label }
      };

      fetch("https://api.hsforms.com/submissions/v3/integration/submit/" + HUBSPOT_PORTAL_ID + "/" + HUBSPOT_FORM_GUID, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (res.ok) return res.json();
          return res.text().then(function (text) { throw new Error(text); });
        })
        .then(function () { showThanks(t); })
        .catch(function (err) {
          console.error("HubSpot submission error:", err);
          submitBtn.disabled = false;
          submitBtn.classList.remove("is-sending");
          showError("送信できませんでした。お手数ですが、もう一度お試しいただくか、メール・お電話でご連絡ください。");
        });
    });
  }
})();
