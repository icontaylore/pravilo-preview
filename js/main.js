(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wideMQ = matchMedia('(min-width: 1000px)');
  const HDR = 52;

  // Нет файла в img/ — показываем подпись-заглушку вместо битой картинки
  $$('.media img').forEach(img => {
    const miss = () => img.classList.add('is-missing');
    if (img.complete && !img.naturalWidth) miss();
    else img.addEventListener('error', miss);
  });

  /* ---------- меню ---------- */
  const root = document.documentElement;
  const burger = $('.burger');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('.mmenu nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  wideMQ.addEventListener('change', e => { if (e.matches && root.classList.contains('menu-open')) setMenu(false); });

  /* ---------- скролл: hero и шаги ---------- */
  const hero = $('.hero__media');
  const steps = $('#first');
  const stepsInner = $('.steps__in');
  const bar = $('.steps__bar > div');
  const stepEls = $$('.step');
  const imgEls = $$('.steps__img');
  let idx = 0;

  const setIdx = i => {
    if (i === idx) return;
    idx = i;
    stepEls.forEach((el, k) => el.classList.toggle('is-on', k === i));
    imgEls.forEach((el, k) => el.classList.toggle('is-on', k === i));
  };

  // Если блок шагов не помещается в экран (низкий телефон, альбомная ориентация), отключаем липкий скролл
  const checkPin = () => {
    const avail = (window.visualViewport ? visualViewport.height : innerHeight) - HDR;
    steps.classList.toggle('unpin', stepsInner.scrollHeight > avail - 16);
  };

  const tick = () => {
    const vh = innerHeight;
    const p = reduce ? 1 : Math.min(1, Math.max(0, scrollY / (vh * 0.6)));
    hero.style.transform = `scale(${(0.92 + 0.08 * p).toFixed(4)})`;
    if (steps.classList.contains('unpin')) return;
    const r = steps.getBoundingClientRect();
    const q = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
    setIdx(Math.min(3, Math.floor(q * 4)));
    bar.style.transform = `scaleX(${q.toFixed(4)})`;
  };

  $$('.step__btn').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.step);
    if (steps.classList.contains('unpin')) return setIdx(i);
    const top = steps.getBoundingClientRect().top + scrollY;
    const total = steps.offsetHeight - innerHeight;
    scrollTo({ top: top + total * (i + 0.5) / 4, behavior: reduce ? 'auto' : 'smooth' });
  }));

  let raf = 0;
  addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; tick(); });
  }, { passive: true });
  addEventListener('resize', () => { checkPin(); tick(); });
  setTimeout(checkPin, 60);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkPin);
  checkPin();
  tick();

  /* ---------- появление блоков ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      el.style.opacity = '';
      el.animate(
        [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, delay: Number(el.dataset.delay || 0), easing: EASE, fill: 'backwards' }
      );
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    $$('[data-reveal]').forEach(el => { el.style.opacity = '0'; io.observe(el); });
  }

  /* ---------- цены: прочие услуги ---------- */
  const toggle = $('.toggle');
  const group = $('#group');
  toggle.addEventListener('click', () => {
    const open = !group.classList.contains('is-open');
    group.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  /* ---------- отзывы ---------- */
  const rail = $('#revRail');
  $$('[data-rev]').forEach(b => b.addEventListener('click', () => {
    rail.scrollBy({ left: Number(b.dataset.rev) * 416, behavior: 'smooth' });
  }));

  /* ---------- вопросы ---------- */
  const qas = $$('.qa');
  qas.forEach(qa => $('.qa__q', qa).addEventListener('click', () => {
    const open = !qa.classList.contains('is-open');
    qas.forEach(o => {
      const on = o === qa && open;
      o.classList.toggle('is-open', on);
      $('.qa__q', o).setAttribute('aria-expanded', String(on));
    });
  }));

  /* ---------- запись ---------- */
  const SERVICES = [
    { id: 'first', title: 'Первое занятие на «Правиле»', meta: '75 мин · индивидуально', price: '4 000 ₽' },
    { id: 'neck', title: 'Шея и плечевой пояс', meta: '45 мин · «Правило», МФР, петля Глиссона', price: '3 000 ₽' },
    { id: 'lower', title: 'Поясница и таз', meta: '45 мин · «Правило», МФР', price: '3 000 ₽' },
    { id: 'group', title: 'Групповая практика', meta: '60 мин · стретчинг, йога, дыхание', price: '1 000 ₽' }
  ];
  const TIMES = ['08:00', '09:30', '11:00', '12:30', '15:00', '17:00', '18:30', '20:00'];
  const CONCERNS = ['Поясница', 'Шея и плечи', 'Осанка', 'Скованность', 'Просто попробовать'];
  const STEP_NAMES = ['Формат', 'Время', 'Контакты'];
  const WD = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const WDF = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  const bk = $('#booking');
  const body = $('#bkBody');
  const nameInp = $('#bkNameInp');
  const phoneInp = $('#bkPhone');
  const S = { step: 0, svc: 'first', day: 1, time: null, name: '', phone: '', concerns: [], contact: 'tg', agree: false, tried: false };

  const cap = t => t[0].toUpperCase() + t.slice(1);
  const dayInfo = i => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      wd: i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : WD[d.getDay()],
      pre: i === 0 ? 'сегодня' : i === 1 ? 'завтра' : WDF[d.getDay()],
      num: d.getDate(),
      mon: MON[d.getMonth()]
    };
  };
  // Демо-занятость из макета, пока нет реального расписания
  const isBusy = (day, ti) => (day * 5 + ti * 3) % 7 === 2 || (day === 0 && ti < 4);
  const valid = () => ({
    name: S.name.trim().length >= 2,
    phone: S.phone.replace(/\D/g, '').length === 11,
    agree: S.agree
  });
  const fmtPhone = d => {
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    const p = d.slice(0, 11).slice(1);
    let o = '+7';
    if (p.length) o += ' (' + p.slice(0, 3);
    if (p.length >= 3) o += ')';
    if (p.length > 3) o += ' ' + p.slice(3, 6);
    if (p.length > 6) o += '-' + p.slice(6, 8);
    if (p.length > 8) o += '-' + p.slice(8, 10);
    return o;
  };

  function render() {
    const k = Math.min(S.step, 2);
    const svc = SERVICES.find(x => x.id === S.svc) || SERVICES[0];
    const di = dayInfo(S.day);
    const when = `${cap(di.pre)}, ${di.num} ${di.mon}${S.time ? ', ' + S.time : ''}`;
    const v = valid();
    const err2 = S.tried && S.step === 2;

    bk.classList.toggle('is-done', S.step === 3);
    $$('.bk__step', bk).forEach(p => p.classList.toggle('is-on', Number(p.dataset.pane) === S.step));
    $('#bkName').textContent = `Шаг ${k + 1} из 3 · ${STEP_NAMES[k]}`;
    $('#bkProg').style.width = Math.round((k + 1) / 3 * 100) + '%';
    $('#bkBack').hidden = !(S.step > 0 && S.step < 3);
    $('#bkNext').textContent = ['Продолжить', 'Продолжить', 'Отправить заявку'][k];

    $('#bkSvcs').innerHTML = SERVICES.map(x =>
      `<button type="button" class="svc${x.id === S.svc ? ' is-on' : ''}" data-svc="${x.id}">` +
      `<span class="svc__info"><span class="svc__t">${x.title}</span><span class="svc__m">${x.meta}</span></span>` +
      `<span class="svc__p">${x.price}</span></button>`).join('');

    $('#bkDays').innerHTML = Array.from({ length: 8 }, (_, i) => {
      const d = dayInfo(i);
      return `<button type="button" class="day${i === S.day ? ' is-on' : ''}" data-day="${i}"><span class="day__wd">${d.wd}</span><span class="day__num">${d.num}</span></button>`;
    }).join('');
    $('#bkDayLabel').textContent = `${cap(di.pre)}, ${di.num} ${di.mon}`;
    $('#bkTimes').innerHTML = TIMES.map((t, ti) => {
      const busy = isBusy(S.day, ti);
      return `<button type="button" class="time${S.time === t ? ' is-on' : ''}" data-time="${t}"${busy ? ' disabled' : ''}>${t}</button>`;
    }).join('');
    $('#bkTimeErr').hidden = !(S.tried && S.step === 1 && !S.time);

    $('#bkSub').textContent = `${svc.title} · ${when}`;
    nameInp.classList.toggle('is-err', err2 && !v.name);
    phoneInp.classList.toggle('is-err', err2 && !v.phone);
    $('#bkNameErr').hidden = !(err2 && !v.name);
    $('#bkPhoneErr').hidden = !(err2 && !v.phone);
    $('#bkAgreeErr').hidden = !(err2 && !v.agree);
    $('#bkChips').innerHTML = CONCERNS.map(c =>
      `<button type="button" class="chip${S.concerns.includes(c) ? ' is-on' : ''}" data-concern="${c}">${c}</button>`).join('');
    $$('.seg__btn', bk).forEach(b => b.classList.toggle('is-on', b.dataset.contact === S.contact));
    const agree = $('#bkAgree');
    agree.classList.toggle('is-on', S.agree);
    agree.classList.toggle('is-err', err2 && !S.agree);
    agree.setAttribute('aria-pressed', String(S.agree));

    $('#bkDoneTxt').textContent = `Спасибо, ${S.name.trim() || 'до встречи'}! ${S.contact === 'tg' ? 'Напишем в Telegram' : 'Перезвоним'} на ${S.phone || 'ваш номер'}, чтобы подтвердить время.`;
    $('#bkSumSvc').textContent = svc.title;
    $('#bkSumWhen').textContent = when;
    $('#bkSumPrice').textContent = svc.price;
  }

  function go(n) {
    const dir = n > S.step ? 1 : -1;
    S.step = n;
    S.tried = false;
    render();
    body.scrollTop = 0;
    if (!reduce) body.animate([{ opacity: 0, transform: `translateX(${dir * 22}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
  }

  function next() {
    if (S.step === 1 && !S.time) { S.tried = true; return render(); }
    if (S.step === 2) {
      const v = valid();
      if (!v.name || !v.phone || !v.agree) { S.tried = true; return render(); }
    }
    go(S.step + 1);
  }

  let closeTimer = 0;
  let lastFocus = null;
  function open(svc) {
    clearTimeout(closeTimer);
    setMenu(false);
    Object.assign(S, { step: 0, svc, time: null, tried: false });
    lastFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    bk.classList.remove('is-shown');
    bk.hidden = false;
    render();
    requestAnimationFrame(() => requestAnimationFrame(() => bk.classList.add('is-shown')));
    $('.bk__x', bk).focus({ preventScroll: true });
  }
  function close() {
    bk.classList.remove('is-shown');
    closeTimer = setTimeout(() => {
      bk.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }, 420);
  }

  $$('[data-book]').forEach(b => b.addEventListener('click', () => open('first')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bk.hidden) close(); });

  bk.addEventListener('click', e => {
    if (e.target === bk) return close();
    const t = e.target.closest('button');
    if (!t) return;
    const ds = t.dataset;
    if ('close' in ds) return close();
    if (ds.svc) { S.svc = ds.svc; return render(); }
    if (ds.day !== undefined) { S.day = Number(ds.day); S.time = null; return render(); }
    if (ds.time) { S.time = ds.time; S.tried = false; return render(); }
    if (ds.concern) {
      const c = ds.concern;
      S.concerns = S.concerns.includes(c) ? S.concerns.filter(x => x !== c) : [...S.concerns, c];
      return render();
    }
    if (ds.contact) { S.contact = ds.contact; return render(); }
    if (t.id === 'bkAgree') { S.agree = !S.agree; return render(); }
    if (t.id === 'bkBack') return go(Math.max(0, S.step - 1));
    if (t.id === 'bkNext') return next();
  });

  nameInp.addEventListener('input', () => { S.name = nameInp.value; render(); });
  phoneInp.addEventListener('input', () => {
    const val = phoneInp.value;
    let d = val.replace(/\D/g, '');
    // Стёрли скобку/пробел/дефис — цифры не изменились, значит стираем последнюю цифру
    if (val.length < S.phone.length && d === S.phone.replace(/\D/g, '')) d = d.slice(0, -1);
    S.phone = fmtPhone(d);
    phoneInp.value = S.phone;
    render();
  });
})();
