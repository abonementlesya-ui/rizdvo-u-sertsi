/* ============================================================
   «Там, де Різдво живе у серці» — логіка гри
   Літературні родзинки

   Як тут усе влаштовано (простими словами):
   1. LOCS  — шість локацій із завданнями. Тексти можна редагувати прямо тут.
   2. S     — «пам'ять» гри (відповіді, пройдені локації, музика). Зберігається у браузері.
   3. Бали не накопичуються окремо, а щоразу рахуються з відповідей,
      тому подвійне нарахування неможливе.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'rizdvo-u-sertsi-v1';          // назва запису у localStorage
  var IMG = 'assets/images/';
  var MUSIC_FILE = 'assets/music/christmas-ambient.mp3';
  var LETTERS = ['А', 'Б', 'В', 'Г'];
  var PTS = 10, PTS_FINAL = 30;

  // Лічильник проходжень (безкоштовний сервіс Abacus, без реєстрації) — той самий, що у грі «Різдвяна зоря».
  // Щоб вимкнути лічильник, замініть enabled:true на enabled:false.
  var COUNTER = { enabled: true, base: 'https://abacus.jasoncameron.dev', namespace: 'literaturni-rodzynky', key: 'rizdvo-u-sertsi' };
  var COUNTER_LS = 'rizdvo-u-sertsi-done';   // позначка «цей пристрій уже пораховано»

  /* ---------- емблеми шести символів (SVG) ---------- */
  var ICONS = {
    bell: '<svg viewBox="0 0 64 64"><path stroke="none" d="M32 6a4 4 0 0 0-4 4v2.300C20.500 14.200 16 21 16 29v11l-6 8v3h44v-3l-6-8V29c0-8-4.500-14.800-12-16.700V10a4 4 0 0 0-4-4zm-6 48a6 6 0 0 0 12 0z"/></svg>',
    wheat: '<svg viewBox="0 0 64 64"><path fill="none" stroke-width="3" stroke-linecap="round" d="M32 60V20"/><g stroke="none"><ellipse cx="32" cy="11" rx="4.500" ry="8"/><ellipse cx="23" cy="20" rx="4" ry="7.500" transform="rotate(-32 23 20)"/><ellipse cx="41" cy="20" rx="4" ry="7.500" transform="rotate(32 41 20)"/><ellipse cx="22" cy="31" rx="4" ry="7.500" transform="rotate(-36 22 31)"/><ellipse cx="42" cy="31" rx="4" ry="7.500" transform="rotate(36 42 31)"/><ellipse cx="22" cy="42" rx="4" ry="7.500" transform="rotate(-40 22 42)"/><ellipse cx="42" cy="42" rx="4" ry="7.500" transform="rotate(40 42 42)"/></g></svg>',
    ornament: '<svg viewBox="0 0 64 64"><path fill="none" stroke-width="2.500" d="M32 4v6"/><rect stroke="none" x="26" y="10" width="12" height="7" rx="2"/><circle fill="none" stroke-width="3" cx="32" cy="39" r="20"/><path stroke="none" d="M32 24l3.600 9.500 10.100.5-7.900 6.300 2.700 9.800L32 44.500 23.500 50.100l2.700-9.800-7.900-6.300 10.100-.5z"/></svg>',
    note: '<svg viewBox="0 0 64 64"><path stroke="none" d="M24 10v30.600A9 9 0 1 0 29 48.500V23.400l20-4.600v17.800A9 9 0 1 0 54 44.500V4z"/></svg>',
    goat: '<svg viewBox="0 0 64 64"><g stroke="none"><path d="M22 24h20l-3 24q-7 8-14 0z"/><path d="M25 23C23 11 14 5 6 9c7 1 11 7 12 15z"/><path d="M39 23C41 11 50 5 58 9c-7 1-11 7-12 15z"/><path d="M21 26L7 28l13 7z"/><path d="M43 26l14 2-13 7z"/><path d="M28 53l4 9 4-9z"/></g><circle cx="27" cy="33" r="2.200" fill="#22180a" stroke="none"/><circle cx="37" cy="33" r="2.200" fill="#22180a" stroke="none"/></svg>',
    star: '<svg viewBox="0 0 64 64"><path stroke="none" d="M32 1l4 22 12-9-9 12 24 6-24 6 9 12-12-9-4 22-4-22-12 9 9-12L1 32l24-6-9-12 12 9z"/></svg>'
  };

  /* ---------- локації та завдання ---------- */
  var LOCS = [
    {
      title: 'На порозі різдвяного дива', img: 'image03-house.jpg', icon: 'bell', symbol: 'Золотий дзвіночок',
      alt: 'Засніжена українська хата з вінком на дверях, ліхтарем і снопом колосся',
      theme: 'Різдво, Святвечір, українські традиції',
      short: 'Засніжена хата, ліхтар біля дверей і сніп колосся на порозі.',
      story: 'Стежка привела тебе до засніженої оселі. У вікнах тепло світиться, на дверях — вінок із вишитим рушником, а біля порога стоїть сніп колосся. Господарі вже виглядають першу зорю. Перш ніж увійти, пригадай, із чого починається Святвечір.',
      qs: [
        { q: 'Що традиційно ставили на покуті української оселі на Різдво?',
          o: ['Дідух', 'Парасольку', 'Капелюх', 'Кошик із яблуками'], c: 0,
          e: 'Дідух — символ урожаю, добробуту, пам’яті про предків і зв’язку поколінь.',
          h: 'Його роблять із колосся останнього снопа.' },
        { q: 'Скільки страв традиційно готують на Святвечір?',
          o: ['7', '9', '12', '15'], c: 2,
          e: 'За поширеною українською традицією на Святвечір готують дванадцять пісних страв. У різних регіонах звичаї можуть відрізнятися.',
          h: 'Стільки ж місяців у році.' },
        { q: 'Яка небесна прикмета сповіщала родині, що час сідати до Святої вечері?',
          o: ['Повний місяць', 'Перший сніг', 'Північне сяйво', 'Перша зоря на небі'], c: 3,
          e: 'За звичаєм до Святої вечері сідали тоді, коли на небі з’являлася перша зоря — на згадку про Вифлеємську.',
          h: 'Діти виглядали її у вікно ще звечора.' }
      ]
    },
    {
      title: 'Таємниці бабусиної світлиці', img: 'image04-svitlytsia.jpg', icon: 'wheat', symbol: 'Золотий колосок',
      alt: 'Світлиця з дідухом, солом’яним павуком, вишитими рушниками та свічками',
      theme: 'Різдвяні прикраси, народні символи, українська оселя',
      short: 'Дідух на покуті, солом’яний павук під стелею та вишиті рушники.',
      story: 'У світлиці пахне сіном і воском. На столі золотіє дідух, під стелею ледь колишеться солом’яна прикраса, а вишиті рушники бережуть родинні історії. Кожна річ тут щось означає — роздивися уважно.',
      qs: [
        { q: 'Що символізує дідух?',
          o: ['Лише прикрасу оселі', 'Урожай, добробут і пам’ять про предків', 'Початок весни', 'Перемогу над зимою'], c: 1,
          e: 'Дідух пов’язує родину з землею, врожаєм і традиціями предків.',
          h: 'Прислухайся до самого слова: у ньому чути «дід» і «дух».' },
        { q: 'Що називають солом’яним павуком?',
          o: ['Різдвяну страву', 'Підвісну геометричну прикрасу із соломи', 'Дитячу іграшку з дерева', 'Обрядову маску'], c: 1,
          e: 'Солом’яний павук — традиційна українська підвісна прикраса, що створюється з соломинок і геометричних конструкцій.',
          h: 'Поглянь на ілюстрацію: він висить під стелею і ледь обертається від тепла.' }
      ]
    },
    {
      title: 'Смак Різдва на родинному столі', img: 'image05-table.jpg', icon: 'ornament', symbol: 'Золота різдвяна прикраса-зірка',
      alt: 'Святвечірній стіл із кутею, узваром, варениками та пампушками',
      theme: 'Святвечірні страви та родинні традиції',
      short: 'Кутя, узвар, вареники й пампушки на вишитій скатертині.',
      story: 'Стіл застелено вишитою скатертиною, горить свічка. Посередині — миска з кутею, поруч глечик узвару, вареники та пампушки. За цим столом збирається вся родина — і ті, хто поруч, і ті, кого згадують.',
      qs: [
        { q: 'Яка страва вважається головною на Святвечір?',
          o: ['Кутя', 'Борщ із м’ясом', 'Омлет', 'Торт'], c: 0,
          e: 'Кутя — обрядова страва, що символізує достаток, єдність родини та пам’ять про предків.',
          h: 'Її готують із пшениці, маку, меду та горіхів.' },
        { q: 'Що традиційно п’ють на Святвечір замість алкогольних напоїв у пісній трапезі?',
          o: ['Узвар', 'Какао', 'Каву', 'Лимонад'], c: 0,
          e: 'Узвар — традиційний напій із сушених фруктів, який часто готують до Святвечора.',
          h: 'Його варять із сушених яблук, груш і слив.' },
        { q: 'Що означає традиція залишати місце для гостей або душ померлих родичів?',
          o: ['Щоб прикрасити стіл', 'Символ гостинності та пам’яті про предків', 'Щоб зберегти їжу', 'Це сучасна традиція'], c: 1,
          e: 'У народних звичаях святкова трапеза пов’язувалася з гостинністю, пам’яттю про предків і родинною єдністю.',
          h: 'Цього вечора за столом згадують усіх, кого люблять.' }
      ]
    },
    {
      title: 'Коли оживають різдвяні пісні', img: 'image06-carolers.jpg', icon: 'note', symbol: 'Золота музична нота',
      alt: 'Колядники у вишитому вбранні з різдвяною звіздою та бубном',
      theme: 'Колядки, звізда, колядування',
      short: 'Гурт колядників зі звіздою йде від хати до хати.',
      story: 'З вулиці лине спів. Гурт колядників зі світлою звіздою йде від хати до хати й бажає господарям добра та достатку. Дзвенить бубон, під ногами рипить сніг — приєднуйся до гурту!',
      qs: [
        { q: 'Що несуть колядники під час традиційного колядування?',
          o: ['Різдвяну звізду', 'Парасольку', 'Квітковий букет', 'Великий годинник'], c: 0,
          e: 'Різдвяна звізда символізує Вифлеємську зорю, яка сповістила про народження Христа.',
          h: 'Вона сяє на високій жердині над головами гурту.' },
        { q: 'Що таке колядка?',
          o: ['Весняна пісня', 'Різдвяна обрядова пісня', 'Народна казка', 'Весільний танець'], c: 1,
          e: 'Колядки — традиційні різдвяні пісні, що несуть побажання добра, миру та достатку.',
          h: 'Її співають саме на Різдво, вітаючи господарів.' },
        { q: 'Яка українська щедрівка в обробці Миколи Леонтовича відома у світі як «Carol of the Bells»?',
          o: ['«Нова радість стала»', '«Небо і земля»', '«Щедрик»', '«Добрий вечір тобі, пане господарю»'], c: 2,
          e: '«Щедрик» — давня щедрівка, яку опрацював для хору композитор Микола Леонтович. Її мелодію знають у всьому світі під назвою «Carol of the Bells».',
          h: 'У ній співається про ластівочку, що прилетіла до господаря.' }
      ]
    },
    {
      title: 'Зимові витівки та давні обряди', img: 'image07-goat.jpg', icon: 'goat', symbol: 'Золотий символ Кози',
      alt: 'Маланкування: ряджені з обрядовою Козою, бубном і звіздою',
      theme: 'Маланка, Коза, народні обрядові дійства',
      short: 'Ряджені водять Козу, дзвенять дзвіночки, гримить бубон.',
      story: 'Село гомонить: іде Маланка! Ряджені в кожухах і масках водять уквітчану Козу, дзвенять дзвіночки, гримить бубон. Де Коза ходить — там, кажуть, жито родить.',
      qs: [
        { q: 'Який персонаж традиційно бере участь в українському обряді водіння Кози?',
          o: ['Коза', 'Русалка', 'Лісовик', 'Водяник'], c: 0,
          e: 'Обрядова Коза символізує життєву силу, родючість, достаток і побажання щасливого року.',
          h: 'Відповідь захована в самій назві обряду.' },
        { q: 'Що часто супроводжує традиційні маланкування?',
          o: ['Маски, переодягання, музика та жартівливі сценки', 'Лише читання книг', 'Тихе церковне богослужіння', 'Збирання грибів'], c: 0,
          e: 'Маланка — народне обрядове дійство з перевдяганнями, персонажами, музикою та веселими сценками.',
          h: 'Поглянь на ілюстрацію — тиші тут точно немає.' }
      ]
    },
    {
      title: 'Зоря, що єднає покоління', img: 'image08-star.jpg', icon: 'star', symbol: 'Золота Вифлеємська зоря',
      alt: 'Різдвяна зоря над засніженим українським селом і церквою',
      theme: 'Різдвяна зоря, духовність, традиції та родинна пам’ять',
      short: 'Тиха ніч, засніжене село і яскрава зоря над церквою.',
      story: 'Спів стих, і над селом запала урочиста тиша. Сніг іскриться під ліхтарем, а над банями церкви сяє зоря — та сама, що вела тебе всю дорогу. Залишився останній крок.',
      qs: [
        { q: 'Що символізує Вифлеємська зоря в різдвяній традиції?',
          o: ['Шлях до місця народження Ісуса', 'Початок весни', 'Символ урожаю', 'Символ літа'], c: 0,
          e: 'У християнській традиції Вифлеємська зоря вказувала шлях до місця народження Ісуса Христа.',
          h: 'За нею йшли мудреці зі Сходу.' },
        { q: 'Що найкраще передає сенс українського Різдва?',
          o: ['Лише подарунки', 'Родинна єдність, традиції, духовність і добрі побажання', 'Лише святковий стіл', 'Лише прикраси'], c: 1,
          e: 'Різдво — це свято родинної єдності, духовності, пам’яті, добра й надії.',
          h: 'Зверни увагу на слово «лише» у варіантах.' }
      ]
    }
  ];

  var FINAL = {
    o: ['Родинна пам’ять і любов', 'Золота монета', 'Святкова прикраса', 'Подарункова коробка'], c: 0,
    e: 'Справжній скарб Різдва — родинна пам’ять і любов, що єднають покоління.'
  };

  var RANKS = [
    [60, 'Ти лише починаєш відкривати різдвяні таємниці.'],
    [110, 'Ти справжній дослідник українських традицій!'],
    [150, 'Ти чудово знаєш українське Різдво!'],
    [180, 'Ти хранитель різдвяного дива!']
  ];

  var TOTAL_Q = LOCS.reduce(function (n, L) { return n + L.qs.length; }, 0);   // 15
  var MAX = TOTAL_Q * PTS + PTS_FINAL;                                         // 180

  /* ---------- стан гри та збереження ---------- */
  function fresh() {
    return { started: false, screen: 'start', loc: 0, q: 0, answers: {}, done: [], final: null, chest: false, music: true, volume: 0.5 };
  }
  function load() {
    var s = fresh();
    try {
      var r = JSON.parse(localStorage.getItem(KEY));
      if (r && typeof r === 'object') {
        Object.keys(s).forEach(function (k) { if (typeof r[k] === typeof s[k] || (k === 'final' && typeof r[k] === 'number')) s[k] = r[k]; });
        if (!Array.isArray(s.done)) s.done = [];
        s.done = s.done.filter(function (n, i, a) { return n >= 0 && n < LOCS.length && a.indexOf(n) === i; });
        if (!s.answers || Array.isArray(s.answers)) s.answers = {};
      }
    } catch (e) { /* сховище недоступне — граємо без збереження */ }
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var S = load();

  function isRight(li, qi) { return S.answers[li + '-' + qi] === LOCS[li].qs[qi].c; }
  function rightCount() {
    var n = 0;
    LOCS.forEach(function (L, li) { L.qs.forEach(function (_, qi) { if (isRight(li, qi)) n++; }); });
    return n;
  }
  function score() { return rightCount() * PTS + (S.final === FINAL.c ? PTS_FINAL : 0); }
  function answeredCount() { return Object.keys(S.answers).length + (S.final !== null ? 1 : 0); }
  function unlocked(li) { return li === 0 || S.done.indexOf(li - 1) !== -1; }
  function isDone(li) { return S.done.indexOf(li) !== -1; }
  function allDone() { return S.done.length === LOCS.length; }
  function rank() { var sc = score(); for (var i = 0; i < RANKS.length; i++) if (sc <= RANKS[i][0]) return RANKS[i][1]; return RANKS[RANKS.length - 1][1]; }

  /* ---------- дрібні помічники ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function medal(li, got, extra) { return '<div class="medal ' + (got ? 'got ' : '') + (extra || '') + '">' + ICONS[LOCS[li].icon] + '</div>'; }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toastTimer;
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- тло ---------- */
  var bgLayers = document.querySelectorAll('.bg-layer'), bgIdx = 0, bgCur = '';
  function setBg(file, clear) {
    $('bg').className = clear || '';
    if (file === bgCur) return;
    bgCur = file;
    bgLayers[bgIdx].classList.remove('on');
    bgIdx = 1 - bgIdx;
    bgLayers[bgIdx].style.backgroundImage = 'url("' + IMG + file + '")';
    bgLayers[bgIdx].classList.add('on');
  }

  /* ---------- перехід між екранами ---------- */
  var fx = {};   // одноразові позначки для анімацій (не зберігаються)

  function go(screen, loc, q) {
    // захист від помилкових переходів
    if (screen === 'intro' || screen === 'quiz' || screen === 'symbol') {
      if (typeof loc !== 'number') loc = S.loc;
      if (loc < 0 || loc >= LOCS.length || !unlocked(loc)) screen = 'map';
      else if (screen === 'symbol' && !isDone(loc)) screen = 'intro';
    }
    if (screen === 'card' && !S.chest) screen = 'finale';
    if (screen === 'finale' && S.final === null) screen = 'chest';
    if (screen === 'chest' && !allDone()) screen = 'map';
    if (screen !== 'start') S.started = true;

    S.screen = screen;
    if (typeof loc === 'number') S.loc = loc;
    if (typeof q === 'number') S.q = q;
    save();
    render();
  }

  function render() {
    var scr = S.screen;
    document.querySelectorAll('.screen').forEach(function (el) { el.classList.toggle('active', el.dataset.screen === scr); });
    $('topbar').hidden = scr === 'start';
    $('btnMap').hidden = scr === 'map' || scr === 'letter';
    $('soundPanel').hidden = true; $('btnSound').setAttribute('aria-expanded', 'false');
    $('hudScore').textContent = score();
    $('hudSymbols').textContent = S.done.length;
    ({ start: rStart, letter: rLetter, map: rMap, intro: rIntro, quiz: rQuiz, symbol: rSymbol, chest: rChest, finale: rFinale, card: rCard }[scr])();
    fx = {};
    window.scrollTo(0, 0);
  }

  /* ---------- стартовий екран і лист ---------- */
  function rStart() {
    setBg('image01-cover.jpg');
    var cont = S.started;
    $('btnStart').textContent = cont ? 'Продовжити мандрівку' : 'Розпочати мандрівку';
    $('btnStartReset').hidden = !cont;
    $('startNote').hidden = !cont;
    if (cont) $('startNote').textContent = 'Твій прогрес збережено: ' + S.done.length + ' із 6 локацій, ' + score() + ' балів.';
  }
  function rLetter() { setBg('image02-letter.jpg'); }

  /* ---------- карта ---------- */
  function rMap() {
    setBg('image12-winter-map.jpg', 'soft');
    var next = -1;
    $('route').innerHTML = LOCS.map(function (L, i) {
      var done = isDone(i), open = unlocked(i), cls = done ? 'done' : open ? 'open' : 'locked';
      if (open && !done && next < 0) next = i;
      var status = done ? 'Пройдено' : open ? 'Доступна' : 'Закрита';
      var btn = done ? '<button class="btn btn-ghost btn-small" data-loc="' + i + '" type="button">Переглянути</button>'
        : open ? '<button class="btn btn-gold" data-loc="' + i + '" type="button">Увійти</button>'
        : '<button class="btn btn-small" type="button" disabled>Спершу пройди локацію ' + i + '</button>';
      return '<li class="node ' + cls + '">' + medal(i, done || open) +
        '<span class="num">Локація ' + (i + 1) + '</span><h3>' + esc(L.title) + '</h3>' +
        '<span class="status">' + status + '</span><p>' + esc(L.short) + '</p>' + btn + '</li>';
    }).join('');

    var st, chest = '';
    if (!allDone()) {
      st = 'Локації відкриваються одна за одною. Зібрано символів: ' + S.done.length + ' із 6.';
    } else if (S.final === null) {
      st = 'Усі шість символів зібрано! Різдвяна скриня чекає на тебе.';
      chest = '<div class="panel"><p class="eyebrow">Фінал мандрівки</p><h3>Різдвяна скриня</h3><button class="btn btn-gold" data-go="chest" type="button">До різдвяної скрині</button></div>';
    } else {
      st = 'Мандрівку завершено. Можна переглянути локації або повернутися до скарбу.';
      chest = '<div class="panel"><p class="eyebrow">Скарб відкрито</p><h3>Різдвяна скриня</h3><button class="btn btn-gold" data-go="' + (S.chest ? 'card' : 'chest') + '" type="button">' + (S.chest ? 'До різдвяного привітання' : 'До різдвяної скрині') + '</button></div>';
    }
    $('mapStatus').textContent = st;
    $('chestNode').innerHTML = chest;
  }

  /* ---------- вступ до локації ---------- */
  function rIntro() {
    var L = LOCS[S.loc];
    setBg(L.img);
    $('introImg').src = IMG + L.img; $('introImg').alt = L.alt;
    $('introNum').textContent = 'Локація ' + (S.loc + 1) + ' із 6';
    $('introTitle').textContent = L.title;
    $('introTheme').textContent = L.theme;
    $('introStory').textContent = L.story;
    $('introMeta').textContent = 'Завдань: ' + L.qs.length + ' · Символ локації: ' + L.symbol.toLowerCase();
    $('btnIntroGo').textContent = isDone(S.loc) ? 'Переглянути завдання' : 'Розпочати завдання';
  }

  /* ---------- завдання ---------- */
  function optionsHtml(opts) {
    return opts.map(function (t, i) {
      return '<button class="opt" type="button" data-i="' + i + '"><span class="let">' + LETTERS[i] + '</span><span>' + esc(t) + '</span></button>';
    }).join('');
  }
  function markOptions(box, chosen, correct) {
    box.querySelectorAll('.opt').forEach(function (b, i) {
      b.disabled = true;
      if (i === correct) b.classList.add('right'); else if (i === chosen) b.classList.add('wrong');
    });
  }
  function feedbackHtml(ok, opts, correct, expl, pts) {
    return '<span class="pts">' + (ok ? '+' + pts + ' балів' : '0 балів') + '</span>' +
      '<strong>' + (ok ? 'Чудово! Ти відкрив ще одну різдвяну таємницю!' : 'Не засмучуйся! Різдвяна мудрість відкривається тим, хто шукає.') + '</strong>' +
      '<p><b>Правильна відповідь:</b> ' + LETTERS[correct] + '. ' + esc(opts[correct]) + '</p><p>' + esc(expl) + '</p>';
  }

  function rQuiz() {
    var li = S.loc, L = LOCS[li];
    if (S.q < 0 || S.q >= L.qs.length) S.q = 0;
    var qi = S.q, Q = L.qs[qi], key = li + '-' + qi;
    var before = 0; for (var i = 0; i < li; i++) before += LOCS[i].qs.length;

    setBg(L.img);
    $('quizImg').src = IMG + L.img; $('quizImg').alt = L.alt;
    $('quizLoc').textContent = 'Локація ' + (li + 1) + ' · ' + L.title;
    $('quizNum').textContent = 'Завдання ' + (before + qi + 1) + ' з ' + TOTAL_Q;
    $('quizBar').style.width = (answeredCount() / (TOTAL_Q + 1) * 100) + '%';
    $('quizBarWrap').setAttribute('aria-valuenow', answeredCount());
    $('quizQ').textContent = Q.q;
    $('quizOpts').innerHTML = optionsHtml(Q.o);
    $('quizHint').textContent = Q.h; $('quizHint').hidden = true;

    var answered = Object.prototype.hasOwnProperty.call(S.answers, key);
    $('btnHint').hidden = answered;
    $('quizFb').hidden = !answered;
    $('btnNext').hidden = !answered;
    if (answered) showQuizResult(li, qi);
  }

  function showQuizResult(li, qi) {
    var Q = LOCS[li].qs[qi], chosen = S.answers[li + '-' + qi], ok = chosen === Q.c;
    markOptions($('quizOpts'), chosen, Q.c);
    var fb = $('quizFb');
    fb.className = 'feedback' + (ok ? '' : ' bad');
    fb.innerHTML = feedbackHtml(ok, Q.o, Q.c, Q.e, PTS);
    fb.hidden = false;
    $('btnHint').hidden = true; $('quizHint').hidden = true;
    var last = qi === LOCS[li].qs.length - 1;
    $('btnNext').textContent = !last ? 'Наступне завдання' : isDone(li) ? 'Повернутися на карту' : 'Отримати символ локації';
    $('btnNext').hidden = false;
    $('hudScore').textContent = score();
    $('quizBar').style.width = (answeredCount() / (TOTAL_Q + 1) * 100) + '%';
  }

  function answerQuiz(i) {
    var key = S.loc + '-' + S.q;
    if (Object.prototype.hasOwnProperty.call(S.answers, key)) return;   // кожне завдання оцінюється один раз
    if (i < 0 || i > 3) return;
    S.answers[key] = i;
    save();
    showQuizResult(S.loc, S.q);
    $('btnNext').focus({ preventScroll: true });
    $('quizFb').scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function nextQuiz() {
    var li = S.loc, L = LOCS[li];
    if (!Object.prototype.hasOwnProperty.call(S.answers, li + '-' + S.q)) return;
    if (S.q < L.qs.length - 1) { go('quiz', li, S.q + 1); return; }
    if (isDone(li)) { go('map'); return; }
    S.done.push(li);          // символ відкривається лише один раз
    fx.newSymbol = true;
    go('symbol', li);
  }

  /* ---------- символ локації ---------- */
  function rSymbol() {
    var li = S.loc, L = LOCS[li], isNew = !!fx.newSymbol;
    setBg('image13-interior.jpg', 'clear');
    var right = 0; L.qs.forEach(function (_, qi) { if (isRight(li, qi)) right++; });
    $('symEyebrow').textContent = 'Локацію ' + (li + 1) + ' пройдено';
    $('symMedal').outerHTML = medal(li, true, 'big' + (isNew ? ' reveal' : '')).replace('<div ', '<div id="symMedal" ');
    $('symName').textContent = L.symbol;
    $('symText').textContent = (isNew ? 'Ти здобув символ локації «' : 'Символ локації «') + L.title + '». ' +
      (allDone() ? 'Усі шість символів зібрано — шлях до скрині відкрито!' : 'У колекції вже ' + S.done.length + ' із 6 символів.');
    $('symScore').textContent = 'Правильних відповідей у локації: ' + right + ' із ' + L.qs.length + ' · Усього балів: ' + score();
    $('btnSymNext').textContent = allDone() && S.final === null ? 'До різдвяної скрині' : 'Повернутися на карту';
  }

  /* ---------- фінальна загадка ---------- */
  function rChest() {
    setBg('image09-chest-closed.jpg');
    $('chestOpts').innerHTML = optionsHtml(FINAL.o);
    var answered = S.final !== null;
    $('chestFb').hidden = !answered; $('btnOpenChest').hidden = !answered;
    if (answered) showChestResult();
  }
  function showChestResult() {
    var ok = S.final === FINAL.c, fb = $('chestFb');
    markOptions($('chestOpts'), S.final, FINAL.c);
    fb.className = 'feedback' + (ok ? '' : ' bad');
    fb.innerHTML = feedbackHtml(ok, FINAL.o, FINAL.c, FINAL.e + ' Замок клацнув — скриня готова відчинитися.', PTS_FINAL);
    fb.hidden = false; $('btnOpenChest').hidden = false;
    $('hudScore').textContent = score();
  }
  function answerChest(i) {
    if (S.final !== null || i < 0 || i > 3) return;
    S.final = i; save();
    showChestResult();
    $('btnOpenChest').focus({ preventScroll: true });
    $('chestFb').scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ---------- фінал: скриня відкривається ---------- */
  function rFinale() {
    setBg('image10-chest-open.jpg');
    var animate = !!fx.openChest && !reduceMotion;
    var stage = $('chestStage'), wrap = stage.parentNode;
    stage.classList.remove('opening', 'opened'); wrap.classList.remove('animate');
    void stage.offsetWidth;                                  // перезапуск анімації
    stage.classList.add('opened');
    if (animate) { stage.classList.add('opening'); wrap.classList.add('animate'); }
    $('finaleSymbols').innerHTML = LOCS.map(function (_, i) { return medal(i, true).replace('<div ', '<div style="--i:' + i + '" '); }).join('');
    [].forEach.call($('finaleText').children, function (el, n) { el.style.setProperty('--n', n); });

    var sp = $('sparks'); sp.innerHTML = '';
    if (!reduceMotion) {
      var n = window.innerWidth < 700 ? 18 : 34, html = '';
      for (var i = 0; i < n; i++) {
        html += '<i style="--x:' + (25 + Math.random() * 45).toFixed(1) + '%;--s:' + (4 + Math.random() * 7).toFixed(1) + 'px;--dx:' + ((Math.random() - 0.5) * 260).toFixed(0) +
          'px;--dy:' + (-(80 + Math.random() * 260)).toFixed(0) + 'px;--d:' + (2.6 + Math.random() * 2.6).toFixed(2) + 's;--t:' + ((animate ? 1.4 : 0) + Math.random() * 3).toFixed(2) + 's"></i>';
      }
      sp.innerHTML = html;
    }
  }

  /* ---------- листівка та результат ---------- */
  function rCard() {
    setBg('image11-greeting.jpg');
    var right = rightCount() + (S.final === FINAL.c ? 1 : 0);
    $('result').innerHTML = '<div class="rank">' + esc(rank()) + '</div><dl>' +
      '<dt>Загальна кількість балів</dt><dd>' + score() + ' із ' + MAX + '</dd>' +
      '<dt>Правильних відповідей</dt><dd>' + right + ' із ' + (TOTAL_Q + 1) + '</dd>' +
      '<dt>Пройдено локацій</dt><dd>' + S.done.length + ' із ' + LOCS.length + '</dd>' +
      '<dt>Зібрано символів</dt><dd>' + S.done.length + ' із ' + LOCS.length + '</dd></dl>' +
      '<div class="mini">' + LOCS.map(function (_, i) { return medal(i, isDone(i)); }).join('') + '</div>';
  }

  function share() {
    var text = 'Я пройшов(-ла) різдвяну мандрівку «Там, де Різдво живе у серці» від «Літературних родзинок»! ' +
      'Мій результат: ' + score() + ' із ' + MAX + ' балів. ' + rank();
    var url = /^https?:/.test(location.protocol) ? location.href.split('#')[0] : '';
    var data = { title: 'Там, де Різдво живе у серці', text: text };
    if (url) data.url = url;
    if (navigator.share) {
      navigator.share(data).catch(function (e) { if (!e || e.name !== 'AbortError') copy(text + (url ? ' ' + url : '')); });
    } else copy(text + (url ? ' ' + url : ''));
  }
  function copy(text) {
    function ok() { toast('Результат скопійовано. Встав його у допис або повідомлення.'); }
    function legacy() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      var done = false; try { done = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (done) ok(); else showModal('<h2 id="modalTitle">Твій результат</h2><p>' + esc(text) + '</p><div class="actions"><button class="btn btn-gold" data-close type="button">Закрити</button></div>');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, legacy); else legacy();
  }

  /* ---------- модальні вікна ---------- */
  var modalOk = null, lastFocus = null;
  function showModal(html, onOk) {
    lastFocus = document.activeElement;
    modalOk = onOk || null;
    $('modalBody').innerHTML = html;
    $('modal').hidden = false;
    var b = $('modal').querySelector('button'); if (b) b.focus();
  }
  function closeModal() { $('modal').hidden = true; modalOk = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  function showCollection() {
    showModal('<div class="coll-img"><img src="' + IMG + 'image14-symbols.jpg" alt="Святкова композиція: книга «Різдвяні традиції України», дідух, кутя, зірка та солом’яний янгол"></div>' +
      '<p class="eyebrow">Колекція символів</p><h2 id="modalTitle">Зібрано ' + S.done.length + ' із 6</h2>' +
      '<div class="coll-grid">' + LOCS.map(function (L, i) {
        var got = isDone(i);
        return '<figure class="' + (got ? '' : 'no') + '">' + medal(i, got) + '<figcaption>' + (got ? esc(L.symbol) : 'Ще не відкрито') + '</figcaption></figure>';
      }).join('') + '</div><div class="actions"><button class="btn btn-gold" data-close type="button">Закрити</button></div>');
  }

  function confirmReset(after) {
    showModal('<div class="ornament"></div><h2 id="modalTitle">Почати спочатку?</h2>' +
      '<p>Увесь прогрес буде стерто: відповіді, бали та зібрані символи. Цю дію не можна скасувати.</p>' +
      '<div class="actions"><button class="btn btn-ghost" data-close type="button">Ні, продовжити гру</button>' +
      '<button class="btn btn-gold" data-ok type="button">Так, почати спочатку</button></div>', function () {
      var music = S.music, vol = S.volume;
      S = fresh(); S.music = music; S.volume = vol;       // налаштування звуку залишаються
      save();
      go(after || 'start');
    });
  }

  /* ---------- лічильник проходжень ---------- */
  var countValue = 0;
  function counter(action) {
    if (!COUNTER.enabled || !window.fetch) return Promise.reject('off');
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    return fetch(COUNTER.base + '/' + action + '/' + encodeURIComponent(COUNTER.namespace) + '/' + encodeURIComponent(COUNTER.key), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw r.status; return r.json(); })
      .then(function (j) { var v = parseInt(j.value, 10); if (isNaN(v)) throw 'bad'; return v; });
  }
  function showCount(v) {
    if (v > countValue) countValue = v;
    if (countValue < 1) return;
    var txt = String(countValue).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    ['count1', 'count2'].forEach(function (id) { $(id).querySelector('b').textContent = txt; $(id).hidden = false; });
  }
  function finishCounter() {          // кожен пристрій рахується один раз, навіть якщо гру пройдено повторно
    var done = false; try { done = !!localStorage.getItem(COUNTER_LS); } catch (e) {}
    counter(done ? 'get' : 'hit').then(function (v) {
      try { localStorage.setItem(COUNTER_LS, '1'); } catch (e) {}
      showCount(v);
    }).catch(function (e) { if (window.console) console.warn('Лічильник недоступний:', e); });
  }

  /* ---------- музика ---------- */
  var audio = null, fileBroken = false, synth = null;

  function musicUi() {
    var on = S.music;
    $('btnMusicToggle').textContent = on ? 'Вимкнути музику' : 'Увімкнути музику';
    $('btnSound').classList.toggle('playing', on);
    $('btnSound').title = on ? 'Музика грає' : 'Музику вимкнено';
    $('soundLbl').textContent = on ? 'Музика: увімк.' : 'Музика: вимк.';
    $('volume').value = Math.round(S.volume * 100);
  }
  function musicStart() {            // викликається лише після натискання користувача
    if (!S.music) return;
    if (fileBroken) { synthStart(); return; }
    if (!audio) {
      audio = new Audio(MUSIC_FILE);
      audio.loop = true;
      audio.addEventListener('error', function () { fileBroken = true; if (S.music) synthStart(); });
    }
    audio.volume = S.volume;
    var p = audio.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotSupportedError') { fileBroken = true; synthStart(); } });
  }
  function musicStop() { if (audio) audio.pause(); synthStop(); }
  function setMusic(on) { S.music = on; save(); musicUi(); if (on) musicStart(); else musicStop(); }
  function setVolume(v) { S.volume = v; save(); if (audio) audio.volume = v; if (synth) synth.master.gain.value = v * 0.5; }

  // Резервний супровід: якщо mp3-файл відсутній, тиху мелодію створює сам браузер (Web Audio API).
  function synthStart() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || (synth && synth.timer)) return;
    if (!synth) { var ctx = new AC(); synth = { ctx: ctx, master: ctx.createGain() }; synth.master.connect(ctx.destination); }
    synth.master.gain.value = S.volume * 0.5;
    if (synth.ctx.state === 'suspended') synth.ctx.resume();
    var scale = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99, 880];   // ре-мінорна пентатоніка
    function tone(freq, dur, vol, type) {
      var c = synth.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (dur > 6 ? 3 : 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(synth.master); o.start(t); o.stop(t + dur + 0.1);
    }
    function step() {
      tone(scale[Math.floor(Math.random() * scale.length)] * (Math.random() < 0.4 ? 2 : 1), 4, 0.10);
      if (Math.random() < 0.35) tone([73.42, 87.31, 110][Math.floor(Math.random() * 3)] * 2, 9, 0.07);
      synth.timer = setTimeout(step, 1800 + Math.random() * 2600);
    }
    step();
  }
  function synthStop() { if (synth && synth.timer) { clearTimeout(synth.timer); synth.timer = null; } }

  /* ---------- сніг ---------- */
  (function snow() {
    if (reduceMotion) return;
    var cv = $('snow'), ctx = cv.getContext('2d'), flakes = [], w, h, raf = null;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = w < 700 ? 28 : w < 1100 ? 55 : 85;          // на смартфонах сніжинок менше
      while (flakes.length < n) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.7, p: Math.random() * 6.28 });
      flakes.length = n;
    }
    function tick(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v; f.x += Math.sin(t / 1800 + f.p) * 0.3;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.globalAlpha = 0.35 + f.r / 5;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = null; } else if (!raf) raf = requestAnimationFrame(tick);
    });
    resize(); raf = requestAnimationFrame(tick);
  })();

  /* ---------- обробники натискань ---------- */
  $('btnStart').addEventListener('click', function () {
    musicStart();
    var target = S.started && S.screen !== 'start' ? S.screen : (S.started ? (answeredCount() ? 'map' : 'letter') : 'letter');
    go(target);
  });
  $('btnStartReset').addEventListener('click', function () { confirmReset('start'); });
  $('btnLetter').addEventListener('click', function () { go('map'); });
  $('btnIntroGo').addEventListener('click', function () {
    var L = LOCS[S.loc], q = 0;
    for (var i = 0; i < L.qs.length; i++) if (!Object.prototype.hasOwnProperty.call(S.answers, S.loc + '-' + i)) { q = i; break; }
    go('quiz', S.loc, q);
  });
  $('btnHint').addEventListener('click', function () { $('quizHint').hidden = !$('quizHint').hidden; });
  $('btnNext').addEventListener('click', nextQuiz);
  $('quizOpts').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b && !b.disabled) answerQuiz(+b.dataset.i); });
  $('chestOpts').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b && !b.disabled) answerChest(+b.dataset.i); });
  $('btnSymNext').addEventListener('click', function () { go(allDone() && S.final === null ? 'chest' : 'map'); });
  $('btnOpenChest').addEventListener('click', function () {
    if (S.final === null) return;
    var first = !S.chest; S.chest = true;
    finishCounter();
    fx.openChest = first;
    go('finale');
  });
  $('btnGreeting').addEventListener('click', function () { go('card'); });
  $('btnShare').addEventListener('click', share);
  $('btnAgain').addEventListener('click', function () { confirmReset('letter'); });
  $('btnHome').addEventListener('click', function () { var keep = S.screen; go('start'); S.screen = keep; save(); });
  $('btnMap').addEventListener('click', function () { go('map'); });
  $('btnCollection').addEventListener('click', showCollection);
  $('btnRestart').addEventListener('click', function () { confirmReset('start'); });
  $('btnSound').addEventListener('click', function (e) {
    e.stopPropagation();
    var p = $('soundPanel'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', String(!p.hidden));
  });
  $('soundPanel').addEventListener('click', function (e) { e.stopPropagation(); });
  $('btnMusicToggle').addEventListener('click', function () { setMusic(!S.music); });
  $('volume').addEventListener('input', function () { setVolume(this.value / 100); });

  document.addEventListener('click', function (e) {
    $('soundPanel').hidden = true; $('btnSound').setAttribute('aria-expanded', 'false');
    var t = e.target.closest('[data-loc],[data-go],[data-close],[data-ok]');
    if (!t) { if (e.target === $('modal')) closeModal(); return; }
    if (t.dataset.loc !== undefined) go('intro', +t.dataset.loc);
    else if (t.dataset.go) go(t.dataset.go);
    else if (t.dataset.ok !== undefined) { var f = modalOk; closeModal(); if (f) f(); }
    else closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('modal').hidden) closeModal(); $('soundPanel').hidden = true; }
  });

  /* ---------- запуск ---------- */
  // Після перезавантаження сторінки завжди показуємо стартовий екран із кнопкою «Продовжити мандрівку»:
  // браузер дозволяє вмикати музику лише після натискання, а збережений екран відкриється одразу після нього.
  counter('get').then(showCount).catch(function () {});

  musicUi();
  var saved = S.screen;
  S.screen = 'start';
  render();
  S.screen = saved;

  // Маленьке вбудоване вікно (наприклад, Google Sites на телефоні): показуємо кнопку «Відкрити гру».
  (function () {
    var emb = false; try { emb = window.self !== window.top; } catch (e) { emb = true; }
    if (!emb) return;
    $('launchBtn').href = location.href;
    function chk() {
      var small = window.innerHeight < 430 || window.innerWidth < 430;
      document.body.classList.toggle('launcher', small && document.querySelector('[data-screen=start]').classList.contains('active'));
    }
    chk(); window.addEventListener('resize', chk);
  })();
})();
