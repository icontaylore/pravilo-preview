// Общие функции форм: формат телефона и проверка полей. Работает в браузере (window.Lead) и в тестах (node --test).
(function (root) {
  const digits = s => String(s || '').replace(/\D/g, '');

  function fmtPhone(d) {
    d = digits(d);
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
  }

  // Стёрли скобку, пробел или дефис: цифры те же, значит человек хотел стереть цифру
  function nextPhone(prev, val) {
    let d = digits(val);
    if (val.length < prev.length && d === digits(prev)) d = d.slice(0, -1);
    return fmtPhone(d);
  }

  function validLead(f) {
    const p = digits(f.phone);
    return {
      name: String(f.name || '').trim().length >= 2,
      phone: p.length === 11 && p[0] === '7',
      agree: !!f.agree
    };
  }

  const api = { fmtPhone, nextPhone, validLead };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Lead = api;
})(this);
