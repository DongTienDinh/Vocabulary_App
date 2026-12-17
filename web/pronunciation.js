"use strict";

const pronunciationDialog = $("#pronunciation-dialog");
const pronunciationVoiceless = new Set(["p", "t", "k", "f", "θ", "s", "ʃ", "tʃ"]);
const pronunciationSibilants = new Set(["s", "z", "ʃ", "ʒ", "tʃ", "dʒ"]);
const pronunciationRules = {
  past: [
    {sound:"t", condition:"Sau /p/, /k/, /f/, /θ/, /s/, /ʃ/, /tʃ/.", samples:["bake", "attach"]},
    {sound:"d", condition:"Sau nguyên âm hoặc phụ âm hữu thanh, trừ /d/.", samples:["play", "amaze"]},
    {sound:"ɪd", condition:"Sau /t/ hoặc /d/.", samples:["want", "award"], syllable:true}
  ],
  s: [
    {sound:"s", condition:"Sau /p/, /t/, /k/, /f/, /θ/.", samples:["bank", "breath"]},
    {sound:"z", condition:"Sau nguyên âm hoặc phụ âm hữu thanh ngoài nhóm âm xì.", samples:["play", "bell"]},
    {sound:"ɪz", condition:"Sau /s/, /z/, /ʃ/, /ʒ/, /tʃ/ hoặc /dʒ/.", samples:["branch", "watch"], syllable:true}
  ]
};

function pronunciationKey(word) {
  return word.trim().toLowerCase().replace(/\s+/g, " ").replace(/’/g, "'");
}

function parseRelated(value) {
  const entries = (value || "").match(/(?:\([^)]*\)|\[[^\]]*\]|[^,;|()[\]])+/g) || [];
  const seen = new Set();
  return entries.flatMap(entry => {
    const annotation = entry.match(/\s*\[([^|\]]+)\|([^\]]+)\]\s*$/);
    const annotatedText = annotation ? entry.slice(0, annotation.index) : entry;
    const note = annotatedText.match(/\s*\(([^()]*)\)\s*$/);
    const expression = (note ? annotatedText.slice(0, note.index) : annotatedText).trim();
    const quotedExample = expression.includes("+") && note?.[1].match(/^e\.g\.\s+(.+)/i);
    return expression.split(/\s+(?:\/|→)\s+/).flatMap(label => {
      if (!/\p{L}/u.test(label)) return [];
      const word = quotedExample ? quotedExample[1] : label;
      const key = pronunciationKey(word);
      if (seen.has(key)) return [];
      seen.add(key);
      return [{word, label:quotedExample ? word : label, note:quotedExample ? expression : note?.[1],
        ipa:annotation?.[1].trim(), vi:annotation?.[2].trim()}];
    });
  });
}

function relatedButton(entry, origin) {
  const {word, label = word, note, ipa, vi} = entry;
  return '<button type="button" class="pronunciation-chip" data-pronounce="' + esc(word) +
    '" data-pron-source="' + origin + '" data-pron-note="' + esc(note) +
    '" data-pron-ipa="' + esc(ipa) + '" data-pron-vi="' + esc(vi) + '" aria-haspopup="dialog" title="Xem IPA, nghĩa và nghe phát âm">' +
    '<span lang="en">' + esc(label) + '</span>' + (note ? '<small>' + esc(note) + '</small>' : '') + '</button>';
}

function relatedMarkup(card, field) {
  const entries = parseRelated(card[field]);
  return entries.length ? '<div class="pronunciation-chips">' +
    entries.map(entry => relatedButton(entry, field)).join("") + '</div>' : "—";
}

function entryFor(word, card) {
  const key = pronunciationKey(word);
  if (card && key === pronunciationKey(card.word)) return card;
  if (key === "approximate") return {
    ipa:"/əˈprɒksɪmət/ (adj.) · /əˈprɒksɪmeɪt/ (v.)",
    vi:"xấp xỉ, gần đúng (tính từ) · ước tính, gần bằng (động từ)"
  };
  return pronunciationLexicon.get(key) || ui.state.cards.find(item => key === pronunciationKey(item.word));
}

function labelForInflection(kind) {
  return {past:"Quá khứ", s:"-s/-es", ing:"-ing", participle:"Phân từ"}[kind];
}

function declaredInflection(note) {
  if (/past participle|phân từ/i.test(note)) return "participle";
  if (/\bpast\b|quá khứ/i.test(note)) return "past";
  if (/plural|third person|số nhiều|ngôi thứ ba/i.test(note)) return "s";
  if (/^-ing$/i.test(note)) return "ing";
  return "";
}

function availableInflections(word, card) {
  const key = pronunciationKey(word);
  const forms = Object.entries(pronunciationForms.get(key) || {})
    .filter(([, form]) => form)
    .map(([kind, form]) => ({kind, word:form, note:labelForInflection(kind)}));
  if (card && key === pronunciationKey(card.word)) {
    for (const entry of parseRelated(card.forms)) {
      const kind = declaredInflection(entry.note);
      const grammaticalMatch = kind === "s" || /(?:^|[\/\s])v\./i.test(card.pos);
      if (kind && grammaticalMatch && pronunciationKey(entry.word) !== key && !forms.some(form => form.word === entry.word)) {
        forms.push({...entry, kind, note:labelForInflection(kind)});
      }
    }
  }
  return forms;
}

function inflectionMarkup(card) {
  const forms = availableInflections(card.word, card);
  return forms.length ? '<dt>Đuôi từ</dt><dd><div class="pronunciation-chips">' +
    forms.map(entry => relatedButton(entry, "ending")).join("") + '</div></dd>' : "";
}

function spellingFollowsRule(base, word, kind) {
  if (!/^[a-z]+$/.test(base) || kind === "participle") return false;
  const consonantY = /[^aeiou]y$/.test(base);
  if (kind === "s") {
    return word === base + "s" || word === base + "es" || (consonantY && word === base.slice(0, -1) + "ies");
  }
  const ending = kind === "past" ? "ed" : "ing";
  return word === base + ending || word === base + base.at(-1) + ending ||
    (base.endsWith("e") && word === base.slice(0, -1) + ending) ||
    (kind === "past" && consonantY && word === base.slice(0, -1) + "ied") ||
    (kind === "ing" && base.endsWith("ie") && word === base.slice(0, -2) + "ying");
}

function inflectionRule(kind, sound) {
  if (kind === "past") {
    return pronunciationRules.past[sound === "t" || sound === "d" ? 2 : pronunciationVoiceless.has(sound) ? 0 : 1];
  }
  if (kind === "s") {
    return pronunciationRules.s[pronunciationSibilants.has(sound) ? 2 : pronunciationVoiceless.has(sound) ? 0 : 1];
  }
  return {sound:"ɪŋ", syllable:true};
}

function compareInflection(base, word, kind, card) {
  const baseIpa = entryFor(base, card)?.ipa;
  if (!baseIpa) return null;
  const body = baseIpa.match(/^\/([^/]+)\/$/u)?.[1].replace(/[.\s͡]/gu, "");
  const exception = exceptionalPronunciations.get(base + ":" + word);
  const regular = spellingFollowsRule(base, word, kind);
  const last = body?.match(/(?:tʃ|dʒ|eɪ|aɪ|ɔɪ|əʊ|aʊ|ɪə|eə|ʊə|[a-zɑɔɜiu]ː|[^ː])$/u)?.[0];
  const rule = regular && last ? inflectionRule(kind, last) : null;
  const linkingR = kind === "ing" && /r(e)?$/.test(base) && /[əː]$/u.test(body || "") ? "r" : "";
  const stress = rule?.syllable && !/[ˈˌ]/u.test(body) ? "ˈ" : "";
  const ipa = exception?.ipa || (rule ? "/" + stress + body + linkingR + rule.sound + "/" : entryFor(word, card)?.ipa);
  let note = exception?.note;
  if (!note && rule) {
    note = "Âm cuối từ gốc /" + last + "/. Thêm /" + rule.sound + "/ " +
      (rule.syllable ? "và thêm một âm tiết." : "vào cùng âm tiết cuối.");
    if (linkingR) note += " Âm /r/ cũng được phát ra trước nguyên âm của -ing.";
  }
  if (!note && !regular) note = "Dạng bất quy tắc. Hãy nghe cả hai dạng để so sánh.";
  return {base, word, kind, baseIpa, ipa, rule, note, vi:exception?.vi};
}

function comparisonFor(word, card, note = "") {
  const key = pronunciationKey(word);
  const pluralBase = note.match(/^plural of ([a-z]+)$/i)?.[1];
  if (pluralBase) return compareInflection(pronunciationKey(pluralBase), key, "s", card);
  if (card) {
    const own = availableInflections(card.word, card).find(form => key === pronunciationKey(form.word));
    if (own) return compareInflection(pronunciationKey(card.word), key, own.kind, card);
    for (const entry of parseRelated(card.forms)) {
      const base = pronunciationKey(entry.word);
      const forms = pronunciationForms.get(base);
      const match = forms && Object.entries(forms).find(([, form]) => form === key);
      if (match) return compareInflection(base, key, match[0], card);
    }
  }
  for (const [base, forms] of pronunciationForms) {
    const match = Object.entries(forms).find(([, form]) => form === key);
    if (match) return compareInflection(base, key, match[0], card);
  }
  if (key === "bitten") return compareInflection("bite", key, "participle", card);
  if (key === "benefitted" || key === "benefitting") {
    return compareInflection("benefit", key, key === "benefitted" ? "past" : "ing", card);
  }
  return null;
}

function audioButton(word, label, options = {}) {
  const {ipa, slow = false, compact = false} = options;
  const accessibleLabel = compact ? "Nghe " + label : label;
  const speaker = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>';
  return '<button type="button" class="button secondary pronunciation-audio' + (compact ? " audio-pair" : "") +
    '" data-audio="' + esc(word) + '"' + (slow ? ' data-audio-slow="true"' : "") + ' aria-label="' + esc(accessibleLabel) + '">' +
    speaker + '<span>' + esc(label) + (ipa ? '<small class="ipa">' + esc(ipa) + '</small>' : "") + '</span></button>';
}

function pronunciationError(message) {
  const status = pronunciationDialog.open ? $("#pronunciation-status") : $("#pronunciation-guide-status");
  if (!status) return notify(message);
  status.hidden = !message;
  status.textContent = message;
}

function playPronunciation(button) {
  pronunciationError("");
  speak(button.dataset.audio, button.dataset.audioSlow ? .65 : .88, pronunciationError);
}

function pairMarkup(base, word, baseIpa, wordIpa) {
  return '<div class="pronunciation-pair">' +
    audioButton(base, base, {ipa:baseIpa, compact:true}) + '<span aria-hidden="true">→</span>' +
    audioButton(word, word, {ipa:wordIpa, compact:true}) + '</div>';
}

function openPronunciation(button, card) {
  const {pronounce:word, pronNote:note, pronIpa, pronVi, pronSource:source} = button.dataset;
  const key = pronunciationKey(word);
  const entry = entryFor(word, card);
  const comparison = comparisonFor(word, card, note);
  const ipa = pronIpa || comparison?.ipa || entry?.ipa;
  const vi = pronVi || comparison?.vi || (comparison?.base === "analyse" && key === "analyses"
    ? "phân tích (he/she/it)" : entry?.vi);
  const baseMeaning = comparison && entryFor(comparison.base, card)?.vi;
  const alternateAudio = {
    aged:["aged 65", "an aged oak tree", "Cao tuổi hoặc lâu năm", "/ˈeɪdʒɪd/"],
    approximate:["an approximate figure", "to approximate this value", "Động từ ước tính", "/əˈprɒksɪmeɪt/"]
  }[key];
  const spoken = alternateAudio?.[0] || word;
  const forms = availableInflections(word, card);
  const comparisonMarkup = comparison ? '<section class="pronunciation-comparison"><h3>So với từ gốc</h3>' +
    pairMarkup(comparison.base, spoken, comparison.baseIpa, ipa) +
    (comparison.note ? '<p>' + esc(comparison.note) + '</p>' : "") + '</section>' : "";
  $("#pronunciation-title").textContent = word;
  $("#pronunciation-detail").innerHTML =
    (note ? '<p class="pronunciation-note">' + esc(note) + '</p>' : "") +
    '<p class="pronunciation-ipa ipa">' + esc(ipa || "Chưa có IPA trong bộ từ") + '</p>' +
    '<p class="pronunciation-meaning">' + esc(vi || (baseMeaning ? "Nghĩa gốc: " + baseMeaning
      : source === "syn" && card ? "Gần nghĩa với " + card.word + " · " + card.vi : "Chưa có nghĩa trong bộ từ")) + '</p>' +
    '<div class="actions pronunciation-actions">' + audioButton(spoken, "Nghe lại") +
    audioButton(spoken, "Nghe chậm", {slow:true}) + '</div>' +
    comparisonMarkup +
    (alternateAudio ? '<div class="pronunciation-comparison"><h3>' + esc(alternateAudio[2]) + '</h3>' +
      audioButton(alternateAudio[1], alternateAudio[1], {compact:true, ipa:alternateAudio[3]}) + '</div>' : "") +
    (forms.length ? '<section class="pronunciation-comparison"><h3>Dạng có đuôi</h3><div class="pronunciation-chips">' +
      forms.map(form => relatedButton(form, "ending")).join("") + '</div></section>' : "");
  if (!pronunciationDialog.open) pronunciationDialog.showModal();
  else $(".dialog-head button", pronunciationDialog).focus();
  pronunciationError("");
  speak(spoken, .88, pronunciationError);
}

function rulesMarkup(kind, title, intro) {
  return '<section class="pronunciation-guide-section"><header><h2>' + title + '</h2><p>' + intro + '</p></header>' +
    '<dl class="sound-rules">' + pronunciationRules[kind].map(rule => {
      const examples = rule.samples.map(base => {
        const word = pronunciationForms.get(base)[kind];
        const comparison = compareInflection(base, word, kind);
        return pairMarkup(base, word, comparison.baseIpa, comparison.ipa);
      }).join("");
      return '<div><dt class="ipa">/' + rule.sound + '/</dt><dd><p>' + rule.condition +
        ' <strong>' + (rule.syllable ? "Thêm một âm tiết." : "Giữ nguyên số âm tiết.") +
        '</strong></p><div class="sound-examples">' + examples + '</div></dd></div>';
    }).join("") + '</dl></section>';
}

function renderPronunciationGuide() {
  content.innerHTML = '<div class="pronunciation-guide"><h1 tabindex="-1">Phát âm đuôi từ</h1>' +
    '<p class="pronunciation-intro">Nghe âm cuối của từ gốc, rồi nghe cả từ sau khi thêm đuôi. Hãy thử đặt tay lên cổ khi đọc /s/ và /z/ để cảm nhận độ rung của /z/.</p>' +
    '<p id="pronunciation-guide-status" class="error" role="status" hidden></p>' +
    rulesMarkup("past", "Đuôi -ed", "Dùng cho quá khứ và quá khứ phân từ của động từ có quy tắc.") +
    rulesMarkup("s", "Đuôi -s và -es", "Dùng cho số nhiều, động từ với he/she/it và sở hữu ’s. Âm /ɪz/ đi sau nhóm âm xì.") +
    '<section class="pronunciation-guide-section"><header><h2>Chính tả và dạng đặc biệt</h2>' +
    '<p>Để ý những trường hợp đổi chữ hoặc đổi cả âm của từ gốc.</p></header>' +
    '<dl class="pronunciation-extra">' +
    '<div><dt>Đổi -y thành -i</dt><dd><p>Với study, -ied đọc với /d/ và -ies đọc với /z/. Trước -ing, giữ nguyên chữ y.</p>' +
    ["past","s","ing"].map(kind => {
      const word = pronunciationForms.get("study")[kind];
      const example = compareInflection("study", word, kind);
      return pairMarkup("study", word, example.baseIpa, example.ipa);
    }).join("") + '</dd></div>' +
    '<div><dt>Gấp đôi phụ âm, bỏ -e câm</dt><dd><p>Stop gấp đôi p khi thêm -ed hoặc -ing. Bake bỏ e câm trước -ing. Đuôi -ing đọc /ɪŋ/.</p>' +
    [["stop","stopped","past"],["bake","baking","ing"]].map(([base,word,kind]) => {
      const example = compareInflection(base, word, kind);
      return pairMarkup(base, word, example.baseIpa, example.ipa);
    }).join("") + '</dd></div>' +
    '<div><dt>Dạng bất quy tắc</dt><dd><p>Bend đổi dạng ở quá khứ. Child có số nhiều riêng. Leaf đổi /f/ thành /v/ rồi thêm /z/.</p>' +
    [["bend","bent","past"],["child","children","s"],["leaf","leaves","s"]].map(([base,word,kind]) => {
      const example = compareInflection(base, word, kind);
      return pairMarkup(base, word, example.baseIpa, example.ipa);
    }).join("") + '</dd></div>' +
    '<div><dt>Một cách viết, hai cách đọc</dt><dd><p>Aged đọc /eɪdʒd/ khi nói về tuổi, và /ˈeɪdʒɪd/ khi mang nghĩa cao tuổi hoặc lâu năm.</p>' +
    pairMarkup("aged 65", "an aged oak tree", "/eɪdʒd/", "/ˈeɪdʒɪd/") + '</dd></div></dl></section>' +
    '<p class="pronunciation-sources">Tham khảo <a href="https://africa.teachingenglish.org.uk/classroom/pronunciation/which-corner" target="_blank" rel="noopener noreferrer">British Council</a>, ' +
    '<a href="https://ielts.idp.com/vietnam/about/news-and-articles/article-how-to-pronounce-s-es/en-gb" target="_blank" rel="noopener noreferrer">IDP IELTS</a> và ' +
    'Cambridge Dictionary (<a href="https://dictionary.cambridge.org/grammar/british-grammar/ending" target="_blank" rel="noopener noreferrer">cách viết</a>, ' +
    '<a href="https://dictionary.cambridge.org/pronunciation/english/aged" target="_blank" rel="noopener noreferrer">phát âm aged</a>).</p></div>';
}

