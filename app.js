// 室配丙精華網頁：離線註冊＋網頁筆記
// 筆記只存在這支手機的瀏覽器（localStorage），不會上傳到任何地方。
(function () {
  "use strict";

  // ---------- 離線 ----------
  const state = document.querySelector(".offline-state");
  function say(text) { if (state) state.textContent = text; }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.addEventListener("message", (e) => {
      if (e.data && e.data.type === "version" && e.data.ready) {
        say("✅ 已存到這支手機，沒網路也能看");
      }
    });
    navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready)
      .then((reg) => { if (reg.active) reg.active.postMessage("version"); })
      .catch(() => say(""));
  }

  // ---------- 筆記 ----------
  const PREFIX = "shipei-notes:";

  function load(key) {
    try { return JSON.parse(localStorage.getItem(PREFIX + key) || "[]"); }
    catch (e) { return []; }
  }
  function save(key, list) {
    localStorage.setItem(PREFIX + key, JSON.stringify(list));
  }
  function stamp(t) {
    const d = new Date(t);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function initNotes(box) {
    const key = box.dataset.key;
    const list = box.querySelector(".notes-list");
    const input = box.querySelector(".notes-input");
    const addBtn = box.querySelector(".notes-add");
    const msg = box.querySelector(".notes-msg");
    if (!list || !input || !addBtn) return;

    try { localStorage.setItem(PREFIX + "_test", "1"); localStorage.removeItem(PREFIX + "_test"); }
    catch (e) {
      msg.textContent = "這個瀏覽器不能存筆記（可能是無痕模式）。";
      input.disabled = addBtn.disabled = true;
      return;
    }

    function flash(text) { msg.textContent = text; }

    function render() {
      const notes = load(key);
      list.innerHTML = "";
      notes.forEach((n) => {
        const li = document.createElement("li");
        li.className = "note";
        const text = document.createElement("p");
        text.className = "note-text";
        text.textContent = n.text;
        const meta = document.createElement("p");
        meta.className = "note-meta";
        meta.textContent = stamp(n.t);
        const edit = document.createElement("button");
        edit.type = "button"; edit.className = "btn small"; edit.textContent = "修改";
        const del = document.createElement("button");
        del.type = "button"; del.className = "btn small danger"; del.textContent = "刪除";
        const tools = document.createElement("div");
        tools.className = "note-tools";
        tools.append(edit, del);
        li.append(text, meta, tools);
        list.append(li);

        edit.addEventListener("click", () => {
          const ta = document.createElement("textarea");
          ta.className = "notes-input"; ta.rows = 3; ta.value = n.text;
          const ok = document.createElement("button");
          ok.type = "button"; ok.className = "btn small"; ok.textContent = "儲存";
          const cancel = document.createElement("button");
          cancel.type = "button"; cancel.className = "btn small ghost"; cancel.textContent = "取消";
          tools.replaceChildren(ok, cancel);
          text.replaceWith(ta);
          ta.focus();
          ok.addEventListener("click", () => {
            const v = ta.value.trim();
            if (!v) { flash("內容是空的；要刪掉請按「刪除」。"); return; }
            const all = load(key);
            const it = all.find((x) => x.id === n.id);
            if (it) { it.text = v; it.t = Date.now(); save(key, all); }
            render(); flash("已儲存修改。");
          });
          cancel.addEventListener("click", render);
        });

        del.addEventListener("click", () => {
          if (!confirm("確定刪除這則筆記？刪掉就找不回來了。")) return;
          save(key, load(key).filter((x) => x.id !== n.id));
          render(); flash("已刪除。");
        });
      });
    }

    addBtn.addEventListener("click", () => {
      const v = input.value.trim();
      if (!v) { flash("先寫點內容再按新增。"); return; }
      const all = load(key);
      all.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: v, t: Date.now() });
      save(key, all);
      input.value = "";
      render(); flash("已新增。");
    });

    render();
  }

  document.querySelectorAll(".notes[data-key]").forEach(initNotes);
})();
