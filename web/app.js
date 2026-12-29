"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const content = $("#content");
const deckPicker = $("#deck-picker");
const editor = $("#editor");
const form = $("#word-form");
const ui = { view: "learn", deck: "", decks: new Map(), reviews: new Map(),
  selected: "", query: "", edit: "", state: null };
const reviewIntervals = [1, 3, 7, 14, 30];
const esc = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
const collectionDeck = "Từ bài đọc & bài nghe";
const keyFor = card => card.deck === collectionDeck ? collectionDeck : card.date + " | " + card.deck;
const usageSections = [
  {label:"Reading", field:"readingNote"},
  {label:"Listening", field:"listeningNote"},
  {label:"Writing", field:"writingNote"}
];
const THEME_KEY = "ielts-bubu-theme";
function addDays(isoDate, days) {
  const date = new Date(isoDate + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}
function updateThemeButton() {
  const btn = $("#theme-toggle");
  if (!btn) return;
  const light = currentTheme() === "light";
  btn.setAttribute("aria-pressed", String(light));
  btn.innerHTML = light
    ? '<span class="theme-glyph" aria-hidden="true">☾</span><span>Tối</span>'
    : '<span class="theme-glyph" aria-hidden="true">☀</span><span>Sáng</span>';
  btn.title = light ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng";
}
function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = next === "light" ? "#f4efe3" : "#101223";
  updateThemeButton();
  if ($("#pixel-book")) pixelBook($("#pixel-book"));
}
const formatDate = value => new Intl.DateTimeFormat("vi-VN", { dateStyle:"medium" })
  .format(new Date(value + "T12:00:00"));
const shortDate = new Intl.DateTimeFormat("vi-VN", { day:"2-digit", month:"2-digit", year:"numeric" });
const dateMarkup = date => `<time datetime="${esc(date)}">${shortDate.format(new Date(date + "T12:00:00"))}</time>`;
const wordButton = (label, action, classes = "secondary") =>
  `<button type="button" class="button ${classes}" data-action="${action}">${label}</button>`;

async function api(path, data) {
  const options = data ? { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(data) } : {};
  const response = await fetch("/api/" + path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Không mở được dữ liệu.");
  return result;
}

function notify(message) {
  const node = $("#notification");
  node.hidden = !message;
  node.textContent = message || "";
}

function currentCards() {
  return ui.decks.get(ui.deck)?.cards || [];
}

function currentAttempts() {
  const ids = new Set(currentCards().map(card => card.id));
  return ui.state.attempts.filter(attempt => ids.has(attempt.cardId));
}

function syncDecks() {
  const decks = new Map();
  for (const card of ui.state.cards) {
    const key = keyFor(card);
    if (!decks.has(key)) decks.set(key, {name:card.deck, date:card.date, cards:[]});
    const deck = decks.get(key);
    deck.cards.push(card);
    if (card.date < deck.date) deck.date = card.date;
  }
  ui.decks = new Map([...decks].sort(([, a], [, b]) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, "vi")));
  if (!ui.decks.has(ui.deck) && ui.deck !== collectionDeck) ui.deck = ui.decks.keys().next().value || "";
  const names = new Set([collectionDeck, ...[...ui.decks.values()].map(deck => deck.name)]);
  $("#deck-names").replaceChildren(...[...names].map(name => {
    const option = document.createElement("option");
    option.value = name;
    return option;
  }));
  renderDeckPicker();
  refreshReviews();
}

function renderDeckPicker() {
  const collecting = ui.deck === collectionDeck;
  const collectionButton = $('[data-action="open-collection"]');
  collectionButton?.setAttribute("aria-pressed", String(collecting));
  const selected = ui.decks.get(ui.deck) || (collecting ? {name:collectionDeck, cards:[]} : null);
  deckPicker.hidden = !selected;
  $("#deck-heading").textContent = selected ? "Bộ từ đang học" : "Chưa có bộ từ";
  if (!selected) return;
  $("#deck-title").textContent = selected.name;
  $("#deck-meta").innerHTML = collecting ? `${selected.cards.length} từ đã lưu`
    : `Ngày học ${dateMarkup(selected.date)} · ${selected.cards.length} từ`;

  const days = new Map();
  const option = (key, deck) => `<li><button type="button" class="deck-option" data-deck="${esc(key)}"
      aria-pressed="${key === ui.deck}"><span>${esc(deck.name)}</span><small>${deck.cards.length} từ</small></button></li>`;
  for (const [key, deck] of ui.decks) {
    if (key === collectionDeck) continue;
    if (!days.has(deck.date)) days.set(deck.date, []);
    days.get(deck.date).push(option(key, deck));
  }
  const collection = ui.decks.get(collectionDeck) || {name:collectionDeck, cards:[]};
  $("#deck-options").innerHTML = `<div class="deck-day"><ul>${option(collectionDeck, collection)}</ul></div>` +
    [...days].map(([date, options]) =>
    `<div class="deck-day"><p>${dateMarkup(date)}</p><ul>${options.join("")}</ul></div>`).join("");
}

function refreshReviews() {
  const reviews = new Map();
  const attempts = [...ui.state.attempts].sort((a, b) => a.date.localeCompare(b.date));
  const byCard = new Map();
  for (const attempt of attempts) {
    if (!byCard.has(attempt.cardId)) byCard.set(attempt.cardId, []);
    byCard.get(attempt.cardId).push(attempt);
  }
  for (const [key, deck] of ui.decks) {
    if (!deck.cards.length) continue;
    const byDay = new Map();
    for (const card of deck.cards) {
      for (const attempt of (byCard.get(card.id) || [])) {
        if (key === collectionDeck && attempt.date < card.date) continue;
        if (!byDay.has(attempt.date)) byDay.set(attempt.date, []);
        byDay.get(attempt.date).push(attempt);
      }
    }
    const days = [...byDay.keys()].sort();
    let stage = 0;
    let due = addDays(deck.date, reviewIntervals[0]);
    let covered = new Map();
    for (const day of days) {
      if (day < due) continue;
      for (const attempt of byDay.get(day)) {
        covered.set(attempt.cardId, attempt.correct);
      }
      const total = key === collectionDeck ? deck.cards.filter(card => card.date <= day).length : deck.cards.length;
      if (covered.size >= total) {
        const passed = [...covered.values()].filter(Boolean).length;
        const ok = passed * 10 >= total * 7;
        stage = ok ? Math.min(stage + 1, reviewIntervals.length - 1) : 0;
        due = addDays(day, reviewIntervals[stage]);
        covered = new Map();
      }
    }
    reviews.set(key, {
      stage,
      due,
      practiced: covered.size,
      total: deck.cards.length,
      isDue: due <= ui.state.today
    });
  }
  ui.reviews = reviews;
  renderReviews();
}

function isDeckDue(key = ui.deck) {
  return Boolean(ui.reviews.get(key)?.isDue);
}

function nextDueDeck(excludeKey = "") {
  const dueDecks = [];
  for (const [key, deck] of ui.decks) {
    if (key === excludeKey) continue;
    const review = ui.reviews.get(key);
    if (review?.isDue) dueDecks.push({key, name:deck.name, date:deck.date, due:review.due, total:review.total});
  }
  dueDecks.sort((a, b) => a.due.localeCompare(b.due) || a.date.localeCompare(b.date));
  return dueDecks[0] || null;
}

function renderReviews() {
  $("#review-schedule").hidden = !ui.decks.size;
  const summary = $("#review-summary");
  const list = $("#review-list");
  const dueDecks = [];
  let next = null;
  for (const [key, deck] of ui.decks) {
    const review = ui.reviews.get(key);
    if (!review) continue;
    if (review.isDue) {
      dueDecks.push({key, name:deck.name, date:deck.date, total:review.total,
        practiced:review.practiced, due:review.due});
    } else if (!next || review.due < next.date) {
      next = {name:deck.name, date:review.due, total:review.total};
    }
  }
  dueDecks.sort((a, b) => a.due.localeCompare(b.due) || a.date.localeCompare(b.date));
  $("#review-schedule").classList.toggle("has-due", Boolean(dueDecks.length));
  list.hidden = !dueDecks.length;
  if (dueDecks.length) {
    summary.textContent = `${dueDecks.length} bộ cần ôn hôm nay`;
    list.innerHTML = dueDecks.map(deck => {
      const progress = deck.practiced > 0 ? ` · đã ôn ${deck.practiced}/${deck.total}` : "";
      const collection = deck.key === collectionDeck;
      return `<li><button type="button" class="review-deck" data-review="${esc(deck.key)}">
      <strong>${esc(deck.name)}</strong>
      <span>Cả bộ ${deck.total} từ${progress}${collection ? "" : ` · Ngày ${dateMarkup(deck.date)}`}</span>
      <span class="review-action">${collection ? "Ôn bộ từ đã lưu" : "Ôn cả unit"} <span aria-hidden="true">→</span></span></button></li>`;
    }).join("");
  } else {
    summary.innerHTML = next
      ? `Lần ôn tiếp theo<br>${dateMarkup(next.date)} · ${esc(next.name)} (${next.total} từ)`
      : "Chưa có bộ từ để lập lịch ôn.";
    list.replaceChildren();
  }
}

function updateStudyDate() {
  if (!ui.state) return;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (today === ui.state.today) return;
  ui.state.today = today;
  renderDate();
  refreshReviews();
}

function renderDate() {
  $("#today").dateTime = ui.state.today;
  $("#today").textContent = formatDate(ui.state.today);
}

function statsMarkup() {
  const attempts = currentAttempts();
  const today = attempts.filter(item => item.date === ui.state.today);
  const mastered = new Set(attempts.filter(item => item.correct).map(item => item.cardId)).size;
  return `<div class="stats">
    <div class="stat"><b>${currentCards().length}</b><span>Từ trong bộ</span></div>
    <div class="stat"><b>${mastered}</b><span>Từ đã trả lời đúng</span></div>
    <div class="stat"><b>${today.length}</b><span>Lượt luyện hôm nay</span></div>
  </div>`;
}

function pixelBook(canvas) {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  const light = currentTheme() === "light";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const rect = (x,y,w,h,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
  const c = light ? {
    shadow:"#b9b09a", cover:"#262c52", leftRim:"#8da0ef", rightRim:"#6d82df",
    leftPage:"#fffdf7", rightPage:"#eef2ff", spine:"#5567c2", spineIn:"#354495",
    line1:"#4755a5", line2:"#8c97d1", ribbon:"#eb5e7c", face:"#2b3266", blush:"#ff8fa8",
    spark1:"#54b936", spark2:"#f09d1f", dot1:"#5567c2", dot2:"#8d63e6"
  } : {
    shadow:"#191c42", cover:"#17193b", leftRim:"#c3b8ff", rightRim:"#8ca3f3",
    leftPage:"#f4edff", rightPage:"#dce4ff", spine:"#a18dea", spineIn:"#7d6bd2",
    line1:"#767ccb", line2:"#a0a7e5", ribbon:"#ffa1bc", face:"#525ab0", blush:"#ffabc6",
    spark1:"#c5fb86", spark2:"#ffcd7a", dot1:"#a1a6ff", dot2:"#bc99ff"
  };
  rect(17,55,88,5,c.shadow); rect(25,52,73,8,c.shadow);
  rect(22,44,77,9,c.cover); rect(18,19,85,30,c.cover);
  rect(22,17,29,28,c.leftRim); rect(51,20,8,28,c.leftRim);
  rect(64,20,8,28,c.rightRim); rect(72,17,27,28,c.rightRim);
  rect(24,13,29,29,c.leftPage); rect(53,16,6,29,c.leftPage);
  rect(66,16,6,29,c.rightPage); rect(72,13,25,29,c.rightPage);
  rect(59,22,7,24,c.spine); rect(60,25,4,17,c.spineIn);
  rect(72,23,9,3,c.line1); rect(84,23,8,3,c.line1);
  rect(72,29,19,2,c.line2); rect(72,34,13,2,c.line2);
  rect(74,39,7,2,c.line2); rect(82,38,5,14,c.ribbon); rect(82,52,3,2,c.ribbon);
  rect(32,22,3,3,c.face); rect(42,22,3,3,c.face); rect(35,29,7,2,c.face);
  rect(33,27,2,2,c.blush); rect(42,27,2,2,c.blush);
  rect(35,36,11,2,c.line2); rect(29,36,4,2,c.line2);
  [[13,13,c.spark1],[107,14,c.spark2],[99,56,c.spark1],[49,5,c.spark2]].forEach(([x,y,color]) => {
    rect(x+3,y,2,8,color); rect(x,y+3,8,2,color);
  });
  rect(13,37,3,3,c.dot1); rect(112,27,3,3,c.dot2); rect(31,5,2,2,c.dot1);
}

function usageMarkup(card) {
  const rows = usageSections.filter(({field}) => card[field]).map(({label, field}) =>
    `<div><dt>${label}</dt><dd><p>${esc(card[field])}</p>
    ${field === "listeningNote" ? audioButton(card.example, "Nghe câu ví dụ") : ""}</dd></div>`);
  return rows.length ? `<section class="study-usage" aria-label="Cách dùng trong bài thi">
    <h3>Cách dùng trong bài thi</h3><dl>${rows.join("")}</dl></section>` : "";
}

function detailMarkup(card, edit = true) {
  if (!card) return '<div class="detail empty">Không tìm thấy từ phù hợp.</div>';
  return `<article class="detail">
    <div class="section-head"><div class="actions"><h2 lang="en">${esc(card.word)}</h2><span class="tag">${esc(card.pos)}</span></div>
      <div class="actions">${wordButton("Phát âm", "speak")}${edit ? wordButton("Sửa", "edit") : ""}</div></div>
    <span class="ipa">${esc(card.ipa)}</span>
    ${card.deck === collectionDeck ? `<p class="collection-meta">Đã thêm ${dateMarkup(card.date)}${card.origin ? " · Nguồn " +
      (card.origin === "reading" ? "Reading" : "Listening") : ""}</p>` : ""}
    <p class="word-meaning">${esc(card.vi)}</p>
    <p class="definition" lang="en">${esc(card.en)}</p>
    <div class="example"><p lang="en">${esc(card.example)}</p><p>${esc(card.translation)}</p></div>
    <dl class="word-relations"><dt>Đồng nghĩa</dt><dd>${relatedMarkup(card, "syn")}</dd>
      <dt>Trái nghĩa</dt><dd>${esc(card.ant || "—")}</dd>
      <dt>Dạng từ</dt><dd>${relatedMarkup(card, "forms")}</dd>
      ${inflectionMarkup(card)}</dl>
    ${usageMarkup(card)}
  </article>`;
}

function renderWordList() {
  const query = normalize(ui.query);
  const cards = currentCards().filter(card => normalize(card.word + " " + card.vi).includes(query));
  if (!cards.some(card => card.id === ui.selected)) ui.selected = cards[0]?.id || "";
  $("#word-list").innerHTML = cards.length
    ? cards.map(card => `<button class="word-item" type="button" data-card="${esc(card.id)}"
        aria-pressed="${card.id === ui.selected}"><b lang="en">${esc(card.word)}</b><span class="tag">${esc(card.pos)}</span></button>`).join("")
    : '<p class="empty">Không có từ phù hợp.</p>';
  $("#word-detail").innerHTML = detailMarkup(cards.find(card => card.id === ui.selected));
}

function renderLearn() {
  const active = currentCards()[0];
  const collecting = ui.deck === collectionDeck;
  const header = collecting ? `<section class="collection-header">
    <div><h1 id="collection-title" tabindex="-1">${esc(collectionDeck)}</h1>
    <p>${currentCards().length} từ đã lưu</p></div>
    <div class="actions">${active ? wordButton("Bắt đầu luyện", "start") + wordButton("Dịch câu Việt → Anh", "collection-translation", "primary") : ""}
    ${wordButton("Thêm từ vào bộ", "add", "primary")}</div></section>` : `<section class="hero">
    <div class="hero-copy"><div class="eyebrow">${active ? esc(active.deck) : "BỘ TỪ CỦA BẠN"}</div>
    <h1>Ôn Từ Vựng</h1><p>Đọc ví dụ, nghe phát âm và luyện phản xạ với bộ từ bạn chọn.</p>
    ${wordButton("Bắt đầu luyện", "start", "primary")}</div>
    <canvas id="pixel-book" class="hero-art" width="124" height="68" aria-hidden="true"></canvas>
    </section>${statsMarkup()}`;
  content.innerHTML = `${header}
    <div class="section-head"><h2>Danh sách từ</h2>
      <input class="search" id="search" type="search" aria-label="Tìm từ hoặc nghĩa" placeholder="Tìm từ hoặc nghĩa" value="${esc(ui.query)}"></div>
    <div class="word-layout${collecting ? " collection-layout" : ""}"><div class="word-list" id="word-list" aria-label="Danh sách từ"></div><div id="word-detail"></div></div>`;
  pixelBook($("#pixel-book"));
  renderWordList();
}

function renderProgress() {
  const attempts = currentAttempts();
  const recent = [...attempts].reverse().slice(0,20);
  const rate = attempts.length ? Math.round(attempts.filter(item => item.correct).length / attempts.length * 100) + "%" : "—";
  const cards = new Map(currentCards().map(card => [card.id,card]));
  content.innerHTML = `<h1>Tiến độ của bộ từ</h1>${statsMarkup()}
      <div class="section-head"><h2>Lượt luyện gần đây</h2><span class="tag">${rate} đúng</span></div>
      <div class="history">${recent.length ? `<ul>${recent.map(item =>
        `<li><b>${esc(cards.get(item.cardId)?.word)}</b> · ${esc(modes[item.mode]?.label)} · ${item.correct ? "Đúng" : "Cần ôn"} · ${formatDate(item.date)}</li>`).join("")}</ul>`
        : '<p class="muted">Kết quả sẽ xuất hiện sau khi bạn luyện bộ từ này.</p>'}</div>`;
}

function render() {
  $("#breadcrumb").textContent = ({learn:"TỪ VỰNG", practice:"LUYỆN TẬP", progress:"TIẾN ĐỘ", pronunciation:"ÂM CUỐI", grammar:"NGỮ PHÁP", collectionTranslation:"DỊCH CÂU"})[ui.view];
  for (const nav of document.querySelectorAll("[data-view]")) {
    if (nav.dataset.view === ui.view || (ui.view === "collectionTranslation" && nav.dataset.view === "practice")) nav.setAttribute("aria-current","page");
    else nav.removeAttribute("aria-current");
  }
  if (ui.view === "learn") renderLearn();
  else if (ui.view === "progress") renderProgress();
  else if (ui.view === "pronunciation") renderPronunciationGuide();
  else if (ui.view === "grammar") renderGrammar();
  else if (ui.view === "collectionTranslation") renderCollectionTranslation();
  else renderPractice();
}

function go(view) {
  resetQuestion();
  ui.view = view;
  if (view === "practice") startPractice();
  if (view === "collectionTranslation") startCollectionTranslation();
  render();
  if (view === "pronunciation" || view === "grammar") {
    const heading = $("#content h1");
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start"});
  }
}

function selectDeck(key, review, view = ui.view) {
  if (view === "collectionTranslation" && key !== collectionDeck) view = "learn";
  deckPicker.open = false;
  if (!review) {
    $("summary", deckPicker).focus();
    if (key === ui.deck && view === ui.view) return;
    if (play.filter === "due") play.filter = "all";
  }
  ui.deck = key;
  ui.query = "";
  ui.selected = "";
  renderDeckPicker();
  if (review) {
    play.filter = "due";
    go("practice");
    $("#exercise").focus();
  } else {
    if (view !== ui.view) return go(view);
    if (ui.view === "practice") startPractice();
    render();
  }
}

function speak(text, rate = .85, reportError = notify) {
  if (!("speechSynthesis" in window)) return reportError("Trình duyệt này không hỗ trợ phát âm.");
  if (!text) return;
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = "en-GB";
  const voice = speechSynthesis.getVoices().find(item => item.lang.replace("_","-").toLowerCase() === "en-gb");
  if (voice) msg.voice = voice;
  msg.rate = rate;
  msg.onerror = event => {
    if (!["canceled","interrupted"].includes(event.error)) reportError("Không phát được âm thanh. Hãy thử mở bằng Edge hoặc Chrome.");
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(msg);
}

function editCard(card) {
  stopBlast();
  const deck = currentCards()[0];
  ui.edit = card?.id || "";
  form.reset();
  $("#editor-title").textContent = card ? "Sửa từ vựng" : "Thêm từ vựng";
  $("#form-status").textContent = "";
  const collecting = ui.deck === collectionDeck;
  const values = card || {date:ui.state.today,
    deck:collecting ? collectionDeck : deck?.date === ui.state.today ? deck.deck : "Từ mới"};
  $("#editor-deck-note").textContent = collecting
    ? "Bộ này gom từ bạn lưu qua nhiều ngày."
    : "Cùng ngày và cùng tên bộ sẽ được lưu chung một bộ từ.";
  $("#usage-editor").open = collecting || Boolean(card?.origin || usageSections.some(({field}) => card?.[field]));
  for (const [field, value] of Object.entries(values)) {
    const input = form.elements.namedItem(field);
    if (input) input.value = value;
  }
  editor.showModal();
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(form));
  if (ui.edit) payload.id = ui.edit;
  const save = $("button[type=submit]",form);
  save.disabled = true;
  $("#form-status").textContent = "";
  try {
    const result = await api("card",payload);
    const at = ui.state.cards.findIndex(card => card.id === result.card.id);
    if (at < 0) ui.state.cards.push(result.card);
    else ui.state.cards[at] = result.card;
    ui.deck = keyFor(result.card);
    ui.selected = result.card.id;
    ui.query = "";
    editor.close();
    syncDecks();
    go("learn");
    notify("Đã lưu từ " + result.card.word + " vào " + result.card.deck + ".");
  } catch (err) {
    $("#form-status").textContent = err.message;
  } finally {
    save.disabled = false;
  }
});

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (event.target.closest("#home")) {
    event.preventDefault();
    if (ui.state) go("learn");
  }
  if (!button || !ui.state) return;
  if (button.dataset.view) return go(button.dataset.view);
  if (button.dataset.review) return selectDeck(button.dataset.review, true);
  if (button.dataset.deck) return selectDeck(button.dataset.deck, false);
  if (button.dataset.card) {
    ui.selected = button.dataset.card;
    for (const row of document.querySelectorAll("[data-card]")) row.setAttribute("aria-pressed",String(row === button));
    $("#word-detail").innerHTML = detailMarkup(currentCards().find(card => card.id === ui.selected));
    if (matchMedia("(max-width:650px)").matches) $("#word-detail").scrollIntoView({block:"nearest"});
    return;
  }
  const action = button.dataset.action;
  if (action === "open-collection") {
    selectDeck(collectionDeck, false, "learn");
    const heading = $("#collection-title");
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start"});
    return;
  }
  if (button.dataset.pronounce !== undefined) {
    const card = ui.view === "practice" ? activeCard() : currentCards().find(item => item.id === ui.selected);
    return openPronunciation(button, card);
  }
  if (button.dataset.audio) return playPronunciation(button);
  if (action === "toggle-theme") return applyTheme(currentTheme() === "light" ? "dark" : "light");
  if (action === "add") return editCard();
  if (action === "import-guide") return $("#import-guide").showModal();
  if (action === "import") {
    $("#import-guide").close();
    return $("#import-file").click();
  }
  if (action === "close") return editor.close();
  if (action === "start") return go("practice");
  if (action === "collection-translation") return go("collectionTranslation");
  if (action === "edit") return editCard(currentCards().find(card => card.id === ui.selected));
  if (action === "speak") {
    const card = ui.view === "practice" ? activeCard() : currentCards().find(item => item.id === ui.selected);
    return speak(card?.word);
  }
  if (ui.view === "practice") practiceClick(button);
});

document.addEventListener("input", event => {
  if (event.target.id === "search") { ui.query = event.target.value; renderWordList(); }
});

$("#import-file").addEventListener("change", async event => {
  const [file] = event.target.files;
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size > 250000) throw new Error("Chọn tệp JSON dưới 250 KB.");
    const cards = JSON.parse((await file.text()).replace(/^﻿/,""));
    if (!Array.isArray(cards)) throw new Error("Tệp cần chứa một danh sách thẻ JSON.");
    const result = await api("import",{cards});
    ui.state.cards.push(...result.cards);
    if (result.cards.length) {
      ui.deck = keyFor(result.cards[0]);
      ui.selected = result.cards[0].id;
      ui.query = "";
      syncDecks();
      go("learn");
    }
    notify("Đã nhập " + result.cards.length + " từ. Bỏ qua " + result.skipped + " thẻ trùng.");
  } catch (err) {
    notify("Chưa nhập được bộ từ. " + err.message);
  }
});

editor.addEventListener("close", () => {
  if (ui.view === "practice" && actualMode() === "blast" && !play.result) renderQuestion();
});

window.addEventListener("DOMContentLoaded", async () => {
  applyTheme(currentTheme());
  try {
    ui.state = await api("state");
    renderDate();
    syncDecks();
    render();
    if (ui.state.cloudStorage) $("#storage-label").textContent = "Lưu trực tuyến";
    if (ui.state.showImportGuide) {
      $("#show-import-guide").hidden = false;
      const guideKey = "ielts-bubu-anldt-import-guide";
      let seenGuide = false;
      try {
        seenGuide = localStorage.getItem(guideKey) === "seen";
        localStorage.setItem(guideKey, "seen");
      } catch {}
      if (!seenGuide) $("#import-guide").showModal();
    }
    window.addEventListener("focus", updateStudyDate);
    window.setInterval(updateStudyDate, 30_000);
    if (ui.state.warnings.length) notify(ui.state.warnings.join(" · "));
  } catch (err) {
    content.textContent = "Không tải được dữ liệu học. " + err.message;
  } finally {
    content.removeAttribute("aria-busy");
  }
});
