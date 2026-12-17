"use strict";

let grammarSituation = grammarSituations[0];
const grammarQuiz = {queue:grammarQuestions, index:0, answers:[]};

function grammarSituationMarkup() {
  return `<div class="grammar-question"><h3>${esc(grammarSituation.question)}</h3>
    <dl class="grammar-examples">${grammarSituation.examples.map(([intent, form, sentence, translation]) =>
      `<div><dt>${esc(intent)}<small>${esc(form)}</small></dt>
        <dd><p lang="en">${esc(sentence)}</p><p class="muted">${esc(translation)}</p>
        ${audioButton(sentence, "Nghe câu mẫu")}</dd></div>`).join("")}</dl>
    <p class="grammar-tip">${esc(grammarSituation.tip)}</p></div>`;
}

function grammarFormsMarkup() {
  return grammarForms.map(group => `<div class="grammar-time-group">
    <h3>${group.time}</h3>
    ${group.rows.map(([name, structure, use, sentence, translation]) => `<details class="grammar-form">
      <summary><span>${esc(name)}</span><code>${esc(structure)}</code></summary>
      <div><p>${esc(use)}</p><p lang="en" class="grammar-english">${esc(sentence)}</p>
      <p class="muted">${esc(translation)}</p>${audioButton(sentence, "Nghe câu mẫu")}</div></details>`).join("")}
    </div>`).join("");
}

function grammarQuizMarkup() {
  const {queue, index, answers} = grammarQuiz;
  const question = queue[index];
  if (!question) {
    const missed = answers.filter((answer, i) => answer !== queue[i].correct);
    const focusTopics = queue.filter((item, i) => answers[i] !== item.correct).map(item => item.name);
    return `<h3 class="grammar-result" tabindex="-1">Đúng ${queue.length - missed.length}/${queue.length} câu</h3>
      <p>${missed.length ? "Nên xem lại " + esc(focusTopics.join(", ")) + "."
        : "Thử áp dụng vào một tin nhắn hoặc một câu báo cáo tiến độ của bạn."}</p>
      <div class="actions">
        ${missed.length ? '<button type="button" class="button primary" data-grammar-action="retry">Ôn câu sai</button>' : ""}
        <button type="button" class="button secondary" data-grammar-action="restart">Luyện lại 12 câu</button>
      </div>`;
  }
  const chosen = answers[index];
  const answered = chosen !== undefined;
  return `<p class="grammar-progress">Câu ${index + 1}/${queue.length}</p>
    <h3 id="grammar-question" tabindex="-1">${esc(question.scene)}</h3>
    <p lang="en" class="grammar-english grammar-blank">${esc(question.sentence)}</p>
    <div class="grammar-choices" role="group" aria-label="Chọn dạng động từ">
      ${question.choices.map((choice, i) => `<button type="button" lang="en" class="button secondary grammar-choice"
        data-grammar-answer="${i}" aria-disabled="${answered}"
        ${answered && i === question.correct ? 'data-result="correct"' : answered && i === chosen ? 'data-result="wrong"' : ""}>${esc(choice)}</button>`).join("")}
    </div>
    ${answered ? `<div class="grammar-feedback" role="status">
      <strong>${chosen === question.correct ? "Đúng" : "Đáp án phù hợp"} · ${esc(question.name)}</strong>
      <p lang="en">${esc(question.sentence.replace(" ___", question.choices[question.correct].startsWith("’") ? question.choices[question.correct] : " " + question.choices[question.correct]))}</p>
      <p>${esc(question.why)}</p>
    </div><button type="button" class="button primary" data-grammar-action="next">${index === queue.length - 1 ? "Xem kết quả" : "Câu tiếp"}</button>` : ""}`;
}

function renderGrammar() {
  content.innerHTML = `<div class="grammar">
    <header class="grammar-header"><h1 tabindex="-1">Chọn thì tiếng Anh</h1>
      <p>Xác định mốc thời gian trước. Sau đó chọn điều bạn muốn nhấn mạnh: thói quen, việc đang diễn ra, kết quả hay thời lượng.</p>
      <nav aria-label="Các phần trong bài ngữ pháp">
        <a class="button secondary" href="#grammar-situations">Chọn theo tình huống</a>
        <a class="button secondary" href="#grammar-forms">12 dạng thường học</a>
        <a class="button primary" href="#grammar-practice">Luyện 12 câu</a>
      </nav>
    </header>
    <section class="grammar-panel" id="grammar-situations">
      <h2>Chọn theo tình huống</h2>
      <div class="grammar-situations" role="group" aria-label="Chủ đề ví dụ">
        ${grammarSituations.map(item => `<button type="button" class="button secondary" data-grammar-situation="${item.id}"
          aria-pressed="${item === grammarSituation}" aria-controls="grammar-situation-detail">${item.label}</button>`).join("")}
      </div>
      <div id="grammar-situation-detail" aria-live="polite">${grammarSituationMarkup()}</div>
    </section>
    <section class="grammar-panel" id="grammar-forms">
      <h2>12 dạng thường học</h2>
      <p>Mở từng dòng để xem lúc nên dùng và nghe ví dụ. V là dạng gốc, V2 là dạng quá khứ, V3 là quá khứ phân từ. Ví dụ <span lang="en">write → wrote → written</span>.</p>
      <div class="grammar-time-grid">${grammarFormsMarkup()}</div>
      <details class="grammar-form grammar-notes">
        <summary>Ba điểm dễ nhầm</summary><div><ul>
          <li>Với động từ chỉ trạng thái như <span lang="en">know</span> hoặc <span lang="en">believe</span>, thường dùng dạng đơn. Ví dụ <span lang="en">I’ve known her for three years.</span></li>
          <li>Trong câu hỏi và phủ định của hiện tại đơn, dùng <span lang="en">do/does + V</span> với động từ thường. Quá khứ đơn dùng <span lang="en">did + V</span>. Với <span lang="en">be</span>, đảo <span lang="en">am/is/are</span> hoặc <span lang="en">was/were</span> để hỏi, thêm <span lang="en">not</span> để phủ định.</li>
          <li>Nhóm “tương lai” ở trên minh họa các dạng với <span lang="en">will</span>. Tiếng Anh còn diễn đạt tương lai bằng <span lang="en">going to</span>, hiện tại tiếp diễn và hiện tại đơn tùy ngữ cảnh.</li>
        </ul></div>
      </details>
    </section>
    <section class="grammar-panel" id="grammar-practice">
      <h2>Luyện chọn thì</h2>
      <p>Đọc tình huống, chọn cách chia hợp lý nhất rồi xem giải thích.</p>
      <div id="grammar-quiz">${grammarQuizMarkup()}</div>
    </section>
    <section class="grammar-panel">
      <h2>Thực hành 5 phút</h2>
      <ol>
        <li>Nói một câu về thói quen học tiếng Anh, một câu về việc bạn đã làm hôm qua.</li>
        <li>Báo tiến độ dự án bằng hai câu. Một câu cho biết số ảnh đã xử lý, một câu cho biết bạn đã làm việc bao lâu.</li>
        <li>Ngày mai, làm lại những câu sai và giải thích bằng một câu vì sao bạn chọn thì đó.</li>
      </ol>
    </section>
    <p class="grammar-sources">Tham khảo
      <a href="https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/perfect-aspect" target="_blank" rel="noopener noreferrer">British Council về thể hoàn thành</a>,
      <a href="https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-forms-will-be-going-present-continuous" target="_blank" rel="noopener noreferrer">cách nói về tương lai</a> và
      <a href="https://dictionary.cambridge.org/grammar/british-grammar/present-simple-or-present-" target="_blank" rel="noopener noreferrer">Cambridge về quá khứ đơn và hiện tại hoàn thành</a>.
    </p>
  </div>`;
}

content.addEventListener("click", event => {
  const situation = event.target.closest("[data-grammar-situation]");
  if (situation) {
    grammarSituation = grammarSituations.find(item => item.id === situation.dataset.grammarSituation);
    for (const button of content.querySelectorAll("[data-grammar-situation]")) {
      button.setAttribute("aria-pressed", String(button === situation));
    }
    $("#grammar-situation-detail").innerHTML = grammarSituationMarkup();
    return;
  }
  const answer = event.target.closest("[data-grammar-answer]");
  const action = event.target.closest("[data-grammar-action]")?.dataset.grammarAction;
  if (!answer && !action) return;
  if (answer) {
    if (grammarQuiz.answers[grammarQuiz.index] !== undefined) return;
    grammarQuiz.answers[grammarQuiz.index] = Number(answer.dataset.grammarAnswer);
  } else if (action === "next") {
    grammarQuiz.index++;
  } else {
    grammarQuiz.queue = action === "retry"
      ? grammarQuiz.queue.filter((item, i) => grammarQuiz.answers[i] !== item.correct)
      : grammarQuestions;
    grammarQuiz.index = 0;
    grammarQuiz.answers = [];
  }
  $("#grammar-quiz").innerHTML = grammarQuizMarkup();
  const target = answer ? $('[data-grammar-action="next"]') : $("#grammar-question") || $(".grammar-result");
  target?.focus();
});

