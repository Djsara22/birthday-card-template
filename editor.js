/* On-screen editor. Tap any text or photo on the card to change it.
   Everything is edited in place; nothing is sent anywhere. Photos and text stay in this browser until you download the card. */
(function () {
  "use strict";
  const C = CARD_CONFIG;
  const SCHEMA = {
    cameraPhotos: { label: "Polaroid", min: 1, max: 8, page: 2, photo: true, fields: [["caption", "Caption", "area"]], blank: () => ({ src: "", caption: "" }) },
    gallery: { label: "Scrapbook photo", min: 1, max: 6, page: 3, photo: true, fields: [["label", "Short label"], ["caption", "Caption", "area"]], blank: () => ({ src: "", label: "", caption: "" }) },
    wishes: { label: "Wish", min: 0, max: 6, page: 6, fields: [["icon", "Emoji"], ["text", "Wish", "area"]], blank: () => ({ icon: "🌟", text: "" }) }
  };
  const EXTRA = {
    songName: [["songUrl", "Spotify song link (optional)"], ["@audio"]],
    recipientName: [["senderName", "Your name"], ["signOff", "Sign-off"]],
    greeting: [["year", "Year"]],
    finaleHint: [["finaleWord", "Pop-up word"], ["finaleEmojis", "Emojis that fly up", "emoji"]]
  };
  const AREA = new Set(["heroSubtitle", "cakeMessage", "cakeWish", "treeMessage", "finaleMessage", "wishesDoneSub"]);
  const EMOJI = "💗 💖 💕 😍 🥰 😘 🥹 😊 😂 🤗 🎂 🎉 🎈 🎁 🌸 🌹 ✨ 🌟 ☕ 🍰 🫶 🌙 ❤️".split(" ");
  const SPOTIFY = /^https:\/\/open\.spotify\.com\/(intl-[a-z]{2}\/)?track\/[A-Za-z0-9]+/;
  const IMG_MAX = 15e6, AUDIO_MAX = 10e6;
  let editing = false, reload = false, last = null, saveTimer;
  // unexpected errors: friendly message for the person, technical details only in the browser console
  const friendly = "Something went wrong. Your changes are kept in this browser, so try reloading the page.";
  window.addEventListener("error", e => { console.error(e.error || e.message); note(friendly); });
  window.addEventListener("unhandledrejection", e => { console.error(e.reason); note(friendly); });

  const css = document.createElement("style");
  css.textContent = `
  .ed-pill,.ed-bar button,.ed-sheet button{font:500 13px Poppins,system-ui,sans-serif;border:0;border-radius:999px;padding:10px 16px;color:#a23d63;background:#ffe8ef;cursor:pointer}
  .ed-pill{position:fixed;z-index:90;left:12px;top:calc(env(safe-area-inset-top,0px) + 12px);background:rgba(255,255,255,.9);box-shadow:0 4px 14px rgba(0,0,0,.12)}
  .ed-bar{position:fixed;z-index:100;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 10px);background:#fff;box-shadow:0 -4px 18px rgba(0,0,0,.12);font:400 12px Poppins,system-ui,sans-serif;color:#7a4a5e}
  .ed-bar .on,.ed-sheet .go{background:#e5668f;color:#fff}.ed-bar .msg{flex-basis:100%;text-align:center}
  .ed-sheet{position:fixed;z-index:102;left:0;right:0;bottom:0;max-height:52vh;overflow:auto;background:#fff;color:#4a2638;padding:14px 16px calc(env(safe-area-inset-bottom,0px) + 14px);border-radius:20px 20px 0 0;box-shadow:0 -8px 28px rgba(0,0,0,.2);font:400 14px Poppins,system-ui,sans-serif;text-align:left}
  .ed-sheet h4{margin:0 0 8px;font:500 15px Poppins,system-ui,sans-serif;color:#c23a6b}
  .ed-sheet label{display:block;margin:10px 0 3px;font-size:12px;color:#8c6075}
  .ed-sheet input[type=text],.ed-sheet textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1.5px solid #f4b8cb;border-radius:12px;color:#4a2638;background:#fff}
  .ed-sheet .emo{display:flex;gap:2px;overflow-x:auto;margin:0 0 4px}.ed-sheet .emo button{background:none;padding:4px 6px;font-size:22px}
  .ed-sheet .row{display:flex;gap:12px;align-items:center;margin:8px 0}.ed-sheet img{width:64px;height:64px;object-fit:cover;border-radius:10px}
  .ed-sheet .acts{display:flex;gap:8px;margin-top:14px}.ed-sheet .acts button{flex:1}.ed-sheet .err{color:#b3261e;font-size:12px;margin-top:4px}
  body.editing [data-k],body.editing [data-it],body.editing [data-ph]{outline:1.5px dashed rgba(229,102,143,.85);outline-offset:3px;cursor:pointer}`;
  document.head.append(css);

  const h = (t, p = {}, ...k) => { const e = document.createElement(t); Object.assign(e, p); k.flat().forEach(c => e.append(c)); return e; };
  const split = v => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(v)].map(x => x.segment) : Array.from(v);
  const idb = () => new Promise((ok, no) => { const r = indexedDB.open("card", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = no; });
  const blobOf = u => fetch(u).then(r => r.blob());
  const toData = b => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); });
  const resize = (file, cb) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL("image/jpeg", .8)); };
      im.src = r.result; };
    r.readAsDataURL(file);
  };

  /* ---- saving ---- */
  async function save() {
    if (!C.finaleEmojis.length) C.finaleEmojis = ["💗"];
    const c = Object.assign({}, C);
    try {
      const st = (await idb()).transaction("f", "readwrite").objectStore("f");
      if (/^(blob|data):/.test(C.songAudio)) { st.put(await blobOf(C.songAudio), "audio"); c.songAudio = "idb"; } else st.delete("audio");
      localStorage.setItem("cardConfig", JSON.stringify(c));
      return true;
    } catch (e) { note("Could not save in this browser. Try fewer or smaller photos, or download the card."); return false; }
  }
  const queueSave = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); };
  async function download() {
    const c = Object.assign({}, C);
    if (/^(blob|data):/.test(C.songAudio)) c.songAudio = await toData(await blobOf(C.songAudio));
    const cfg = JSON.stringify(c).replace(/</g, "\\u003c");
    let x = window.__SRC.replace(/<script id="cap">[\s\S]*?<\/script>/, () => '<script>var m=document.createElement("script");m.textContent=document.getElementById("main").textContent;document.body.append(m)<\/script>');
    x = x.replace('<script src="config.js"></script>', () => "<script>const CARD_CONFIG=" + cfg + ";<\/script>").replace(/<script id="ovr">[\s\S]*?<\/script>/, "");
    const a = h("a", { href: URL.createObjectURL(new Blob([x], { type: "text/html" })), download: "my-card.html" });
    document.body.append(a); a.click(); a.remove();
  }
  const live = k => document.querySelectorAll('[data-k="' + k + '"]').forEach(e => { e.textContent = (e.dataset.pre || "") + C[k] + (e.dataset.post || ""); });
  const leave = async () => { if (reload && await save()) { sessionStorage.setItem("cardEdit", JSON.stringify({ page: cur })); location.reload(); } };

  /* ---- fields ---- */
  function textField(o, key, label, type) {
    let i, err = h("div", { className: "err" });
    const apply = () => {
      if (type === "emoji") o[key] = split(i.value.replace(/\s/g, ""));
      else if (key === "songUrl" && i.value && !SPOTIFY.test(i.value)) { err.textContent = "Paste a Spotify track link, e.g. https://open.spotify.com/track/..."; return; }
      else o[key] = i.value;
      err.textContent = ""; if (key === "songUrl") reload = true; if (!reload) live(key); queueSave();
    };
    const val = type === "emoji" ? o[key].join("") : (o[key] ?? "");
    i = type === "area" || AREA.has(key) ? h("textarea", { value: val, rows: 3, maxLength: 600, oninput: apply }) : h("input", { type: "text", value: val, maxLength: 200, oninput: apply });
    return [h("label", {}, label), i, err];
  }
  function photoField(o, key, onSet) {
    const pv = h("img", { alt: "" }); pv.src = o[key] || "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#f6d5df"/></svg>');
    const inp = h("input", { type: "file", accept: "image/*", hidden: true, onchange: () => {
      const f = inp.files[0]; if (!f) return;
      if (!/^image\//.test(f.type) || f.size > IMG_MAX) return note("Please choose an image under 15 MB.");
      resize(f, d => { o[key] = d; pv.src = d; onSet && onSet(d); queueSave(); }); } });
    return h("div", { className: "row" }, pv, h("button", { textContent: "Choose photo", onclick: () => inp.click() }), inp);
  }
  function audioField() {
    const nm = h("span", { textContent: C.songAudio ? (C.songAudioName || "Song selected") : "No song file chosen" });
    const inp = h("input", { type: "file", accept: "audio/*", hidden: true, onchange: () => {
      const f = inp.files[0]; if (!f) return;
      if (!/^audio\//.test(f.type) || f.size > AUDIO_MAX) return note("Please choose an audio file under 10 MB.");
      C.songAudio = URL.createObjectURL(f); C.songAudioName = f.name; nm.textContent = f.name; reload = true; queueSave(); } });
    return [h("label", {}, "Song file (mp3 / m4a, up to 10 MB)"), h("div", { className: "row" }, h("button", { textContent: "Choose song", onclick: () => inp.click() }), nm,
      h("button", { textContent: "Remove", onclick: () => { C.songAudio = ""; C.songAudioName = ""; nm.textContent = "No song file chosen"; reload = true; queueSave(); } })), inp];
  }

  /* ---- bottom sheet ---- */
  function openSheet(el) {
    closeSheet();
    const body = [], d = el.dataset; let title = "Edit text", remove = null;
    if (d.it) {
      const [k, n] = d.it.split("."), sc = SCHEMA[k], o = C[k][+n]; title = sc.label + " " + (+n + 1); reload = true;
      if (sc.photo) body.push(photoField(o, "src"));
      sc.fields.forEach(([key, lab, t]) => body.push(textField(o, key, lab, t)));
      if (C[k].length > sc.min) remove = () => { if (confirm("Remove this " + sc.label.toLowerCase() + "?")) { C[k].splice(+n, 1); reload = true; closeSheet(); leave(); } };
    } else if (d.ph) {
      title = "Photo"; body.push(photoField(C, d.ph, v => { const i = el.querySelector("img"); if (i) i.src = v; }));
    } else {
      body.push(textField(C, d.k, "Text"));
      (EXTRA[d.k] || []).forEach(([key, lab, t]) => body.push(key === "@audio" ? audioField() : textField(C, key, lab, t)));
    }
    const sheet = h("div", { className: "ed-sheet", id: "edSheet" }, h("h4", { textContent: title }),
      h("div", { className: "emo" }, EMOJI.map(e => h("button", { textContent: e, onpointerdown: v => v.preventDefault(), onclick: () => {
        if (!last) return; const s = last.selectionStart ?? last.value.length;
        last.value = last.value.slice(0, s) + e + last.value.slice(last.selectionEnd ?? s); last.selectionStart = last.selectionEnd = s + e.length; last.dispatchEvent(new Event("input")); } }))),
      ...body.flat(), h("div", { className: "acts" }, remove ? h("button", { textContent: "Remove", onclick: remove }) : "", h("button", { className: "go", textContent: "Done", onclick: () => { closeSheet(); leave(); } })));
    sheet.addEventListener("focusin", e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type === "text" || e.target.tagName === "TEXTAREA") last = e.target; });
    document.body.append(sheet);
  }
  const closeSheet = () => { const s = document.getElementById("edSheet"); if (s) s.remove(); last = null; };

  /* ---- toolbar and edit mode ---- */
  const pill = h("button", { className: "ed-pill", textContent: "Edit", onclick: () => setEditing(true) });
  const msg = h("div", { className: "msg", textContent: "Tap any text or photo on the card to change it." });
  const note = t => { msg.textContent = t; };
  const themeBtn = h("button", { onclick: () => { C.theme = C.theme === "midnight" ? "blush" : "midnight"; document.body.dataset.theme = C.theme; themeBtn.textContent = "Look: " + C.theme; queueSave(); } });
  const addBtn = h("button", { onclick: async () => { const k = Object.keys(SCHEMA).find(x => SCHEMA[x].page === cur); if (!k) return; C[k].push(SCHEMA[k].blank()); reload = true; await leave(); } });
  const bar = h("div", { className: "ed-bar" }, msg, themeBtn, addBtn,
    h("button", { textContent: "Download card", onclick: download }),
    h("button", { textContent: "Reset", onclick: async () => { if (!confirm("Reset the whole card to the template?")) return; localStorage.removeItem("cardConfig"); try { (await idb()).transaction("f", "readwrite").objectStore("f").delete("audio"); } catch (e) {} location.reload(); } }),
    h("button", { className: "on", textContent: "Done", onclick: () => { closeSheet(); setEditing(false); } }));
  function syncAdd() {
    const k = Object.keys(SCHEMA).find(x => SCHEMA[x].page === cur);
    addBtn.style.display = k && C[k].length < SCHEMA[k].max ? "" : "none";
    if (k) addBtn.textContent = "Add " + SCHEMA[k].label.toLowerCase();
  }
  // the template always shows the song and wishes slides so they can be filled in; a downloaded card hides them if empty
  function syncPages() {
    ON[5] = 1; ON[6] = 1;
    SHOWN.length = 0; ON.forEach((v, i) => v && SHOWN.push(i));
    $("dots").innerHTML = "<i></i>".repeat(SHOWN.length);
    [...$("dots").children].forEach((x, i) => x.classList.toggle("on", i === SHOWN.indexOf(cur)));
  }
  function setEditing(on) {
    editing = on; syncPages(); document.body.classList.toggle("editing", on);
    pill.style.display = on ? "none" : ""; bar.remove();
    if (on) { themeBtn.textContent = "Look: " + C.theme; syncAdd(); document.body.append(bar); }
  }
  document.addEventListener("click", ev => {
    if (!editing || ev.target.closest(".ed-bar,.ed-sheet")) return;
    const t = ev.target.closest("[data-k],[data-it],[data-ph]");
    if (t) { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); openSheet(t); }
  }, true);
  const goOrig = go; go = n => { goOrig(n); if (editing) syncAdd(); };

  document.body.append(pill);
  let back = null; try { back = JSON.parse(sessionStorage.getItem("cardEdit")); sessionStorage.removeItem("cardEdit"); } catch (e) {}
  if (back) { setEditing(true); go(back.page); }
})();
