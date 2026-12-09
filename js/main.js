(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  // Для появления при прокрутке: у EASE длинный хвост, блок ~0,4 с ползёт последний пиксель и «встаёт ступенькой»
  const EASE_REVEAL = 'cubic-bezier(.25,.46,.45,.94)';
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

  /* ---------- скролл: шаги ---------- */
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
        [{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }],
        { duration: 700, delay: Number(el.dataset.delay || 0), easing: EASE_REVEAL, fill: 'backwards' }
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
  const valid = () => Lead.validLead(S);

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
      sendLead('booking', {
        name: S.name.trim(), phone: S.phone, service: (SERVICES.find(x => x.id === S.svc) || SERVICES[0]).title,
        day: S.day, time: S.time, concerns: S.concerns, contact: S.contact
      });
    }
    go(S.step + 1);
  }

  /* ---------- окна: квиз и заявка на звонок ---------- */
  const modals = new Map();
  let lastFocus = null;
  function openModal(el) {
    clearTimeout(modals.get(el));
    setMenu(false);
    lastFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    el.classList.remove('is-shown');
    el.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-shown')));
    $('.bk__x', el).focus({ preventScroll: true });
  }
  function closeModal(el) {
    el.classList.remove('is-shown');
    modals.set(el, setTimeout(() => {
      el.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }, 420));
  }
  const close = () => closeModal(bk);

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    $$('.bk').forEach(m => { if (!m.hidden) closeModal(m); });
  });

  $$('[data-book]').forEach(b => b.addEventListener('click', () => {
    Object.assign(S, { step: 0, svc: 'first', time: null, tried: false });
    render();
    openModal(bk);
  }));

  const cb = $('#callback');
  $$('[data-callback]').forEach(b => b.addEventListener('click', () => {
    resetLeadForm($('form', cb));
    openModal(cb);
  }));
  cb.addEventListener('click', e => {
    if (e.target === cb || e.target.closest('[data-close]')) closeModal(cb);
  });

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
    S.phone = Lead.nextPhone(S.phone, phoneInp.value);
    phoneInp.value = S.phone;
    render();
  });

  /* ---------- простые формы: звонок из шапки и вопрос из FAQ ---------- */
  // Пока заявки никуда не уходят: адрес приёма (бот, CRM, YCLIENTS) даст студия
  function sendLead(kind, data) {
    console.info('[заявка]', kind, data);
  }

  function resetLeadForm(form) {
    form.reset();
    form.dataset.tried = '';
    form.dataset.phone = '';
    $('[data-agree]', form).classList.remove('is-on', 'is-err');
    $('[data-agree]', form).setAttribute('aria-pressed', 'false');
    $$('[data-err]', form).forEach(e => { e.hidden = true; });
    $$('.inp', form).forEach(i => i.classList.remove('is-err'));
    $('.lform__fields', form).hidden = false;
    $('.lform__done', form).hidden = true;
  }

  function checkLeadForm(form) {
    const f = form.elements;
    const agree = $('[data-agree]', form);
    const v = Lead.validLead({ name: f.name.value, phone: f.phone.value, agree: agree.classList.contains('is-on') });
    const show = form.dataset.tried === '1';
    f.name.classList.toggle('is-err', show && !v.name);
    f.phone.classList.toggle('is-err', show && !v.phone);
    agree.classList.toggle('is-err', show && !v.agree);
    $('[data-err="name"]', form).hidden = !(show && !v.name);
    $('[data-err="phone"]', form).hidden = !(show && !v.phone);
    $('[data-err="agree"]', form).hidden = !(show && !v.agree);
    return v.name && v.phone && v.agree;
  }

  $$('form[data-lead]').forEach(form => {
    const f = form.elements;
    f.phone.addEventListener('input', () => {
      form.dataset.phone = Lead.nextPhone(form.dataset.phone || '', f.phone.value);
      f.phone.value = form.dataset.phone;
      checkLeadForm(form);
    });
    f.name.addEventListener('input', () => checkLeadForm(form));
    $('[data-agree]', form).addEventListener('click', e => {
      const on = e.currentTarget.classList.toggle('is-on');
      e.currentTarget.setAttribute('aria-pressed', String(on));
      checkLeadForm(form);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.dataset.tried = '1';
      if (!checkLeadForm(form)) return;
      const kind = form.dataset.lead;
      const name = f.name.value.trim();
      sendLead(kind, { name, phone: f.phone.value, comment: f.comment ? f.comment.value.trim() : '' });
      $('[data-done-text]', form).textContent = kind === 'question'
        ? `Спасибо, ${name}! Перезвоним на ${f.phone.value} и ответим на вопрос.`
        : `Спасибо, ${name}! Перезвоним на ${f.phone.value} в ближайшее время.`;
      $('.lform__fields', form).hidden = true;
      $('.lform__done', form).hidden = false;
    });
  });
})();
