// --- Разбивка текста на буквы (для анимации) ---
function splitLetters(el) {
    const nodes = Array.from(el.childNodes);
    el.innerHTML = '';
    const letters = [];
    nodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
            node.classList.add('ltr');       // напр. span.amp — анимируем как одну единицу
            el.appendChild(node);
            letters.push(node);
            return;
        }
        for (const ch of node.textContent) {
            if (ch === ' ') { el.appendChild(document.createTextNode(' ')); continue; }
            const s = document.createElement('span');
            s.className = 'ltr';
            s.textContent = ch;
            el.appendChild(s);
            letters.push(s);
        }
    });
    return letters;
}

// Обложка: буквы имён + запуск анимации при загрузке
(function () {
    const names = document.querySelector('.cover__names[data-letters]');
    if (names) {
        const letters = splitLetters(names);
        letters.forEach((l, i) => { l.style.animationDelay = (0.5 + i * 0.06) + 's'; });
    }
    // заголовки секций — тоже по буквам (анимация стартует при появлении секции)
    document.querySelectorAll('.section .title').forEach((t) => {
        const letters = splitLetters(t);
        letters.forEach((l, i) => { l.style.animationDelay = (i * 0.03) + 's'; });
    });
    const go = () => document.body.classList.add('cover-go');
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go);
})();

// --- Именное приветствие (?to=Имя) ---
(function () {
    const params = new URLSearchParams(window.location.search);
    let raw = (params.get('to') || '').trim();
    // страховка от двойного кодирования ссылки: если остались %XX (напр. "Андрей%20и%20Анна") — раскодируем ещё раз
    while (/%[0-9A-Fa-f]{2}/.test(raw)) {
        try { const dec = decodeURIComponent(raw).trim(); if (dec === raw) break; raw = dec; }
        catch (e) { break; }
    }
    const el = document.getElementById('greeting');
    if (!el || !raw) return;
    // мужские имена на -а/-я и женские на согласную/ь, где эвристика «по последней букве» ошибается
    const MALE = ['никита','илья','данила','данило','кузьма','фома','лука','савва','гаврила','ерёма','ерема','сила','фока','пантелея'];
    const FEMALE = ['любовь','нинель','адель','эсфирь','рахиль','ассоль','айгуль','гузель','сюмбель','нинэль'];
    let word;
    if (/\sи\s|,/.test(' ' + raw + ' ')) {
        word = 'Дорогие';
    } else {
        const name = raw.toLowerCase();
        const last = name.slice(-1);
        if (MALE.includes(name)) word = 'Дорогой';
        else if (FEMALE.includes(name)) word = 'Дорогая';
        else word = (last === 'а' || last === 'я') ? 'Дорогая' : 'Дорогой';
    }
    const forced = (params.get('g') || '').trim();
    if (forced) word = forced;
    el.textContent = word + ' ' + raw + '!';
})();

// --- Таймер обратного отсчёта ---
(function () {
    const target = new Date(window.WEDDING_DATE).getTime();
    const d = document.getElementById('days'),
          h = document.getElementById('hours'),
          m = document.getElementById('minutes'),
          s = document.getElementById('seconds');
    if (!d) return;
    const pad = (n) => String(n).padStart(2, '0');
    function tick() {
        let diff = Math.max(0, target - new Date().getTime());
        const days = Math.floor(diff / 86400000); diff -= days * 86400000;
        const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
        const mins = Math.floor(diff / 60000); diff -= mins * 60000;
        const secs = Math.floor(diff / 1000);
        d.textContent = pad(days); h.textContent = pad(hours);
        m.textContent = pad(mins); s.textContent = pad(secs);
    }
    tick();
    setInterval(tick, 1000);
})();

// --- Плавное появление секций при скролле ---
(function () {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('is-in'));
        return;
    }
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add('is-in');
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.15 });
    items.forEach((el) => io.observe(el));
})();
