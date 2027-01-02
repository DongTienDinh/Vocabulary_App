"use strict";

// Original sentences for IELTS Writing and everyday communication. Targets use the saved spelling.
const translationBank = [
  ["Writing", "Although + S + V, S + V", "Mặc dù tuyến đường bị ùn tắc, nhiều cư dân vẫn chọn chuyển đến vùng ngoại ô.", "Although the route was congested, many residents chose to relocate to the suburbs.", "route|congested|relocate|suburbs"],
  ["Writing", "It is critical to + V + in order to + V", "Việc thực hiện các chiến lược hiệu quả để bảo vệ các cảnh quan ven biển là rất quan trọng.", "It is critical to implement effective strategies in order to protect coastal landscapes.", "critical|strategies|coastal|landscapes"],
  ["Writing", "Unless + S + V, S + may + V", "Trừ khi có đủ nguồn lực, các biện pháp can thiệp để kiểm soát những dịch bệnh này có thể thất bại.", "Unless sufficient resources are available, interventions to control these epidemics may fail.", "sufficient|interventions|epidemics"],
  ["Writing", "The fact that + S + V + indicates that...", "Việc lạm phát vẫn tiếp diễn cho thấy nợ có thể trở thành vấn đề nghiêm trọng đối với các hộ gia đình.", "The fact that inflation has persisted indicates that debt may become a serious problem for households.", "inflation|persisted|indicates|debt"],
  ["Writing", "While + S + V, S + V", "Trong khi hàng nhập khẩu thường rẻ hơn, các doanh nghiệp trong nước cần sự hỗ trợ để phát triển mạnh.", "While imported goods are often cheaper, domestic businesses need support to thrive.", "imported|domestic|thrive"],
  ["Writing", "Not only... but also...", "Sự minh bạch không chỉ làm thay đổi nhận thức mà còn khuyến khích sự tham gia của công chúng.", "Transparency not only changes perceptions but also encourages public engagement.", "transparency|perceptions|engagement"],
  ["Writing", "S + is considering + V-ing", "Quốc hội đang cân nhắc thực hiện những thay đổi triệt để để cải thiện điều kiện sống ở các khu ổ chuột.", "Parliament is considering implementing radical changes to improve living conditions in slums.", "parliament|considering|implementing|radical|slums"],
  ["Writing", "There is growing concern that + S + V", "Ngày càng có nhiều lo ngại rằng tình trạng sụt lún đất có thể làm hư hại các đường hầm bên dưới thành phố.", "There is growing concern that subsidence could damage the tunnels beneath the city.", "subsidence|tunnels|beneath"],
  ["Writing", "S + appears to + V / Evidence suggests that...", "Sự hiện diện của động vật lưỡng cư gần các con sông dường như là dấu hiệu của một hệ sinh thái khỏe mạnh.", "The presence of amphibious animals near the rivers appears to be a sign of a healthy ecosystem.", "presence|amphibious|rivers"],
  ["Writing", "By + V-ing, S + can + V", "Bằng cách cải tạo các tòa nhà cũ, chính quyền có thể bảo vệ những công trình mong manh và giảm tiêu thụ năng lượng.", "By retrofitting old buildings, authorities can protect fragile structures and reduce energy consumption.", "retrofitting|fragile"],
  ["Writing", "S + argued that + S + V", "Các nhà nghiên cứu lập luận rằng sự bùng phát của căn bệnh là một dấu hiệu đáng báo động đối với người mắc bệnh tiểu đường.", "Researchers argued that the outbreak was an alarming sign for people with diabetes.", "argued|outbreak|alarming|diabetes"],
  ["Writing", "S + was almost + past participle, but...", "Loài này gần như bị tiêu diệt hoàn toàn, nhưng sự hồi sinh của nó đem lại hy vọng cho các nhà bảo tồn.", "The species was almost exterminated, but its revival gives hope to conservationists.", "exterminated|revival"],
  ["Writing", "It is apparent that + S + V", "Rõ ràng là những tuyên bố này đã gây ra nhiều câu hỏi từ báo chí.", "It is apparent that these claims have raised many questions from the press.", "apparent|claims|raised|press"],
  ["Giao tiếp", "I was surprised to see + noun", "Tôi ngạc nhiên khi thấy những đồ vật quý giá được trưng bày dọc các hành lang.", "I was surprised to see precious objects exhibited along the corridors.", "precious|exhibited|corridors"],
  ["Giao tiếp", "Could you help me + V?", "Bạn có thể giúp tôi thuyết phục luật sư xem xét toàn bộ tài liệu không?", "Could you help me convince the solicitor to review the entire document?", "convince|solicitor|entire"],
  ["Giao tiếp", "I would rather + V + than + V", "Tôi muốn ngồi ngoài sân hiên hơn là đi một chuyến đến vùng phía đông.", "I would rather sit on the patio than take trips to the eastern region.", "patio|trips|eastern"],
  ["Giao tiếp", "When + S + V, S + V", "Khi người chăn cừu nhìn thấy báo săn đuổi theo các đàn gia súc, anh ấy đã gọi xin giúp đỡ.", "When the shepherd saw cheetahs chase the herds, he called for help.", "shepherd|cheetahs|chase|herds"],
  ["Giao tiếp", "As soon as + S + V, S + V", "Ngay khi tôi làm xong việc, tôi bắt đầu lên kế hoạch cho chuyến đi cuối cùng của mình.", "As soon as I finished work, I began planning my last trip.", "finished|work|began|last"],
  ["Giao tiếp", "I didn't realise that + S + V", "Tôi không nhận ra rằng mình đã hiểu nhầm nhiếp ảnh gia làm việc cho một trường đại học danh tiếng.", "I didn't realise that I had misunderstood the photographer who worked for a prestigious university.", "misunderstood|photographer|prestigious"],
  ["Giao tiếp", "S + was so + adjective + that...", "Tôi bàng hoàng đến mức không thể tin rằng con chó đã bị đầu độc.", "I was so shaken that I could not believe the dog had been poisoned.", "shaken|poisoned"],
  ["Giao tiếp", "What I like about + noun + is that...", "Điều tôi thích ở trải nghiệm nhập vai này là nó biến một chuyến tham quan bình thường thành một cuộc phiêu lưu.", "What I like about this immersive experience is that it turns an ordinary tour into an adventure.", "immersive|ordinary"],
  ["Giao tiếp", "Did you know that + S + V?", "Bạn có biết rằng Trái Đất quay quanh trục của nó không?", "Did you know that the Earth revolves around its axis?", "revolves|axis"],
  ["Giao tiếp", "S + is more than a mere + noun", "Đây quả thật là hơn cả một vấn đề nhỏ đơn thuần đối với người mắc bệnh mãn tính.", "This is indeed more than a mere inconvenience for people with chronic illness.", "indeed|mere|chronic"],
  ["Giao tiếp", "Before + V-ing, S + should + V", "Trước khi kiểm tra mạch điện, bạn nên liên hệ với các phòng ban liên quan.", "Before checking the circuit, you should contact the relevant departments.", "circuit|departments"],
  ["Giao tiếp", "If + S + V, S + can + V", "Nếu bạn cho tôi biết các nguyên liệu, tôi có thể chuẩn bị món ăn cho các khán giả.", "If you tell me the ingredients, I can prepare the dish for the spectators.", "ingredient:ingredients|spectator:spectators"],
  ["Giao tiếp", "S + asked + object + to + V", "Các khán giả yêu cầu nhân viên bảo vệ mở cổng.", "The spectators asked the guard to open the gate.", "spectator:spectators|guard"],
  ["Giao tiếp", "S + past simple + because + S + V", "Tôi đã hiểu nhầm lời hướng dẫn vì không biết phải đặt lưỡi ở đâu.", "I misunderstood the instructions because I did not know where to put my tongue.", "misunderstood|tongue"],
  ["Writing", "S + can improve + noun + by + V-ing", "Các trường danh giá có thể cải thiện khả năng đọc hiểu bằng cách cung cấp cơ sở vật chất tốt hơn.", "Prestigious schools can improve reading comprehension by providing better facilities.", "prestigious|comprehension|facilities"],
  ["Writing", "Although + S + V, S + may + V", "Mặc dù các hình ảnh cầu kỳ trông đẹp mắt, những yếu tố gây mất tập trung có thể khiến học sinh bị lạc hướng.", "Although ornate images look attractive, distractive elements may leave students sidetracked.", "ornate|distractive|sidetracked"],
  ["Giao tiếp", "We're off to + place + to + V", "Chúng tôi chuẩn bị đi đến quần đảo để nghỉ dưỡng và nhấp một ngụm trà sữa trân châu.", "We're off to the archipelago to relax and sip boba tea.", "we're off to|archipelago|sip|boba tea"],
  ["Giao tiếp", "Would you like to + V?", "Bạn có muốn thử một chiếc khuyên tai và vài chiếc vòng cổ không?", "Would you like to try on an earring and some necklaces?", "try on|earring|necklaces"],
  ["Giao tiếp", "If + S + V, S + may end up + V-ing", "Nếu bạn không chải tóc và đóng gói va li ngay bây giờ, cuối cùng bạn có thể bị muộn.", "If you do not brush your hair and pack your suitcase now, you may end up being late.", "brush hair:brush your hair|suitcase|end up"],
  ["Giao tiếp", "S + chose + noun + because + S + V", "Tôi đã chọn sắc tím nhạt nhất vì nó gợi nhớ đến khoai môn.", "I chose the palest shade of purple because it reminded me of taro.", "palest|shade|taro"],
  ["Writing", "S + is a blend of + noun + and + noun", "Bộ phim là sự pha trộn giữa hài hước và một câu chuyện về tuổi trưởng thành.", "The film is a blend of humour and a story about coming of age.", "blend|coming of age"],
  ["Giao tiếp", "S + was so + adjective + that + S + V", "Cửa hàng hỗn loạn đến mức tôi thực sự đã quên nhận món quà miễn phí của mình.", "The shop was so chaotic that I literally forgot to collect my freebie.", "chaotic|literally|freebie"]
];

let collectionTranslation = { bank:[], index:0, filter:"all", hint:0, answer:"", checked:false, saving:false, saved:new Set(), completed:0, error:"", lookup:null };

function collectionQuestions(cards) {
  const byWord = new Map(cards.map(card => [normalize(card.word),card]));
  return translationBank.flatMap(([category,structure,vi,en,words],index) => {
    const targets = words.split("|").map(word => {
      const [key, surface = key] = word.split(":");
      const card = byWord.get(normalize(key)) || byWord.get(normalize(surface));
      return card && {card,surface};
    });
    return targets.every(Boolean) ? [{id:`ct-${index+1}`,category,structure,vi,en,targets}] : [];
  });
}

function startCollectionTranslation() {
  const completed = new Map(ui.state.attempts.filter(attempt=>attempt.sentenceId).map(attempt=>[attempt.sentenceId,attempt.correct]));
  collectionTranslation = {bank:collectionQuestions(currentCards()),index:0,filter:"all",progress:"pending",completed};
  resetCollectionQuestion();
}

function resetCollectionQuestion() {
  Object.assign(collectionTranslation,{hint:0,answers:[],activeSlot:0,checked:false,saving:false,saved:new Set(),rating:null,error:"",round:1});
}

function repeatCollectionQuestion(round) {
  resetCollectionQuestion();
  collectionTranslation.round=round;
  renderCollectionTranslation();
  $("[data-ct-slot='0']")?.focus();
}

function collectionQueue() {
  const {bank,filter,progress,completed} = collectionTranslation;
  return bank.filter(question => (filter === "all" || question.category === filter) &&
    (progress === "all" || (progress === "done" ? completed.get(question.id) === true : completed.get(question.id) !== true)));
}

function collectionModel(question) {
  const pattern = question.targets.map(target=>target.surface.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).sort((a,b)=>b.length-a.length).join("|");
  return question.en.split(new RegExp(`(\\b(?:${pattern})\\b)`,"gi")).map(token => {
    const target = question.targets.find(({surface}) => normalize(surface) === normalize(token));
    return target ? `<button type="button" class="ct-word" data-ct-lookup="${esc(target.card.id)}">${esc(token)}</button>` : esc(token);
  }).join("");
}

function collectionTokens(question) {
  return Array.from(question.en.matchAll(/([A-Za-z]+(?:['’][A-Za-z]+)*)([^A-Za-z\s'’]*)/g), match => ({word:match[1],punctuation:match[2]}));
}

function collectionSlotStatus(value, word) {
  const input = value.toLowerCase().replace(/’/g,"'");
  const target = word.toLowerCase().replace(/’/g,"'");
  if (!input) return "empty";
  if (input === target) return "correct";
  return target.startsWith(input) ? "partial" : "incorrect";
}

function collectionLetterMarkup(value,word) {
  return Array.from(value,(char,index)=> {
    const normalized = letter => (letter || "").toLowerCase().replace(/’/g,"'");
    const correct = normalized(char) === normalized(word[index]);
    return `<span class="ct-letter ${correct ? "ct-letter-correct" : "ct-letter-incorrect"}">${esc(char)}</span>`;
  }).join("") + `<span class="ct-letter-empty">${"·".repeat(Math.max(0,word.length-value.length))}</span>`;
}

function collectionSlotMarkup(tokens) {
  const state = collectionTranslation;
  return tokens.map(({word,punctuation},index) => {
    const value = state.answers[index] || "";
    return `<span class="ct-word-slot"><span class="ct-slot-field" style="--slot-size:${Math.max(3,word.length)}ch"><span class="ct-letter-overlay" aria-hidden="true">${collectionLetterMarkup(value,word)}</span><input class="ct-slot-input" data-ct-slot="${index}" data-status="${collectionSlotStatus(value,word)}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Từ ${index+1}, ${word.length} ký tự" value="${esc(value)}" ${state.checked ? "readonly" : ""}></span><span class="ct-punctuation">${esc(punctuation)}</span></span>`;
  }).join("");
}

function bindCollectionSlots(question) {
  const state = collectionTranslation;
  const tokens = collectionTokens(question);
  const inputs = [...content.querySelectorAll("[data-ct-slot]")];
  const focus = index => {
    if (!inputs[index]) return;
    state.activeSlot = index;
    inputs[index].focus();
    inputs[index].setSelectionRange(inputs[index].value.length,inputs[index].value.length);
  };
  const updateCount = () => {
    const correct = tokens.filter(({word},index)=>collectionSlotStatus(state.answers[index] || "",word)==="correct").length;
    $("#ct-slot-count").textContent = `${correct}/${tokens.length} từ đúng · ${state.hint} ký tự gợi ý`;
    for (const button of content.querySelectorAll("#ct-hint-letter, #ct-hint")) button.disabled = correct === tokens.length;
  };
  const setValue = (index,value) => {
    state.answers[index] = value;
    const input=inputs[index];
    if (input.value !== value) input.value = value;
    input.dataset.status = collectionSlotStatus(value,tokens[index].word);
    const overlay=input.previousElementSibling;
    overlay.innerHTML=collectionLetterMarkup(value,tokens[index].word);
    overlay.scrollLeft=input.scrollLeft;
  };
  const fillWords = (index,value) => {
    const words = value.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || [];
    words.slice(0,tokens.length-index).forEach((word,offset)=>setValue(index+offset,word));
    updateCount();
    focus(Math.min(index+words.length,tokens.length-1));
  };
  inputs.forEach((input,index)=>{
    input.addEventListener("focus",()=>{state.activeSlot=index;});
    input.addEventListener("scroll",()=>{input.previousElementSibling.scrollLeft=input.scrollLeft;});
    if (state.checked) return;
    input.addEventListener("input",()=>{
      if (/\s/.test(input.value)) return fillWords(index,input.value);
      const value = input.value.replace(/[^A-Za-z'’]/g,"");
      setValue(index,value);
      updateCount();
    });
    input.addEventListener("keydown",event=>{
      if (event.key === "Enter") {event.preventDefault();$("#ct-check")?.click();}
      else if (event.key === " " && input.value) {event.preventDefault();focus(index+1);}
      else if (event.key === " ") event.preventDefault();
      else if (event.key === "Backspace" && !input.value && index>0) {event.preventDefault();focus(index-1);}
    });
    input.addEventListener("paste",event=>{
      const value=event.clipboardData.getData("text");
      if (/\s/.test(value.trim())) {event.preventDefault();fillWords(index,value);}
    });
  });
  const hint = wholeWord => {
    let index=state.activeSlot;
    const isCorrect=i=>collectionSlotStatus(state.answers[i] || "",tokens[i].word)==="correct";
    if (isCorrect(index)) index=tokens.findIndex((_,i)=>i>index&&!isCorrect(i));
    if (index<0) index=tokens.findIndex((_,i)=>!isCorrect(i));
    if (index<0) return;
    const word=tokens[index].word;
    const current=state.answers[index] || "";
    let prefix=0;
    while (prefix<current.length && prefix<word.length && current[prefix].toLowerCase()===word[prefix].toLowerCase()) prefix++;
    const next=wholeWord ? word : word.slice(0,Math.min(prefix+1,word.length));
    state.hint+=Math.max(1,next.length-prefix);
    setValue(index,next);
    updateCount();
    focus(index);
  };
  if (!state.checked) {
    $("#ct-hint-letter").onclick=()=>hint(false);
    $("#ct-hint").onclick=()=>hint(true);
    $("#ct-check").onclick=()=>{
      if (!state.answers.some(Boolean)) {focus(0);return;}
      if (state.round===1 && tokens.every(({word},index)=>collectionSlotStatus(state.answers[index] || "",word)==="correct")) {
        repeatCollectionQuestion(2);
        return;
      }
      state.checked=true;
      renderCollectionTranslation();
      $("#ct-repeat")?.focus();
      if (!$("#ct-repeat")) $("#ct-right")?.focus();
    };
  }
  updateCount();
}

function collectionContains(answer, word) {
  return (` ${normalize(answer)} `).includes(` ${normalize(word)} `);
}

function renderCollectionTranslation() {
  const state = collectionTranslation;
  const queue = collectionQueue();
  const question = queue[state.index];
  const done = state.bank.filter(item=>state.completed.get(item.id)===true).length;
  content.innerHTML = `<div class="section-head"><div><h1>Dịch câu Việt → Anh</h1><p class="muted">Reading &amp; Listening · Luyện dùng từ trong ngữ cảnh</p></div>${wordButton("Danh sách từ", "open-collection")}</div>
  <div class="toolbar"><label>Chủ đề <select id="ct-filter"><option value="all">Tất cả</option><option>Writing</option><option>Giao tiếp</option></select></label><label>Trạng thái <select id="ct-progress"><option value="pending">Chưa hoàn thành / cần ôn</option><option value="done">Đã dịch xong</option><option value="all">Tất cả câu</option></select></label><span class="tag">${done}/${state.bank.length} đã dịch · ${state.bank.length-done} chưa hoàn thành</span></div>
  ${queue.length ? `<div class="toolbar"><label>Chọn câu <select id="ct-question-picker">${queue.map((item,index)=>`<option value="${index}">${state.completed.get(item.id)===true?"✓":state.completed.has(item.id)?"↻":"○"} Câu ${item.id.slice(3)} · ${esc(item.vi.slice(0,65))}${item.vi.length>65?"…":""}</option>`).join("")}</select></label></div>` : ""}
  ${!question ? `<section class="exercise"><h2>Không còn câu trong mục này</h2><p>Chọn trạng thái hoặc chủ đề khác để luyện tiếp.</p><button class="button primary" id="ct-restart">Xem tất cả câu</button></section>` : collectionQuestionMarkup(question,queue.length)}`;
  $("#ct-filter").value = state.filter;
  $("#ct-progress").value = state.progress;
  const changeQueue = () => {state.index=0;resetCollectionQuestion();renderCollectionTranslation();};
  $("#ct-filter").onchange = event => {state.filter=event.target.value;changeQueue();};
  $("#ct-progress").onchange = event => {state.progress=event.target.value;changeQueue();};
  $("#ct-restart")?.addEventListener("click",()=>{state.progress="all";state.filter="all";changeQueue();});
  const picker=$("#ct-question-picker");
  if (picker) {
    picker.value=String(state.index);
    picker.onchange=event=>{state.index=Number(event.target.value);resetCollectionQuestion();renderCollectionTranslation();};
  }
  for (const select of content.querySelectorAll("#ct-filter,#ct-progress,#ct-question-picker")) select.disabled=state.saving||state.saved.size>0;
  if (!question) return;
  bindCollectionSlots(question);
  content.querySelectorAll("[data-ct-lookup]").forEach(button=>button.addEventListener("click",()=> {
    const card=question.targets.find(target=>target.card.id===button.dataset.ctLookup)?.card;
    if (card) openCollectionDefinition(card);
  }));
  $("#ct-right")?.addEventListener("click",()=>saveCollectionRating(question,true));
  $("#ct-wrong")?.addEventListener("click",()=>saveCollectionRating(question,false));
  $("#ct-repeat")?.addEventListener("click",()=>repeatCollectionQuestion(state.round));
}

function collectionQuestionMarkup(question,total) {
  const state = collectionTranslation;
  const tokens = collectionTokens(question);
  const answer = state.answers.join(" ");
  const matches = question.targets.filter(({surface,card})=>[surface,...usageForms(card)].some(word=>collectionContains(answer,word)));
  const same = tokens.every(({word},index)=>collectionSlotStatus(state.answers[index] || "",word)==="correct");
  return `<section class="exercise ct-exercise"><div class="section-head"><span class="tag">${esc(question.category)} · Lần ${state.round}/2</span><b>${state.index+1} / ${total}</b></div>
    ${state.round===2 ? `<p class="ct-repeat-notice" role="status">✓ Đã đúng lần 1. Hãy viết lại câu này lần 2 để ghi nhớ.</p>` : ""}
    <div class="ct-structure"><span class="muted">Cấu trúc nên dùng</span><strong>${esc(question.structure)}</strong></div>
    <h2 class="ct-prompt">${esc(question.vi)}</h2>
    <p class="muted">Từ mục tiêu · Bấm vào nghĩa để tra từ</p><div class="ct-chips">${question.targets.map(({card})=>`<button type="button" class="button secondary ct-chip" data-ct-lookup="${esc(card.id)}">${esc(card.vi)}</button>`).join("")}</div>
    <div class="ct-answer-label">Câu tiếng Anh của bạn</div><div class="ct-hints"><p class="muted" id="ct-slot-count" aria-live="polite"></p><div class="ct-slots" role="group" aria-label="Điền từng từ trong câu">${collectionSlotMarkup(tokens)}</div><p class="muted ct-slot-note">Chữ xanh là đúng, chữ đỏ là sai so với câu mẫu. Space/Tab sang ô tiếp theo · Enter kiểm tra.</p></div>
    ${!state.checked ? `<div class="actions"><button type="button" class="button secondary" id="ct-hint-letter">Gợi ý 1 chữ</button><button type="button" class="button secondary" id="ct-hint">Gợi ý 1 từ</button><button type="button" class="button primary" id="ct-check">Kiểm tra</button></div>` : `<div class="feedback ${same ? "good" : ""}"><strong>${same ? "✓ Hoàn thành cả hai lần luyện!" : "So sánh với câu mẫu"}</strong><p>${matches.length}/${question.targets.length} từ mục tiêu xuất hiện trong câu của bạn.</p><div class="ct-model" lang="en">${collectionModel(question)}</div><p class="muted">Bấm từ tiếng Anh để xem định nghĩa. Câu dịch khác vẫn có thể đúng nếu giữ nghĩa và ngữ pháp.</p><div class="ct-chips">${question.targets.map(target=>`<button type="button" class="button secondary ct-chip ${matches.includes(target)?"ct-used":"ct-missing"}" data-ct-lookup="${esc(target.card.id)}">${matches.includes(target)?"✓":"○"} ${esc(target.surface)}</button>`).join("")}</div></div><div class="actions">${!same && !state.saving && state.saved.size===0 ? `<button type="button" class="button primary" id="ct-repeat">Làm lại câu này</button>` : ""}<button type="button" class="button primary" id="ct-right" ${!same||state.saving||state.rating===false?"disabled":""}>${state.saving?"Đang lưu...":"Mình dịch đúng"}</button><button type="button" class="button secondary" id="ct-wrong" ${state.saving||state.rating===true?"disabled":""}>Cần ôn lại</button></div><p class="muted" role="status">${esc(state.error)}</p>`}
  </section><dialog id="ct-definition" class="ct-dialog"><div class="dialog-head"><h2 id="ct-definition-title"></h2><button type="button" class="icon-button" id="ct-close" aria-label="Đóng">×</button></div><div id="ct-definition-body"></div></dialog>`;
}

function openCollectionDefinition(card) {
  $("#ct-definition-title").textContent=card.word;
  $("#ct-definition-body").innerHTML=`<p class="ipa">${esc(card.ipa)} · ${esc(card.pos)}</p><p class="word-meaning">${esc(card.vi)}</p><p lang="en">${esc(card.en)}</p><p lang="en">${esc(card.example)}</p><p class="muted">${esc(card.translation)}</p>${card.syn?`<p>Đồng nghĩa: ${esc(card.syn)}</p>`:""}<div class="actions">${audioButton(card.word,"Nghe phát âm")}</div>`;
  const dialog=$("#ct-definition");
  $("#ct-close").onclick=()=>dialog.close();
  dialog.showModal();
}

async function saveCollectionRating(question,correct) {
  const state=collectionTranslation;
  if (state.saving) return;
  state.saving=true;state.rating=correct;state.error="";renderCollectionTranslation();
  try {
    for (const [index,{card}] of question.targets.entries()) {
      if (state.saved.has(card.id)) continue;
      const sentenceId = index === question.targets.length-1 ? question.id : undefined;
      const result=await api("attempt",{cardId:card.id,mode:"translate",correct,...(sentenceId ? {sentenceId} : {})});
      ui.state.attempts.push(result.attempt);
      state.saved.add(card.id);
    }
    updateStudyDate();
    refreshReviews();
    if (state !== collectionTranslation) return;
    state.completed.set(question.id,correct);
    const queue=collectionQueue();
    const previous=queue.findIndex(item=>item.id===question.id);
    state.index=queue.length ? (previous<0 ? Math.min(state.index,queue.length-1) : (previous+1)%queue.length) : 0;
    resetCollectionQuestion();
    if (state === collectionTranslation && ui.view === "collectionTranslation") renderCollectionTranslation();
  } catch (error) {
    state.saving=false;state.error=error.message+". Bấm lại để lưu tiếp.";
    if (ui.view === "collectionTranslation") renderCollectionTranslation();
  }
}
