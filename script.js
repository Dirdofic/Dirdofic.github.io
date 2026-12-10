//effects
function spawnConfetti(x, y, count = 40) {
  const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff922b', '#cc5de8'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-particle';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const velocity = 80 + Math.random() * 160;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity - 60;
    const rot = (Math.random() - 0.5) * 720;
    const duration = 0.6 + Math.random() * 0.5;

    p.style.left = x + 'px';
    p.style.top = y + 'px';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.setProperty('--tx', tx + 'px');
    p.style.setProperty('--ty', ty + 'px');
    p.style.setProperty('--rot', rot + 'deg');
    p.style.setProperty('--duration', duration + 's');
    p.style.width = (6 + Math.random() * 8) + 'px';
    p.style.height = (6 + Math.random() * 8) + 'px';

    document.body.appendChild(p);
    setTimeout(() => p.remove(), duration * 1000 + 100);
  }
}

function screenFlash(color = 'rgba(76,175,80,0.25)') {
  const overlay = document.createElement('div');
  overlay.className = 'flash-overlay';
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 500);
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.option-btn, .topic-btn, #checkBtn, #nextBtn');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
});

function shakeElement(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 450);
}

function updateProgress() {
  const total = database[currentTopic].tasks.length;
  const remaining = taskQueue.length;
  const done = total - remaining;
  const fill = document.getElementById('progressFill');
  if (fill) fill.style.width = (done / total * 100) + '%';
}
//ranks

const RANKS = [
  { name: 'Bronze', icon: '🥉', min: 0, mult: 1, floor: 0 },
  { name: 'Silver', icon: '🥈', min: 200, mult: 1.5, floor: 180 },
  { name: 'Gold', icon: '🥇', min: 500, mult: 2, floor: 470 },
  { name: 'Platinum', icon: '💎', min: 1000, mult: 2.5, floor: 960 },
  { name: 'Diamond', icon: '🔥', min: 2000, mult: 3, floor: 1950 }
];

function getRank(elo) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (elo >= RANKS[i].min) return RANKS[i];
  }
  return RANKS[0];
}

function getNextRank(elo) {
  const current = getRank(elo);
  const idx = RANKS.indexOf(current);
  return idx < RANKS.length - 1 ? RANKS[idx + 1] : null;
}

function calcEloChange(isCorrect, streak, elo) {
  const rank = getRank(elo);
  if (isCorrect) {
    let gain = Math.round(10 * rank.mult);
    if (streak > 5) gain += (streak - 5) * 2;
    return gain;
  } else {
    const loss = 15;
    const newElo = Math.max(rank.floor, elo - loss);
    return newElo - elo;
  }
}

function updateEloDisplay() {
  const elo = loadData('elo', 0);
  const rank = getRank(elo);
  const next = getNextRank(elo);
  const display = document.getElementById('rankDisplay');
  if (!display) return;

  let progressHTML = '';
  if (next) {
    const range = next.min - rank.min;
    const current = elo - rank.min;
    const pct = Math.min(100, (current / range) * 100);
    progressHTML = `<div class="rank-progress"><div class="rank-progress-fill" style="width:${pct}%"></div></div>
      <div class="rank-next">${next.icon} ${next.name} — ${next.min - elo} ELO</div>`;
  } else {
    progressHTML = `<div class="rank-maxed">MAX RANK</div>`;
  }

  display.innerHTML = `
    <div class="rank-badge">${rank.icon}</div>
    <div class="rank-info">
      <div class="rank-name">${rank.name}</div>
      <div class="rank-elo">${elo} ELO · x${rank.mult}</div>
      ${progressHTML}
    </div>`;
}
//stats
function openSettings() {
  const overlay = document.createElement('div');
  overlay.className = 'settings-overlay';
  overlay.innerHTML = `
    <div class="settings-card">
      <div class="settings-title">Настройки</div>
      <div class="settings-item">
        <span class="settings-item-label">Сбросить весь прогресс</span>
        <button class="btn-danger" onclick="resetAllProgress(this)">Сбросить</button>
      </div>
      <button class="settings-close" onclick="this.closest('.settings-overlay').remove()">Закрыть</button>
    </div>`;
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
  document.body.appendChild(overlay);
}

function resetAllProgress(btn) {
  btn.textContent = 'Точно?';
  btn.onclick = () => {
    localStorage.clear();
    location.reload();
  };
}
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadData(key, fallback = null) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}
function saveStats(isCorrect) {
  const stats = loadData('stats', { total: 0, correct: 0 });
  stats.total++;
  if (isCorrect) stats.correct++;
  saveData('stats', stats);
}

function updateMainStats() {
  const elo = loadData('elo', 0);
  const rank = getRank(elo);
  const stats = loadData('stats', { total: 0, correct: 0 });

  let globalBest = 0;
  for (const key in database) {
    const b = loadBestStreak(key);
    if (b > globalBest) globalBest = b;
  }

  document.getElementById('mainRankIcon').textContent = rank.icon;
  document.getElementById('mainEloValue').textContent = elo;
  document.getElementById('mainRankName').textContent = rank.name;
  document.getElementById('mainTotalAnswered').textContent = stats.total;
  document.getElementById('mainAccuracy').textContent =
    stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) + '%' : '0%';
  document.getElementById('mainBestStreak').textContent = globalBest;
}

function confirmExit() {
  const overlay = document.createElement('div');
  overlay.className = 'confirm-overlay';
  overlay.innerHTML = `
    <div class="confirm-card">
      <div class="confirm-title">Выйти из темы?</div>
      <div class="confirm-sub">Прогресс текущей сессии будет потерян</div>
      <div class="confirm-buttons">
        <button class="btn-stay" onclick="this.closest('.confirm-overlay').remove()">Остаться</button>
        <button class="btn-leave" onclick="this.closest('.confirm-overlay').remove(); initTopics();">Выйти</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
}
//engine
const stressRawText = `аэропОрты бАнты бОроду бухгАлтеров бухгАлтер вероисповЕдание водопровОд газопровОд граждАнство дефИс дешевИзна диспансЕр догворЁнность докумЕнт досУг еретИк жалюзИ знАчимостт Иксы каталОг квартАл киломЕтр кОнусов корЫсть крАны кремЕнь кремнЯ лЕкторов лОктя локтЕй лыжнЯ мЕстностей намЕрение нарОст нЕдруг недУг некролОг нЕнависть нефтепровОд новостЕй нОвость нОгтя нОготь ногтЕй Отрочество партЕр портфЕль пОручни придАное призЫв свЁкла сирОты сиротА созЫв сосредотОчение срЕдства стАтуя столЯр тамОжня тОрты тУфля цемЕнт цЕнтнер цепОчка
шАрфы шофЁр экспЕрт вернА вЕрный знАчимый красИвее красИвейший кУхонный ловкА лОвкий мозаИчный оптОвый прозорлИвый слИвовый бралА бралАсь воспринЯть воссоздалА вручИт гналА гналАсь добралА дождалАсь дозвонИться дозИровать ждалА жилОсь закУпорить занЯть заперлА запломбировАть защемИт звалА звонИт кАшлянуть клАла клЕить крАлась кровоточИть лгалА лилА навралА нажелИт надорвалАсь назвалАсь накренИться налилА навралА начАть обзвонИт облегчИть обнялАсь обогналА ободралА ободрИть опОшлить освЕдомиться отбылА отдалА откУпорить отозвалА перезвонИт перелилА плодоносИть пломбировАть повторИт позвалА полилА положИть понЯть послАла прибЫть принЯть рвалА сверлИт снялА совралА создалА сорИт убрала углубИть укрепИт чЕрпать щемИт щЁлкать довезённый зАгнутый зАнятый зАпертый заселЁнный кормЯщий кровоточАщий нажИвший понЯвший прИнятый прожИвший снятА сОгнутый закУпорив начАв начАвшись отдАв поднЯв понЯв прибЫв создАв вОвремя дОверху донЕльзя дОнизу дОсуха зАсветло зАтемно  красИво надОлго ненадОлго`;
function parseStressWords(text) {
  return text
    .split(/[\s\n]+/)
    .filter(w => w.length > 0)
    .map(word => {
      for (let i = 0; i < word.length; i++) {
        if (word[i] !== word[i].toLowerCase() && /[а-яА-ЯёЁ]/.test(word[i])) {
          return { type: "stress", question: "Где ударение?", content: word.toLowerCase(), correct: i };
        }
      }
      return null;
    })
    .filter(t => t !== null);
}
const database = {
  numerals: {
    name: "Числительные",
    tasks: [

      { type: "choice", question: "Родительный падеж:", content: "сорок", options: ["сорока", "сороков"], correct: "сорока" },
      { type: "choice", question: "Дательный падеж:", content: "сорок", options: ["сорока", "сорокам"], correct: "сорокам" },
      { type: "choice", question: "Творительный падеж:", content: "сорок", options: ["сороками", "сорока"], correct: "сороками" },
      { type: "choice", question: "Предложный падеж:", content: "сорок", options: ["о сорока", "о сороках"], correct: "о сорока" },

      { type: "choice", question: "Родительный падеж:", content: "девяносто", options: ["девяноста", "девяностов"], correct: "девяноста" },
      { type: "choice", question: "Дательный падеж:", content: "девяносто", options: ["девяносту", "девяностам"], correct: "девяносту" },
      { type: "choice", question: "Творительный падеж:", content: "девяносто", options: ["девяноста", "девяностами"], correct: "девяностами" },

      { type: "choice", question: "Родительный падеж:", content: "сто", options: ["ста", "стов"], correct: "ста" },
      { type: "choice", question: "Дательный падеж:", content: "сто", options: ["сту", "ста"], correct: "ста" },
      { type: "choice", question: "Предложный падеж:", content: "сто", options: ["о ста", "о стое"], correct: "о ста" },


      { type: "choice", question: "Родительный падеж:", content: "пятьдесят", options: ["пятидесяти", "пятьдесяти"], correct: "пятидесяти" },
      { type: "choice", question: "Дательный падеж:", content: "пятьдесят", options: ["пятидесяти", "пятидесятам"], correct: "пятидесяти" },
      { type: "choice", question: "Творительный падеж:", content: "пятьдесят", options: ["пятьюдесятью", "пятьюдесятями"], correct: "пятьюдесятью" },
      { type: "choice", question: "Предложный падеж:", content: "пятьдесят", options: ["о пятидесяти", "о пятьдесятах"], correct: "о пятидесяти" },

      { type: "choice", question: "Родительный падеж:", content: "шестьдесят", options: ["шестидесяти", "шестьдесяти"], correct: "шестидесяти" },
      { type: "choice", question: "Творительный падеж:", content: "шестьдесят", options: ["шестьюдесятью", "шестьюдесятями"], correct: "шестьюдесятью" },

      { type: "choice", question: "Родительный падеж:", content: "семьдесят", options: ["семидесяти", "семьдесяти"], correct: "семидесяти" },
      { type: "choice", question: "Дательный падеж:", content: "семьдесят", options: ["семидесяти", "семидесятам"], correct: "семидесяти" },
      { type: "choice", question: "Творительный падеж:", content: "семьдесят", options: ["семьюдесятью", "семьюдесятями"], correct: "семьюдесятью" },

      { type: "choice", question: "Родительный падеж:", content: "восемьдесят", options: ["восьмидесяти", "восемьдесяти"], correct: "восьмидесяти" },
      { type: "choice", question: "Творительный падеж:", content: "восемьдесят", options: ["восьмьюдесятью", "восемьюдесятью"], correct: "восьмьюдесятью" },


      { type: "choice", question: "Родительный падеж:", content: "двести", options: ["двухсот", "двустов"], correct: "двухсот" },
      { type: "choice", question: "Дательный падеж:", content: "двести", options: ["двумстам", "двухстам"], correct: "двумстам" },
      { type: "choice", question: "Творительный падеж:", content: "двести", options: ["двумястами", "двухстами"], correct: "двумястами" },
      { type: "choice", question: "Предложный падеж:", content: "двести", options: ["о двухстах", "о двустах"], correct: "о двухстах" },

      { type: "choice", question: "Родительный падеж:", content: "триста", options: ["трёхсот", "тристов"], correct: "трёхсот" },
      { type: "choice", question: "Дательный падеж:", content: "триста", options: ["трёмстам", "трёмстами"], correct: "трёмстам" },
      { type: "choice", question: "Творительный падеж:", content: "триста", options: ["тремястами", "трёмстами"], correct: "тремястами" },

      { type: "choice", question: "Родительный падеж:", content: "четыреста", options: ["четырёхсот", "четырехстов"], correct: "четырёхсот" },
      { type: "choice", question: "Дательный падеж:", content: "четыреста", options: ["четырёмстам", "четырёхстам"], correct: "четырёмстам" },
      { type: "choice", question: "Творительный падеж:", content: "четыреста", options: ["четырьмястами", "четырьмистами"], correct: "четырьмястами" },

      { type: "choice", question: "Родительный падеж:", content: "пятьсот", options: ["пятисот", "пятьсот"], correct: "пятисот" },
      { type: "choice", question: "Дательный падеж:", content: "пятьсот", options: ["пятистам", "пятьстам"], correct: "пятистам" },
      { type: "choice", question: "Творительный падеж:", content: "пятьсот", options: ["пятьюстами", "пятьюстами"], correct: "пятьюстами" },
      { type: "choice", question: "Предложный падеж:", content: "пятьсот", options: ["о пятистах", "о пятьстах"], correct: "о пятистах" },


      { type: "choice", question: "Сборное числительное:", content: "... студентов", options: ["трое", "три"], correct: "трое" },
      { type: "choice", question: "Сборное числительное:", content: "... детей", options: ["двое", "два"], correct: "двое" },
      { type: "choice", question: "Выберите правильную форму:", content: "... брата", options: ["оба", "обе"], correct: "оба" },
      { type: "choice", question: "Выберите правильную форму:", content: "... сестры", options: ["оба", "обе"], correct: "обе" },
      { type: "choice", question: "Родительный падеж:", content: "оба", options: ["обоих", "обоех"], correct: "обоих" },
      { type: "choice", question: "Родительный падеж:", content: "обе", options: ["обоих", "обеих"], correct: "обеих" }
    ]
  },
  stress_ege: {
    name: "Ударения ЕГЭ",
    tasks: parseStressWords(stressRawText)
  },
  pristavki: {
    name: "Приставки",
    tasks: [{ type: "choice", question: "Приближение:", content: "_ехать к станции", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Приближение:", content: "_бежать", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Приближение:", content: "_лететь", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Присоединение:", content: "_шить пуговицу", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Присоединение:", content: "_клеить марку", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Присоединение:", content: "_винтить крышку", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Примыкание:", content: "_морский край", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Примыкание:", content: "_школьный участок", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Неполнота действия:", content: "_сесть на диван", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Неполнота действия:", content: "_открыть дверь", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Неполнота действия:", content: "_лечь отдохнуть", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Близость к чему-либо:", content: "_дорожный посёлок", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Близость к чему-либо:", content: "_волжский город", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Близость к чему-либо:", content: "_городской район", options: ["при-", "пре-"], correct: "при-" },
    { type: "choice", question: "Значение «очень»:", content: "_мудрый старец", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «очень»:", content: "_красный", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «очень»:", content: "_интересный", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «очень»:", content: "_хороший", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «пере» (= через, повторно):", content: "_одолеть препятствие", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «пере» (= через, повторно):", content: "_ступить границу", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «пере» (= через, повторно):", content: "_образовать слово", options: ["при-", "пре-"], correct: "пре-" },
    { type: "choice", question: "Значение «пере» (= через, повторно):", content: "_рвать верёвку", options: ["при-", "пре-"], correct: "пре-" }]
  },
  minimum_2_korni_hint: {
    name: "Минимум корни с подсказками",
    tasks: [
    { type: "choice", question: "Без ударения - О, под ударением - А:", content: "заг_релый", options: ["загорелый", "загарелый"], correct: "загорелый" },
    { type: "input", question: "Без ударения - О, под ударением - А:", content: "уг_реть", correct: "о" },
    { type: "input", question: "Без ударения - О, под ударением - А:", content: "покл_ниться", correct: "о" },
    { type: "input", question: "Без ударения - О, под ударением - А:", content: "скл_нение", correct: "о" },
    { type: "input", question: "Без ударения - О, под ударением - А:", content: "тв_рение", correct: "о" },
    { type: "input", question: "Без ударения - О, под ударением - А:", content: "притв_риться", correct: "о" },
    { type: "input", question: "Без ударения - А, под ударением - О (зОри):", content: "з_рница", correct: "а" },
    { type: "input", question: "Без ударения - А, под ударением - О:", content: "оз_рение", correct: "а" },
    { type: "input", question: "В корне ПЛАВ всегда А:", content: "пл_вучий", correct: "а" },
    { type: "input", question: "В корне ПЛАВ всегда А:", content: "попл_вок", correct: "а" },
    { type: "input", question: "Исключение (пловец, пловчиха, плывун):", content: "пл_вец", correct: "о" },
    { type: "input", question: "Исключение (пловец, пловчиха, плывун):", content: "пл_вчиха", correct: "о" },
    { type: "input", question: "Исключение (пловец, пловчиха, плывун):", content: "пл_вун", correct: "ы" },
    { type: "input", question: "Исключение (выгарки, изгарь, пригарь):", content: "выг_рки", correct: "а" },
    { type: "input", question: "Исключение (выгарки, изгарь, пригарь):", content: "изг_рь", correct: "а" },
    { type: "input", question: "Исключение (выгарки, изгарь, пригарь):", content: "приг_рь", correct: "а" },
    { type: "input", question: "Исключение (утварь):", content: "утв_рь", correct: "а" },

    { type: "choice", question: "Перед СТ и Щ - А, перед С - О:", content: "р_стение", options: ["растение", "росение"], correct: "растение" },
    { type: "input", question: "Перед СТ и Щ - А, перед С - О:", content: "выр_щенный", correct: "а" },
    { type: "input", question: "Перед СТ и Щ - А, перед С - О:", content: "нар_стать", correct: "а" },
    { type: "input", question: "Перед СТ и Щ - А, перед С - О:", content: "водор_сли", correct: "о" },
    { type: "input", question: "Перед СТ и Щ - А, перед С - О:", content: "зар_сль", correct: "о" },
    { type: "input", question: "Исключение (росток, ростовщик, Ростов, Ростислав):", content: "р_сток", correct: "о" },
    { type: "input", question: "Исключение (росток, ростовщик, Ростов, Ростислав):", content: "р_стовщик", correct: "о" },
    { type: "input", question: "Исключение (росток, ростовщик, Ростов, Ростислав):", content: "Р_стов", correct: "о" },
    { type: "input", question: "Исключение (росток, ростовщик, Ростов, Ростислав):", content: "Р_стислав", correct: "о" },
    { type: "input", question: "Исключение (подростковый, на вырост):", content: "подр_стковый", correct: "о" },
    { type: "input", question: "Исключение - единственное с А перед С:", content: "отр_сль", correct: "а" },
    { type: "input", question: "Исключение (подростковый, на вырост):", content: "на выр_ст", correct: "о" },
    { type: "input", question: "Перед К - А, перед Ч - О:", content: "ск_кать", correct: "а" },
    { type: "input", question: "Перед К - А, перед Ч - О:", content: "ск_калка", correct: "а" },
    { type: "input", question: "Перед К - А, перед Ч - О:", content: "выск_чить", correct: "о" },
    { type: "input", question: "Исключение (скачу, скачок):", content: "ск_чу", correct: "а" },
    { type: "input", question: "Исключение (скачу, скачок):", content: "ск_чок", correct: "а" },

    { type: "choice", question: "Есть суффикс А после корня - И, нет - Е:", content: "соб_рать", options: ["собирать", "соберать"], correct: "собирать" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "соб_ру", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "выб_рать", correct: "и" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "зад_рёт", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "зам_реть", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "зам_рать", correct: "и" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "зап_реть", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "зап_рать", correct: "и" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "раст_реть", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "выт_реть", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "бл_стать", correct: "и" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е:", content: "бл_стеть", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е (ЖИГ/ЖЕГ):", content: "заж_гать", correct: "и" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е (ЖИГ/ЖЕГ):", content: "заж_чь", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е (СТИЛ/СТЕЛ):", content: "расст_лать", correct: "и" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е (СТИЛ/СТЕЛ):", content: "расст_лить", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - И, нет - Е (ЧИТ/ЧЕТ):", content: "выч_тать", correct: "и" },
    { type: "input", question: "Нет суффикса А - в корне Е (ЧИТ/ЧЕТ):", content: "выч_т", correct: "е" },
    { type: "input", question: "Исключение - Е, хотя есть суффикс А:", content: "соч_тать", correct: "е" },
    { type: "input", question: "Исключение - Е, хотя есть суффикс А:", content: "соч_тание", correct: "е" },
    { type: "input", question: "Есть суффикс А после корня - А, нет - О (КАС/КОС):", content: "к_саться", correct: "а" },
    { type: "input", question: "Есть суффикс А после корня - А, нет - О (КАС/КОС):", content: "к_снуться", correct: "о" },
    { type: "input", question: "Есть суффикс А после корня - А, нет - О (ЛАГ/ЛОЖ):", content: "прил_гать", correct: "а" },
    { type: "input", question: "Есть суффикс А после корня - А, нет - О (ЛАГ/ЛОЖ):", content: "прил_жить", correct: "о" },
    { type: "input", question: "Есть суффикс А после корня - А, нет - О (ЛАГ/ЛОЖ):", content: "предпол_гать", correct: "а" },
    { type: "input", question: "Есть суффикс А после корня - А, нет - О (ЛАГ/ЛОЖ):", content: "предпол_жить", correct: "о" },

    { type: "choice", question: "А - «погружать в жидкость», О - «пропускать жидкость»:", content: "обм_кнуть перо", options: ["обмакнуть", "обмокнуть"], correct: "обмакнуть" },
    { type: "choice", question: "А - «погружать в жидкость», О - «пропускать жидкость»:", content: "непром_каемый плащ", options: ["непромакаемый", "непромокаемый"], correct: "непромокаемый" },
    { type: "input", question: "О - «пропускать, впитывать жидкость»:", content: "пром_кательная бумага", correct: "о" },
    { type: "input", question: "О - «пропускать, впитывать жидкость»:", content: "вым_кнуть под дождём", correct: "о" },
    { type: "input", question: "А - «равный, одинаковый», О - «прямой, гладкий»:", content: "ур_внение", correct: "а" },
    { type: "input", question: "А - «равный, одинаковый», О - «прямой, гладкий»:", content: "ср_внить", correct: "а" },
    { type: "input", question: "А - «равный, одинаковый», О - «прямой, гладкий»:", content: "пор_внять счёт", correct: "а" },
    { type: "input", question: "А - «равный, одинаковый», О - «прямой, гладкий»:", content: "разр_внять грядку", correct: "о" },
    { type: "input", question: "А - «равный, одинаковый», О - «прямой, гладкий»:", content: "подр_внять кусты", correct: "о" },
    { type: "input", question: "Исключение (равнина, уровень, поровну, ровесник):", content: "р_внина", correct: "а" },
    { type: "input", question: "Исключение (равнина, уровень, поровну, ровесник):", content: "ур_вень", correct: "о" },
    { type: "input", question: "Исключение (равнина, уровень, поровну, ровесник):", content: "пор_вну", correct: "о" },
    { type: "input", question: "Исключение (равнина, уровень, поровну, ровесник):", content: "р_весник", correct: "о" },
    { type: "input", question: "Исключение - всегда О, в любом значении:", content: "выр_внять", correct: "о" }
    ]
  },
  minimum_2_korni_nohint: {
    name: "Минимум Корни без подсказок",
    tasks:[

    { type: "choice", question: "Выберите верное написание:", content: "заг_релый", options: ["загорелый", "загарелый"], correct: "загорелый" },
    { type: "choice", question: "Выберите верное написание:", content: "уг_реть", options: ["угореть", "угареть"], correct: "угореть" },
    { type: "choice", question: "Выберите верное написание:", content: "к_мбайн", options: ["комбайн", "камбайн"], correct: "комбайн" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "покл_ниться", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "скл_нение", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "тв_рение", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "притв_риться", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "з_рница", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "оз_рение", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "пл_вучий", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "попл_вок", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "пл_вец (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "пл_вчиха (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "пл_вун (искл.)", correct: "ы" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выг_рки (искл.)", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "изг_рь (искл.)", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "приг_рь (искл.)", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "утв_рь (искл.)", correct: "а" },

    { type: "input", question: "Вставьте пропущенную букву:", content: "р_стение", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выр_щенный", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "нар_стать", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "водор_сли", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "зар_сль", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "р_сток (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "р_стовщик (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "Р_стов (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "Р_стислав (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "подр_стковый (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "отр_сль (искл.)", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "на выр_ст (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ск_кать", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ск_калка", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выск_чить", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ск_чу (искл.)", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ск_чок (искл.)", correct: "а" },


    { type: "choice", question: "Выберите верное написание:", content: "соб_рать", options: ["собирать", "соберать"], correct: "собирать" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "соб_ру", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выб_рать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "зад_рёт", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "зам_реть", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "зам_рать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "зап_реть", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "зап_рать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "раст_реть", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выт_реть", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "бл_стать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "бл_стеть", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "заж_гать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "заж_чь", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "расст_лать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "расст_лить", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выч_тать", correct: "и" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выч_ет", correct: "т" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "соч_тать (искл.)", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "соч_тание (искл.)", correct: "е" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "к_саться", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "к_снуться", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "прил_гать", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "прил_жить", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "предпол_гать", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "предпол_жить", correct: "о" },

    { type: "choice", question: "«Погружать в жидкость»:", content: "обм_кнуть перо", options: ["обмакнуть", "обмокнуть"], correct: "обмакнуть" },
    { type: "choice", question: "«Пропускать жидкость»:", content: "непром_каемый плащ", options: ["непромакаемый", "непромокаемый"], correct: "непромокаемый" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "промок_тельная бумага", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "вымок_ть под дождём", correct: "ну" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ур_внение", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ср_внить", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "пор_внять счёт", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "разр_внять грядку", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "подр_внять кусты", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "р_внина (искл.)", correct: "а" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "ур_вень (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "пор_вну (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "р_весник (искл.)", correct: "о" },
    { type: "input", question: "Вставьте пропущенную букву:", content: "выр_внять (в любом значении)", correct: "о" }]
  },
  minimum_2: {
    name: "Минимум 2 ОРФОГРАФИЯ",
    tasks: [
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_л_катес", correct: "еи" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_м_крат", correct: "ео" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_м_нстрировать", correct: "ео" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_/_лог", correct: "иа" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_/_п_зон", correct: "иаа" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_нам_ка", correct: "ии" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_р_жёр", correct: "ии" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_спетч_р", correct: "ие" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_станция", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "д_сц_пл_нированный", correct: "иии" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ж_лание", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ж_раф", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ж_кей", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ж_нглёр", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ж_ри", correct: "ю" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "зн_ком_ться", correct: "аи" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "знам_новать", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "игн_рировать", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "иде_лизировать", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ижд_венец", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "илл_зия", correct: "ю" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "инд_вид", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "индив_дуальный", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ин_й", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "инж_нер", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ин_циатива", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "инт_ллект", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "инт_ллигенция", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "инт_нсивный", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "инт_рьер", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "иска_ить", correct: "з" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ист_нный", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "к_мпания (мероприятие)", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кам_рка", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кан_тель", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кан_нада", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "канц_лярия", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кап_шон", correct: "ю" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кард_нальный", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кар_катура", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кас_тка (птица семейства ласточек)", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кат_комба", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кат_строфа", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "квал_фикация", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кв_танция", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ков_рный", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "колд_н", correct: "у" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кол_бание", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ко_лектив", correct: "л" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ко_лекционировать", correct: "л" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "коло_сальный", correct: "с" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "комб_нация", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "ком_дия", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "к_мпания (группа людей, фирма)", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "комп_тентный", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "комп_тенция", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "комп_нент", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "компь_терный", correct: "ю" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "комф_рт", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конв_рт", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конк_рент", correct: "у" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конк_ренция", correct: "у" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конт_нент", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конф_ренция", correct: "е" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конфл_ктовать", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "конф_рка", correct: "о" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кор_фей", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кор_чневый", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "корз_на", correct: "и" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кос_тка (млекопитающее семейства дельфиновых)", correct: "а" },
      { type: "input", question: "Вставьте пропущенную букву:", content: "кром_шный", correct: "е" }
    ]
  }

};


let currentTopic = null;
let taskQueue = [];
let selectedOption = null;
let selectedVowelIndex = null;
let streak = 0;
let bestStreak = 0;

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function loadBestStreak(topicKey) {
  const saved = localStorage.getItem(`best_streak_${topicKey}`);
  return saved ? parseInt(saved, 10) : 0;
}

function saveBestStreak(topicKey, value) {
  localStorage.setItem(`best_streak_${topicKey}`, value.toString());
}

function initTopics() {
  const topicsDiv = document.getElementById('topicsList');
  topicsDiv.innerHTML = '';

  for (const key in database) {
    const btn = document.createElement('button');
    btn.className = 'topic-btn';
    const record = loadBestStreak(key);
    btn.textContent = `${database[key].name} ${record > 0 ? `(🔥${record})` : ''}`;
    btn.onclick = () => selectTopic(key);
    topicsDiv.appendChild(btn);
  }

  document.getElementById('topic-screen').classList.remove('hidden');
  document.getElementById('task-screen').classList.add('hidden');
  document.getElementById('result-screen').classList.add('hidden');
  updateMainStats();
}

function selectTopic(topicKey) {
  currentTopic = topicKey;
  taskQueue = shuffleArray([...database[topicKey].tasks]);
  streak = 0;
  updateStreakEffects();
  updateEloDisplay();
  bestStreak = loadBestStreak(topicKey);

  document.getElementById('topic-screen').classList.add('hidden');
  document.getElementById('task-screen').classList.remove('hidden');
  loadTask();
}

function loadTask() {
  updateProgress();
  updateEloDisplay();
  const taskScreen = document.getElementById('task-screen');
  taskScreen.classList.remove('task-enter');
  void taskScreen.offsetWidth;
  taskScreen.classList.add('task-enter');
  if (taskQueue.length === 0) {
    alert(`🎉 Тема пройдена! Твой лучший страйк: ${bestStreak}`);
    initTopics();
    return;
  }

  const task = taskQueue[0];
  document.getElementById('questionText').textContent = task.question;

  const streakDisplay = document.getElementById('streak-display');
  if (streakDisplay) {
    streakDisplay.textContent = `Текущий страйк: ${streak} | Рекорд темы: ${bestStreak}`;
  }

  const contentDiv = document.getElementById('content');
  contentDiv.innerHTML = '';

  if (task.type === 'choice') {
    const wordDiv = document.createElement('div');
    wordDiv.className = 'word';
    wordDiv.textContent = task.content;
    contentDiv.appendChild(wordDiv);

    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'options';

    task.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.onclick = () => selectOption(btn, opt);
      optionsDiv.appendChild(btn);
    });
    contentDiv.appendChild(optionsDiv);

  } else if (task.type === 'input') {
    const wordDiv = document.createElement('div');
    wordDiv.className = 'word';
    wordDiv.textContent = task.content;
    contentDiv.appendChild(wordDiv);

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'answerInput';
    input.placeholder = '?';
    input.oninput = function() {
      selectedOption = this.value;
      document.getElementById('checkBtn').disabled = !this.value;
    };
    contentDiv.appendChild(input);
    setTimeout(() => input.focus(), 0);

  } else if (task.type === 'stress') {
    const wordDiv = document.createElement('div');
    wordDiv.className = 'word';

    for (let i = 0; i < task.content.length; i++) {
      const char = task.content[i];
      const span = document.createElement('span');
      span.textContent = char;

      if ('аеёиоуыэюя'.includes(char.toLowerCase())) {
        span.className = 'vowel';
        span.dataset.index = i;
        span.onclick = () => selectVowel(span, i);
      }

      wordDiv.appendChild(span);
    }
    contentDiv.appendChild(wordDiv);
  }

  selectedOption = null;
  selectedVowelIndex = null;
  document.getElementById('checkBtn').disabled = true;
  document.getElementById('result-screen').classList.add('hidden');
}

function selectOption(btn, option) {
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedOption = option;
  document.getElementById('checkBtn').disabled = false;
  if (navigator.vibrate) navigator.vibrate(10);
}

function selectVowel(span, index) {
  document.querySelectorAll('.vowel').forEach(v => v.classList.remove('selected'));
  span.classList.add('selected');
  selectedVowelIndex = index;
  document.getElementById('checkBtn').disabled = false;
  if (navigator.vibrate) navigator.vibrate(10);
}

function checkAnswer() {
  const task = taskQueue[0];
  let isCorrect = false;

  if (task.type === 'choice' || task.type === 'input') {
    const userAnswer = task.type === 'input'
      ? document.getElementById('answerInput').value.trim()
      : selectedOption;
    isCorrect = userAnswer.toLowerCase() === task.correct.toLowerCase();
  } else if (task.type === 'stress') {
    isCorrect = selectedVowelIndex === task.correct;
  }
  saveStats(isCorrect);
  let elo = loadData('elo', 0);
  const prevRank = getRank(elo);
  const change = calcEloChange(isCorrect, streak, elo);
  elo += change;
  saveData('elo', elo);
  const newRank = getRank(elo);

  const eloPopup = document.createElement('div');
  eloPopup.className = `elo-change ${change >= 0 ? 'positive' : 'negative'}`;
  eloPopup.textContent = change >= 0 ? `+${change}` : `${change}`;
  document.body.appendChild(eloPopup);
  setTimeout(() => eloPopup.remove(), 1000);

  const inlineResult = document.getElementById('inlineResult');
  inlineResult.className = isCorrect ? 'correct' : 'incorrect';
  inlineResult.classList.remove('hidden');

  if (isCorrect) {
    streak++;
    if (streak > bestStreak) {
      bestStreak = streak;
      saveBestStreak(currentTopic, bestStreak);
    }
    taskQueue.shift();

    const contentEl = document.getElementById('content');
    contentEl.classList.add('correct-pop');
    setTimeout(() => contentEl.classList.remove('correct-pop'), 400);

    const rect = contentEl.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2,
                  Math.min(20 + streak * 5, 80));
    screenFlash();
    if (streak === 5 || streak === 10 || streak === 15 || streak === 20 || streak === 30) {
      triggerLightning();
    }

    if (streak >= 5) {
      spawnFireParticles(Math.min(streak, 25));
    }

    updateStreakEffects();

    inlineResult.innerHTML = `✓ Правильно! Страйк: ${streak} <span class="streak-fire">🔥</span>`;
  } else {
    streak = 0;
    const failedTask = taskQueue.shift();
    taskQueue.push(failedTask);

    shakeElement(document.getElementById('task-screen'));
    if (navigator.vibrate) navigator.vibrate([80, 40, 80]);

    const correctDisplay = task.type === 'stress'
      ? task.content.split('').map((c, i) => i === task.correct ? c.toUpperCase() : c).join('')
      : task.correct;
    inlineResult.innerHTML = `✗ Ошибка! Страйк сброшен. Правильный ответ: ${correctDisplay}`;
    document.body.className = '';
    const taskScreen = document.getElementById('task-screen');
    taskScreen.classList.remove('on-fire');
    document.getElementById('streak-display').classList.remove('fire-active');
  }

  updateEloDisplay();

  if (newRank !== prevRank && isCorrect) {
    setTimeout(() => {
      const overlay = document.createElement('div');
      overlay.className = 'rank-up-overlay';

      let sparksHTML = '';
      for (let i = 0; i < 30; i++) {
        const angle = (Math.PI * 2 * i) / 30;
        const dist = 100 + Math.random() * 150;
        const sx = Math.cos(angle) * dist;
        const sy = Math.sin(angle) * dist;
        const dur = 0.6 + Math.random() * 0.8;
        sparksHTML += `<div class="rank-up-spark" style="--sx:${sx}px;--sy:${sy}px;--dur:${dur}s;animation-delay:${0.3 + Math.random() * 0.3}s"></div>`;
      }

      overlay.innerHTML = `
        <div class="rank-up-card">
          <div class="rank-up-rays"></div>
          <div class="rank-up-particles">${sparksHTML}</div>
          <div class="rank-up-icon-wrap">
            <div class="rank-up-shine"></div>
            <div class="rank-up-icon">${newRank.icon}</div>
          </div>
          <div class="rank-up-title">RANK UP</div>
          <div class="rank-up-sub">${prevRank.name} → ${newRank.name}</div>
          <div class="rank-up-elo-gain">${elo} ELO</div>
        </div>`;

      overlay.onclick = () => overlay.remove();
      document.body.appendChild(overlay);
      spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 100);
      triggerLightning();

      if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);

      setTimeout(() => overlay.remove(), 4000);
    }, 600);
  }

  document.getElementById('checkBtn').classList.add('hidden');
  document.getElementById('nextBtn').classList.remove('hidden');

  const inp = document.getElementById('answerInput');
  if (inp) {
    inp.disabled = true;
    inp.focus();
  }
}

function nextTask() {
  document.getElementById('inlineResult').classList.add('hidden');
  document.getElementById('nextBtn').classList.add('hidden');
  document.getElementById('checkBtn').classList.remove('hidden');
  loadTask();
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();

  const nextBtn = document.getElementById('nextBtn');
  if (!nextBtn.classList.contains('hidden')) {
    nextTask();
    return;
  }

  const checkBtn = document.getElementById('checkBtn');
  if (!checkBtn.disabled && !checkBtn.classList.contains('hidden')) {
    checkAnswer();
  }
});
function updateStreakEffects() {
  document.body.className = '';
  const taskScreen = document.getElementById('task-screen');
  const streakDisplay = document.getElementById('streak-display');

  if (streak >= 20) {
    document.body.classList.add('streak-20');
    taskScreen.classList.add('on-fire');
    streakDisplay.classList.add('fire-active');
  } else if (streak >= 15) {
    document.body.classList.add('streak-15');
    taskScreen.classList.add('on-fire');
    streakDisplay.classList.add('fire-active');
  } else if (streak >= 10) {
    document.body.classList.add('streak-10');
    taskScreen.classList.add('on-fire');
    streakDisplay.classList.add('fire-active');
  } else if (streak >= 5) {
    document.body.classList.add('streak-5');
    streakDisplay.classList.add('fire-active');
  } else {
    taskScreen.classList.remove('on-fire');
    streakDisplay.classList.remove('fire-active');
  }
}

function spawnFireParticles(count = 15) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'fire-particle';
      p.style.left = (Math.random() * 100) + '%';
      p.style.setProperty('--duration', (1 + Math.random() * 1.5) + 's');
      p.style.width = (6 + Math.random() * 6) + 'px';
      p.style.height = p.style.width;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2500);
    }, i * 80);
  }
}

function triggerLightning() {
  const flash = document.createElement('div');
  flash.className = 'lightning-flash';
  flash.style.animation = 'lightningStrike 0.4s ease-out';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 400);

  if (navigator.vibrate) {
    navigator.vibrate([50, 30, 50, 30, 100]);
  }
}
initTopics();
