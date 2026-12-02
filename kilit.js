/* ORTAK ÇALIŞMA (Android + iPhone)
   - Siyah ekrana DOKUN        → seçili süre kadar siyah kalır, sonra ekran yanar + bildirim gelir.
   - Siyah ekrana BASILI TUT   → süre seçme paneli açılır (Hemen / 3 / 5 / 10 / 20 / 30 / 60 sn).
   - Açık ekrana İKİ KEZ DOKUN → başa döner (siyah).
   - Adresin sonuna ?sure=10 yazarak da süre verilebilir. */
(function () {
  "use strict";
  const A = AYARLAR, $ = (id) => document.getElementById(id);
  const bildirim = $("bildirim"), siyah = $("siyah"), ekran = $("ekran"), panel = $("sure-panel");
  $("baslik").textContent = A.baslik || A.uygulama;
  $("mesaj").textContent = A.mesaj;
  if ($("uyg")) $("uyg").textContent = A.uygulama;
  if ($("zaman")) { $("zaman").textContent = A.zaman || ""; if (!A.zaman) $("zaman").hidden = true; }

  // süre: adres > hafıza > veri.js
  let sure = Number(new URLSearchParams(location.search).get("sure"));
  if (!(sure >= 0)) { try { sure = Number(localStorage.getItem("kilit-sure")); } catch (e) { sure = NaN; } }
  if (!(sure >= 0) || isNaN(sure)) sure = Number(A.gecikme) || 0;

  let ses = null, bekle = null, acik = false, son = 0, basili = null, uzunBasildi = false;
  function cal() {
    if (A.titresim && navigator.vibrate) navigator.vibrate([110, 60, 110]);
    if (!A.ses || !ses) return;
    try {
      const t0 = ses.currentTime;
      [[0, 1046.5], [0.11, 1318.5], [0.22, 1568]].forEach(([d, f]) => {
        const o = ses.createOscillator(), g = ses.createGain(), b = t0 + d;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, b); g.gain.exponentialRampToValueAtTime(0.16, b + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, b + 0.42); o.connect(g).connect(ses.destination); o.start(b); o.stop(b + 0.45);
      });
    } catch (e) {}
  }
  function hazirla() {
    try { const r = document.documentElement.requestFullscreen; if (r) { const p = r.call(document.documentElement, { navigationUI: "hide" }); p && p.catch && p.catch(() => {}); } } catch (e) {}
    try { ses = ses || new (window.AudioContext || window.webkitAudioContext)(); ses.resume && ses.resume(); } catch (e) {}
  }
  function basla() {
    if (acik) return; acik = true; hazirla(); clearTimeout(bekle);
    bekle = setTimeout(() => {
      siyah.classList.add("acik");
      bekle = setTimeout(() => { bildirim.classList.add("var"); cal(); }, 380);
    }, sure * 1000);
  }
  function sifirla() { clearTimeout(bekle); bildirim.classList.remove("var"); siyah.classList.remove("acik"); acik = false; }

  // süre paneli
  panel.querySelectorAll("button[data-sn]").forEach((b) => {
    if (+b.dataset.sn === sure) b.classList.add("secili");
    b.addEventListener("click", (e) => {
      e.stopPropagation(); sure = +b.dataset.sn;
      try { localStorage.setItem("kilit-sure", sure); } catch (_) {}
      panel.querySelectorAll("button").forEach((x) => x.classList.toggle("secili", x === b));
      setTimeout(() => (panel.hidden = true), 250);
    });
  });
  panel.addEventListener("click", (e) => { if (e.target === panel) panel.hidden = true; });

  siyah.addEventListener("pointerdown", () => { uzunBasildi = false; clearTimeout(basili); basili = setTimeout(() => { uzunBasildi = true; panel.hidden = false; }, 800); });
  siyah.addEventListener("pointerup", () => { clearTimeout(basili); if (!uzunBasildi && panel.hidden) basla(); });
  siyah.addEventListener("pointerleave", () => clearTimeout(basili));
  siyah.addEventListener("contextmenu", (e) => e.preventDefault());

  ekran.addEventListener("pointerup", (e) => {
    if (e.target === siyah || panel.contains(e.target) || !acik) return;
    const t = Date.now(); if (t - son < 420) { sifirla(); son = 0; } else son = t;
  });
})();
