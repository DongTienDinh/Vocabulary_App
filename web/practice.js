"use strict";

const modes = {
  flash: {label:"Flashcard", icon:"▤", hint:"Lật thẻ và tự đánh giá bạn nhớ từ đến đâu."},
  quiz: {label:"Quiz", icon:"?", hint:"Chọn nghĩa phù hợp. Có thể dùng phím 1–4."},
  listen: {label:"Listening", icon:"♫", hint:"Nghe phát âm rồi gõ từ tiếng Anh."},
  cloze: {label:"Điền chỗ trống", icon:"…", hint:"Điền đúng dạng từ trong câu ví dụ."},
  sentence: {label:"Đặt câu", icon:"¶", hint:"Gõ hoặc đọc câu tiếng Anh có chứa từ mục tiêu."},
  blast: {label:"Card Blast", icon:"✦", hint:"Gõ từ tiếng Anh trước khi thẻ chạm đáy."},
  type: {label:"Gõ từ", icon:"⌨", hint:"Đọc nghĩa tiếng Việt và gõ từ tiếng Anh."},
  mixed: {label:"Tổng hợp", icon:"◈", hint:"Đổi dạng bài sau mỗi thẻ trong bộ."},
  translate: {label:"Dịch hai chiều", icon:"⇄", hint:"Dịch từ hoặc câu rồi so với đáp án mẫu."}
};
const sequence = ["quiz","listen","cloze","sentence","type","blast","translate","flash"];
const SLOTS_KEY = "ielts-bubu-slots";
function loadShowSlots() {
  try { return localStorage.getItem(SLOTS_KEY) !== "off"; } catch { return true; }
}
const play = {mode:"flash", queue:[], index:0, filter:"all", direction:"en-vi", level:"word",
  flipped:false, result:null, submitting:false, score:0, blast:null, running:false, mic:null,
  token:0, choices:null, showSlots:loadShowSlots(), hintCount:0};

function normalize(value) {
  return String(value ?? "").normalize("NFC").toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/[-–—]/g," ")
    .replace(/[^\p{L}\p{M}\p{N}' ]/gu," ").replace(/\s+/g," ").trim();
}

function withoutAccents(value) {
  return value.normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
}

function splitAnswers(value) {
  return String(value ?? "").split("|").map(s=>s.trim()).filter(Boolean);
}

function meaningAnswers(card) {
  return card.vi.split(/[,;]/).map(s=>s.trim()).filter(Boolean).concat(splitAnswers(card.aliasesVi));
}

function accepted(input, answers, vietnamese = false) {
  const value = normalize(input);
  if (!value) return false;
  return answers.some(answer => {
    const target = normalize(answer);
    return value === target ||
      (vietnamese && value === withoutAccents(value) && value === withoutAccents(target));
  });
}

function shuffled(items) {
  const output = [...items];
  for (let i = output.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [output[i], output[j]] = [output[j], output[i]];
  }
  return output;
}

function lastMissed() {
  const latest = new Map(currentAttempts().map(attempt => [attempt.cardId,attempt]));
  return new Set([...latest.values()].filter(attempt => !attempt.correct).map(attempt=>attempt.cardId));
}

function activeCard() { return play.queue[play.index]; }
function actualMode() { return play.mode === "mixed" ? sequence[play.index % sequence.length] : play.mode; }

function stopBlast() {
  if (play.blast) cancelAnimationFrame(play.blast);
  play.blast = null;
  play.running = false;
}

function stopMic() {
  if (play.mic) {
    const recognition = play.mic;
    play.mic = null;
    recognition.abort();
  }
}

function resetQuestion() {
  stopBlast();
  stopMic();
  play.token++;
  play.flipped = false;
  play.result = null;
  play.submitting = false;
  play.choices = null;
  play.hintCount = 0;
}

function startPractice() {
  resetQuestion();
  updateStudyDate();
  const cards = currentCards();
  play.queue = [...cards];
  if (play.filter === "missed") {
    const misses = lastMissed();
    play.queue = cards.filter(card => misses.has(card.id));
  } else if (play.filter === "due") {
    play.queue = isDeckDue(ui.deck) ? [...cards] : [];
  }
  play.index = 0;
  play.score = 0;
}

function usageForms(card) {
  const base = normalize(card.word);
  const forms = [base, ...splitAnswers(card.wordUsage)].map(normalize);
  for (const item of card.forms.matchAll(/([\p{L}-]+)\s*\((?:past|-ing|plural)\)/gu)) {
    forms.push(normalize(item[1]));
  }
  if (card.pos.includes("v.") && /^[a-z]+$/.test(base)) {
    forms.push(base.endsWith("e") ? base + "d" : base + "ed");
    forms.push(base.endsWith("e") && !base.endsWith("ee") ? base.slice(0,-1) + "ing" : base + "ing");
  }
  if (/^[a-z]+$/.test(base) && (card.pos.includes("n.") || card.pos.includes("v."))) {
    const plural = /[^aeiou]y$/.test(base) ? base.slice(0,-1) + "ies" :
      /(?:s|sh|ch|x|z|o)$/.test(base) ? base + "es" : base + "s";
    forms.push(plural);
  }
  return [...new Set(forms.filter(Boolean))].sort((a,b)=>b.length-a.length);
}

function escapePattern(value) {
  return value.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
}

function wordPattern(forms) {
  const patterns = forms.map(form => escapePattern(form).replace(/'/g, "['’‘]").replace(/ /g, "[\\s–—-]+"));
  return new RegExp("\\b(?:" + patterns.join("|") + ")\\b", "iu");
}

function clozeFor(card) {
  const forms = usageForms(card);
  const match = forms.length && card.example.match(wordPattern(forms));
  if (!match?.[0]) return null;
  return {text:card.example.slice(0, match.index) + "_____" + card.example.slice(match.index + match[0].length),
    answer:match[0]};
}

function quizOptions(card) {
  const target = new Set(meaningAnswers(card).map(normalize));
  const seen = new Set(target);
  const alternatives = [];
  const nearby = shuffled(currentCards().filter(item=>item.id !== card.id));
  const extra = shuffled(ui.state.cards.filter(item=>keyFor(item)!==ui.deck));
  for (const item of [...nearby, ...extra]) {
    const first = meaningAnswers(item)[0];
    const key = normalize(first);
    if (key && !seen.has(key)) {
      seen.add(key);
      alternatives.push(first);
    }
    if (alternatives.length === 3) break;
  }
  return alternatives.length === 3
    ? shuffled([{text:meaningAnswers(card)[0], correct:true},...alternatives.map(text=>({text,correct:false}))])
    : null;
}

function exerciseSpec(card) {
  const mode = actualMode();
  if (mode === "quiz") {
    if (play.choices === null) play.choices = quizOptions(card) || [];
    return {prompt:card.word, lang:"en", answers:meaningAnswers(card), target:"vi", choices:play.choices};
  }
  if (mode === "listen") return {prompt:"Nghe và gõ từ", answers:[card.word], target:"en", audio:true};
  if (mode === "cloze") {
    const cloze = clozeFor(card);
    return cloze ? {prompt:cloze.text, lang:"en", answers:[cloze.answer], target:"en", translation:card.translation}
      : {prompt:"Gõ từ tiếng Anh", answers:[card.word], target:"en",
         note:"Câu ví dụ chưa chứa dạng từ có thể ẩn."};
  }
  if (mode === "sentence") return {prompt:card.word, lang:"en", answers:[card.example], target:"en", sentence:true};
  if (mode === "translate") {
    const toEn = play.direction === "vi-en";
    const full = play.level === "sentence";
    const answers = full
      ? toEn ? [card.example,...splitAnswers(card.sentenceEn)] : [card.translation,...splitAnswers(card.sentenceVi)]
      : toEn ? [card.word,...splitAnswers(card.aliasesEn)] : meaningAnswers(card);
    return {prompt:full ? (toEn ? card.translation : card.example) : (toEn ? card.vi : card.word),
      lang:toEn ? "vi" : "en", target:toEn ? "en" : "vi", answers, freeTranslation:full};
  }
  return {prompt:card.vi, answers:[card.word], target:"en", blast:mode === "blast"};
}

function renderPractice() {
  const active = currentCards()[0];
  const useDirection = play.mode === "translate" || play.mode === "mixed";
  content.innerHTML = `<h1>Luyện tập</h1>
    <p class="muted">${active ? esc(active.deck) + (ui.deck === collectionDeck ? "" : " · " + formatDate(active.date)) : "Thêm một bộ từ để bắt đầu luyện."}</p>
    <div class="mode-grid" role="group" aria-label="Chế độ luyện">${Object.entries(modes).map(([id,mode]) =>
      `<button type="button" class="mode" data-mode="${id}" aria-pressed="${id === play.mode}">
        <span aria-hidden="true">${mode.icon}</span>${mode.label}</button>`).join("")}${ui.deck === collectionDeck ? `<button type="button" class="mode" data-action="collection-translation"><span aria-hidden="true">¶</span>Dịch câu Việt → Anh</button>` : ""}</div>
    <div class="toolbar">
      <label>Phạm vi <select id="practice-filter">
      <option value="all">Cả bộ</option>
      <option value="missed"${play.filter==="missed"?" selected":""}>Cần ôn lại</option>
      <option value="due"${play.filter==="due"?" selected":""}>Đến lịch ôn</option></select></label>
      ${useDirection ? `<label>Chiều dịch <select id="direction"><option value="en-vi">Anh → Việt</option>
        <option value="vi-en"${play.direction==="vi-en"?" selected":""}>Việt → Anh</option></select></label>
        <label>Nội dung <select id="level"><option value="word">Từ</option>
          <option value="sentence"${play.level==="sentence"?" selected":""}>Câu</option></select></label>` : ""}
    </div>
    <section id="exercise" class="exercise" aria-label="Bài luyện" tabindex="-1"></section>`;
  renderQuestion();
}

function feedbackMarkup(result) {
  if (!result) return "";
  return `<div class="feedback ${result.correct === true ? "good" : result.correct === false ? "bad" : ""}" role="status">
    <strong>${esc(result.title)}</strong>
    ${result.input ? `<p>Bạn nhập: ${esc(result.input)}</p>` : ""}
    ${result.reference ? `<p>Đáp án mẫu: ${esc(result.reference)}</p>` : ""}
    ${result.note ? `<p>${esc(result.note)}</p>` : ""}
    </div>`;
}

function isRevealableChar(char) {
  return /[\p{L}\p{N}\p{M}]/u.test(char);
}

function supportsWordAssist(mode, spec) {
  return Boolean(
    spec &&
    spec.answers?.length &&
    !spec.choices?.length &&
    !spec.sentence &&
    !spec.blast &&
    !spec.freeTranslation &&
    (mode === "cloze" || mode === "listen" || mode === "type" || mode === "translate" || mode === "quiz")
  );
}

function assistWordsFor(spec) {
  const primary = spec?.answers?.[0] || "";
  const words = primary.trim().split(/\s+/u)
    .map(word => Array.from(normalize(word)))
    .filter(word => word.length);
  return words.length ? words : null;
}

function countRevealable(words) {
  return words.reduce((count, word) => count + word.filter(isRevealableChar).length, 0);
}

function revealedHintText(words, hintCount) {
  if (!hintCount) return "";
  let remaining = hintCount;
  const out = [];
  for (let w = 0; w < words.length && remaining > 0; w++) {
    if (w > 0) out.push(" ");
    for (const char of words[w]) {
      if (remaining <= 0) break;
      out.push(char);
      if (isRevealableChar(char)) remaining--;
    }
  }
  return out.join("");
}

function matchedPrefixLetters(words, value) {
  const typed = Array.from(normalize(value));
  let index = 0;
  let matched = 0;
  for (let w = 0; w < words.length; w++) {
    if (w > 0) {
      if (typed[index] !== " ") return matched;
      index++;
    }
    for (const char of words[w]) {
      const entry = typed[index++];
      if (!isRevealableChar(char)) {
        if (entry !== char) return matched;
        continue;
      }
      if (entry !== char) return matched;
      matched++;
    }
  }
  return matched;
}

function clozeMeaningMarkup(card, spec) {
  return `<div class="cloze-hint">
    <p id="cloze-meaning"><strong>Gợi ý tiếng Việt</strong> ${esc(card.vi)}</p>
    ${spec.translation ? `<p class="cloze-translation">${esc(spec.translation)}</p>` : ""}
    </div>`;
}

function wordAssistMarkup(spec, words, result) {
  const total = countRevealable(words);
  return `<div class="word-assist" id="word-assist">
    <div class="assist-bar">
      <button type="button" class="button secondary assist-btn" id="toggle-slots-btn" data-action="toggle-slots" aria-pressed="${play.showSlots}">
        <span aria-hidden="true">${play.showSlots ? "▣" : "▢"}</span>
        <span>${play.showSlots ? "Ẩn ô từ" : "Hiện ô từ"}</span>
      </button>
      ${!result ? `<button type="button" class="button secondary assist-btn" id="hint-letter-btn" data-action="hint-letter">
        <span aria-hidden="true">?</span>
        <span id="hint-letter-label"></span>
      </button>` : ""}
    </div>
    <p id="hint-readout" class="hint-readout" role="status" hidden></p>
    <div id="cloze-spelling" class="cloze-spelling" ${play.showSlots ? "" : "hidden"}>
      <p id="cloze-count">${words.length} từ · ${total} ký tự</p>
      <div id="cloze-slots" class="cloze-slots" aria-hidden="true"></div>
      <p id="cloze-progress" class="cloze-progress" role="status"></p>
    </div>
  </div>`;
}

function updateAssistUI(words, spec, value, field, result) {
  const total = countRevealable(words);
  const toggleBtn = $("#toggle-slots-btn");
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", String(play.showSlots));
    toggleBtn.innerHTML = `<span aria-hidden="true">${play.showSlots ? "▣" : "▢"}</span><span>${play.showSlots ? "Ẩn ô từ" : "Hiện ô từ"}</span>`;
  }
  const hintBtn = $("#hint-letter-btn");
  const hintLabel = $("#hint-letter-label");
  if (hintBtn && hintLabel) {
    const done = play.hintCount >= total;
    hintBtn.disabled = done;
    if (play.showSlots) {
      hintLabel.textContent = done ? `Đã gợi ý hết (${total}/${total})` : `Gợi ý +1 chữ (${play.hintCount}/${total})`;
    } else {
      hintLabel.textContent = done ? "Đã hiện hết chữ"
        : play.hintCount > 0 ? `Gợi ý +1 chữ (đã mở ${play.hintCount})` : "Gợi ý +1 chữ";
    }
  }
  const readout = $("#hint-readout");
  if (readout) {
    if (play.hintCount > 0 && !result) {
      const revealed = revealedHintText(words, play.hintCount);
      const suffix = play.hintCount < total ? "…" : "";
      readout.hidden = false;
      readout.innerHTML = `<strong>Gợi ý chữ:</strong> <span class="hint-letters" lang="${esc(spec.target || "en")}">${esc(revealed + suffix)}</span>`;
    } else {
      readout.hidden = true;
      readout.textContent = "";
    }
  }
  const spelling = $("#cloze-spelling");
  if (spelling) spelling.hidden = !play.showSlots;
  if (!play.showSlots) {
    if (field) {
      delete field.dataset.spelling;
      field.removeAttribute("aria-invalid");
    }
    return;
  }

  const typed = Array.from(normalize(value));
  const expected = Array.from(words.map(word => word.join("")).join(" "));
  let index = 0;
  let matches = 0;
  let revealIdx = 0;
  $("#cloze-slots").innerHTML = words.map(word => {
    const slots = word.map(char => {
      const entry = typed[index++];
      if (char === " " || char === "'") return `<span class="cloze-separator">${esc(char)}</span>`;
      const isHinted = isRevealableChar(char) && revealIdx < play.hintCount;
      if (isRevealableChar(char)) revealIdx++;
      let state = "empty";
      let display = "·";
      if (entry !== undefined) {
        state = entry === char ? "correct" : "incorrect";
        display = entry === " " ? "␣" : entry;
        if (state === "correct") matches++;
      } else if (isHinted) {
        state = "hint";
        display = char;
      }
      return `<span class="cloze-slot" data-state="${state}">${esc(display)}</span>`;
    }).join("");
    index++; // The normalized words are joined with one space.
    return `<span class="cloze-word">${slots}</span>`;
  }).join("");

  const invalid = typed.some((char, position) => char !== expected[position]);
  const complete = typed.length > 0 && typed.length === expected.length && !invalid;
  if (field) {
    field.dataset.spelling = invalid ? "incorrect" : complete ? "correct" : "partial";
    field.setAttribute("aria-invalid", String(invalid));
  }
  const progress = $("#cloze-progress");
  progress.textContent = typed.length ? `${matches}/${total} ký tự đúng vị trí` : "";
  if (typed.length > expected.length) progress.textContent += ` · Thừa ${typed.length - expected.length} ký tự`;
  else if (invalid && matches === total) progress.textContent += " · Kiểm tra dấu cách hoặc dấu nháy";
}

function renderQuestion(focus = false) {
  const exercise = $("#exercise");
  if (!exercise) return;
  const card = activeCard();
  if (!card) {
    if (play.queue.length) {
      const review = ui.reviews.get(ui.deck);
      const finishedDue = play.filter === "due" && !isDeckDue(ui.deck);
      const otherDue = finishedDue ? nextDueDeck(ui.deck) : null;
      exercise.innerHTML = `<h2>Đã hoàn thành</h2>
        <p>${play.score}/${play.queue.length} thẻ đúng hoặc đã nhớ.</p>
        ${finishedDue && review ? `<p class="muted">Đã xong lịch ôn cả bộ! Lần ôn tiếp theo: ${dateMarkup(review.due)}.</p>` : ""}
        <div class="actions">
          ${otherDue ? `<button type="button" class="button primary" data-review="${esc(otherDue.key)}">Ôn bộ tiếp: ${esc(otherDue.name)}</button>` : ""}
          ${finishedDue ? wordButton("Luyện lại cả bộ", "practice-all", otherDue ? "secondary" : "primary") : wordButton("Luyện lại", "restart", "primary")}
        </div>`;
    } else if (play.filter === "due") {
      const review = ui.reviews.get(ui.deck);
      exercise.innerHTML = `<p>Bộ này chưa đến lịch ôn${review ? ` (lần ôn tiếp theo: ${dateMarkup(review.due)})` : ""}.</p>
        <div class="actions">${wordButton("Luyện cả bộ ngay", "practice-all", "primary")}</div>`;
    } else {
      exercise.innerHTML = "<p>Phạm vi này chưa có từ để luyện.</p>";
    }
    return;
  }
  const mode = actualMode();
  const result = play.result;
  const header = `<div class="section-head"><span class="tag">${modes[mode].label}</span>
     <b>${play.index+1} / ${play.queue.length}</b></div><p class="muted">${modes[mode].hint}</p>`;
  const tools = result?.pendingReview ? `<div class="actions">${wordButton("Tự chấm đúng", "review-yes","primary")}
        ${wordButton("Cần ôn lại", "review-no")}</div>`
     : result?.retry ? wordButton("Lưu lại kết quả", "retry","primary")
     : result && !play.submitting ? wordButton("Thẻ tiếp", "next", "primary") : "";
  if (mode === "flash") {
    const front = `<h2 class="prompt" lang="en">${esc(card.word)}</h2><p class="muted ipa-line"><span class="ipa">${esc(card.ipa)}</span> · ${esc(card.pos)}</p>`;
    exercise.innerHTML = header + (play.flipped ? detailMarkup(card,false) : front) + feedbackMarkup(result) +
      (result ? tools : play.flipped ? `<div class="actions" style="margin-top:14px">${wordButton("Đã nhớ","remember","primary")}
       ${wordButton("Cần ôn lại","forget")}</div>` : `<div class="actions">${wordButton("Lật thẻ","flip","primary")}${wordButton("Phát âm","speak")}</div>`);
    return;
  }
  const spec = exerciseSpec(card);
  const assistWords = supportsWordAssist(mode, spec) ? assistWordsFor(spec) : null;
  const prompt = spec.blast
    ? `<div class="blast-field"><div id="falling-card" class="blast-word">${esc(spec.prompt)}</div></div>
      <progress class="blast-meter" id="blast-meter" aria-label="Thời gian còn lại" value="12" max="12"></progress>`
    : `<h2 class="prompt" lang="${spec.lang || "vi"}">${esc(spec.prompt)}</h2>`;
  const describedBy = [mode === "cloze" ? "cloze-meaning" : "", assistWords && play.showSlots ? "cloze-count" : ""].filter(Boolean).join(" ");
  const formInput = `<form id="answer-form"><input id="answer" type="text" required
      aria-label="${spec.sentence ? "Câu tiếng Anh" : "Câu trả lời"}" lang="${spec.target}" autocomplete="off"
      ${describedBy ? `aria-describedby="${describedBy}"` : ""}
      autocapitalize="off" spellcheck="false" placeholder="${spec.sentence ? "Nhập câu tiếng Anh…" : "Nhập đáp án…"}">
      ${spec.sentence ? wordButton("Dùng mic","mic") : ""}<button class="button primary" type="submit">Kiểm tra</button></form>
      ${spec.sentence ? '<p id="mic-status" role="status" class="muted"></p>' : ""}`;
  const choices = spec.choices?.length ? `<div class="choices">${spec.choices.map((choice,index)=>
    `<button type="button" class="button choice" data-choice="${index}"><span>${index+1}</span>${esc(choice.text)}</button>`).join("")}</div>` : "";
  const controls = result ? "" : spec.blast ? `<div id="blast-actions">${wordButton("Bắt đầu 12 giây","blast-start","primary")}</div>`
    : (spec.audio ? `<div class="actions" style="margin-bottom:10px">${wordButton("Nghe từ","speak")}</div>` : "") + (choices || formInput);
  exercise.innerHTML = header + prompt + (spec.note ? `<p class="muted">${esc(spec.note)}</p>` : "") +
    (mode === "cloze" ? clozeMeaningMarkup(card, spec) : "") +
    (assistWords ? wordAssistMarkup(spec, assistWords, result) : "") +
    controls + feedbackMarkup(result) + tools;
  if (assistWords) {
    const field = $("#answer", exercise);
    const update = () => updateAssistUI(assistWords, spec, result?.input ?? field?.value ?? "", field, result);
    field?.addEventListener("input", update);
    update();
  }
  if (spec.blast && !result) play.blastForm = formInput;
  if (spec.blast && result) $("#blast-meter").value = 0;
  if (focus) {
    const next = result ? $('[data-action="next"],[data-action="review-yes"],[data-action="retry"]',exercise)
      : $("#answer",exercise) || $('[data-action="flip"], [data-action="blast-start"], [data-choice]', exercise);
    next?.focus({preventScroll:true});
  }
}

async function record(result) {
  if (play.submitting || !activeCard()) return;
  stopBlast();
  stopMic();
  play.result = {...result, retry:false};
  play.submitting = true;
  const token = play.token;
  const focusTarget = document.activeElement;
  const insideExercise = $("#exercise")?.contains(focusTarget);
  renderQuestion();
  try {
    const saved = await api("attempt",{cardId:activeCard().id,mode:play.mode,correct:result.correct});
    ui.state.attempts.push(saved.attempt);
    updateStudyDate();
    refreshReviews();
    if (token === play.token && result.correct) play.score++;
  } catch (err) {
    if (token === play.token) play.result.retry = true;
    notify("Chưa lưu được kết quả. " + err.message);
  } finally {
    if (token === play.token && ui.view === "practice") {
      play.submitting = false;
      renderQuestion(insideExercise);
    }
  }
}

function check(input) {
  if (play.result || play.submitting) return;
  const card = activeCard();
  const spec = exerciseSpec(card);
  const reference = spec.answers.slice(0,3).join(" / ");
  if (spec.sentence) {
    stopMic();
    const containsWord = wordPattern(usageForms(card)).test(normalize(input));
    play.result = {title:containsWord ? "Đã tìm thấy từ mục tiêu" : "Chưa tìm thấy từ mục tiêu",
      input, reference, pendingReview:true, canAccept:containsWord,
      note:containsWord ? "So sánh cách dùng từ và ngữ pháp với câu mẫu rồi tự chấm."
        : "Kiểm tra chính tả và dạng chia của từ trong câu."};
    renderQuestion(true);
    if (!containsWord) {
      const yes = $('[data-action="review-yes"]');
      if (yes) yes.disabled = true;
      $('[data-action="review-no"]')?.focus();
    }
    return;
  }
  const correct = accepted(input,spec.answers,spec.target === "vi");
  if (spec.freeTranslation && !correct) {
    play.result = {title:"Câu dịch khác bản mẫu", input, reference,pendingReview:true,canAccept:true,
      note:"Nếu câu của bạn đúng nghĩa và đúng ngữ pháp, chọn Tự chấm đúng."};
    return renderQuestion(true);
  }
  return record({correct, title:correct ? "Đúng rồi!" : "Chưa đúng", input, reference});
}

function startBlast() {
  if (play.running || play.result) return;
  const actions = $("#blast-actions");
  if (!actions) return;
  actions.innerHTML = play.blastForm;
  $("#answer")?.focus();
  play.running = true;
  const start = performance.now();
  const field = $(".blast-field");
  const card = $("#falling-card");
  const meter = $("#blast-meter");
  const distance = Math.max(0,field.clientHeight-card.offsetHeight-12);
  const frame = now => {
    const elapsed = Math.min(12, (now-start)/1000);
    card.style.setProperty("--fall", (distance*elapsed/12) + "px");
    meter.value = 12-elapsed;
    if (elapsed === 12) {
      return record({correct:false,title:"Hết 12 giây",input:$("#answer")?.value,
        reference:activeCard().word});
    }
    play.blast = requestAnimationFrame(frame);
  };
  play.blast = requestAnimationFrame(frame);
}

function startMic() {
  const status = $("#mic-status");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!status) return;
  if (!Recognition) {
    status.textContent = "Trình duyệt chưa hỗ trợ nhận dạng giọng nói. Bạn có thể gõ câu.";
    return;
  }
  if (play.mic) return;
  const recog = new Recognition();
  play.mic = recog;
  recog.lang = "en-GB";
  recog.interimResults = false;
  recog.onresult = event => {
    if (play.mic === recog && $("#answer")) $("#answer").value = event.results[0][0].transcript;
    status.textContent = "Kiểm tra lại câu nhận được rồi bấm Kiểm tra.";
  };
  recog.onerror = () => { status.textContent = "Không nhận được giọng nói. Kiểm tra quyền mic hoặc gõ câu."; };
  recog.onend = () => { if (play.mic === recog) play.mic = null; };
  try {
    recog.start();
    status.textContent = "Đang nghe…";
  } catch {
    play.mic = null;
    status.textContent = "Không mở được micro. Bạn vẫn có thể gõ câu.";
  }
}

function practiceClick(button) {
  if (button.dataset.mode) {
    play.mode = button.dataset.mode;
    startPractice();
    return renderPractice();
  }
  if (!activeCard() && !["restart", "practice-all"].includes(button.dataset.action)) return;
  if (button.dataset.choice !== undefined && !play.result && !play.submitting) {
    const spec = exerciseSpec(activeCard());
    const choice = spec.choices[Number(button.dataset.choice)];
    if (choice) return record({correct:choice.correct, title:choice.correct ? "Đúng rồi!" : "Chưa đúng",
      input:choice.text, reference:spec.answers[0]});
  }
  switch (button.dataset.action) {
    case "toggle-slots": {
      play.showSlots = !play.showSlots;
      try { localStorage.setItem(SLOTS_KEY, play.showSlots ? "on" : "off"); } catch {}
      const mode = actualMode();
      const spec = exerciseSpec(activeCard());
      const words = supportsWordAssist(mode, spec) ? assistWordsFor(spec) : null;
      if (words) {
        const field = $("#answer");
        updateAssistUI(words, spec, play.result?.input ?? field?.value ?? "", field, play.result);
      }
      return;
    }
    case "hint-letter": {
      if (play.result) return;
      const mode = actualMode();
      const spec = exerciseSpec(activeCard());
      const words = supportsWordAssist(mode, spec) ? assistWordsFor(spec) : null;
      if (!words) return;
      const field = $("#answer");
      const total = countRevealable(words);
      const matched = matchedPrefixLetters(words, field?.value ?? "");
      play.hintCount = Math.min(total, Math.max(play.hintCount, matched) + 1);
      updateAssistUI(words, spec, field?.value ?? "", field, play.result);
      return;
    }
    case "practice-all":
      play.filter = "all";
      startPractice();
      return renderPractice();
    case "flip":
      play.flipped = true; return renderQuestion();
    case "remember":
    case "forget": {
      const correct = button.dataset.action === "remember";
      return record({correct,title:correct ? "Đã nhớ" : "Đã thêm vào lượt cần ôn"});
    }
    case "next":
      play.index++; resetQuestion(); return renderQuestion(true);
    case "restart":
      startPractice(); return renderPractice();
    case "review-yes":
    case "review-no": {
      const correct = button.dataset.action === "review-yes";
      if (correct && !play.result.canAccept) return;
      return record({...play.result, pendingReview:false, correct,title:correct ? "Tự chấm đúng" : "Cần ôn lại"});
    }
    case "retry":
      return record(play.result);
    case "blast-start":
      return startBlast();
    case "mic":
      return startMic();
  }
}

document.addEventListener("change",event => {
  if (ui.view !== "practice") return;
  if (event.target.id === "practice-filter") {
    play.filter = event.target.value;
    startPractice();
    return renderPractice();
  }
  if (event.target.id === "direction" || event.target.id === "level") {
    if (event.target.id === "direction") play.direction = event.target.value;
    else play.level = event.target.value;
    if (!play.result && actualMode() === "translate") { play.hintCount = 0; renderQuestion(); }
  }
});

document.addEventListener("submit",event => {
  if (event.target.id !== "answer-form") return;
  event.preventDefault();
  const input = $("#answer").value.trim();
  if (input) check(input);
});

document.addEventListener("keydown",event => {
  if (ui.view !== "practice" || $("dialog[open]") || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest("input,select,textarea,summary,[contenteditable]")) return;
  if (/^[1-4]$/.test(event.key) && actualMode() === "quiz") {
    const choice = $(`[data-choice="${Number(event.key)-1}"]`);
    if (choice) { event.preventDefault(); choice.click(); }
  }
  if (event.code === "Space" && actualMode() === "flash" && !event.target.closest("button")) {
    const flip = $('[data-action="flip"]');
    if (flip) { event.preventDefault(); flip.click(); }
  }
});
