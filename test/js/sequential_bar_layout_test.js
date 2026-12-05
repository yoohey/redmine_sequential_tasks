// The lengths of the boxes of a stage bar (assets/javascripts/sequential_bar_layout.js): 110px for the first day and
// 10px for each later calendar day up to the next stage, the days off hatched. Run: node test/js/sequential_bar_layout_test.js
// (no Redmine and no browser needed: a few stand-in elements).
'use strict';
const assert = require('assert');
const D = require('../../assets/javascripts/sequential_dates.js');
const L = require('../../assets/javascripts/sequential_bar_layout.js');

let n = 0;
function check(name, fn) { fn(); n++; console.log('ok', name); }

// Stand-ins for the elements the layout touches
function el(cls, attrs) {
  const e = { className: cls, attrs: attrs || {}, style: {}, children: [], classList: null, offsetLeft: 0, offsetWidth: 0 };
  e.classList = { contains: (c) => e.className.split(' ').includes(c), add() {}, remove() {}, toggle() {} };
  e.getAttribute = (k) => (k in e.attrs ? e.attrs[k] : null);
  e.setAttribute = (k, v) => { e.attrs[k] = String(v); };
  e.querySelectorAll = (sel) => (sel === '.sqb-off' ? e.children.filter((c) => c.className === 'sqb-off') : []);
  e.insertBefore = (c) => { c.parentNode = e; e.children.unshift(c); };
  e.removeChild = (c) => { e.children = e.children.filter((x) => x !== c); };
  Object.defineProperty(e, 'firstChild', { get: () => e.children[0] || null });
  e.nextElementSibling = null;
  return e;
}
global.document = { createElement: () => el('') };
global.window = { getComputedStyle: () => ({ lineHeight: '16px' }) };
function bar(segs) {
  return { querySelectorAll: (sel) => (sel === '.stage-drag-seg' ? segs : []), querySelector: () => null, classList: { toggle() {} },
    style: { setProperty() {} }, offsetHeight: 0 };
}
const c = D.make([6, 7]);
function offs(seg) { return seg.children.filter((x) => x.className === 'sqb-off').map((x) => [x.style.left, x.style.width]).reverse(); }

check('the first day is 110px, each later day 10px', () => {
  assert.strictEqual(L.dayLeft(0), 0);
  assert.strictEqual(L.dayLeft(1), 110);
  assert.strictEqual(L.dayLeft(3), 130);
  assert.strictEqual(L.daysForWidth(110), 1);
  assert.strictEqual(L.daysForWidth(150), 5);
  assert.strictEqual(L.daysForWidth(20), 1);
});

check('equal days give equal lengths, whatever the stage is called', () => {
  const a = el('stage-drag-seg', { 'data-start': '2026-11-16', 'data-end': '2026-11-17' }); // Mon-Tue
  const b = el('stage-drag-seg', { 'data-start': '2026-11-18', 'data-end': '2026-11-19' }); // Wed-Thu
  L.layout(bar([a, b]), c, D);
  assert.strictEqual(a.style.width, '120px');
  assert.strictEqual(b.style.width, '120px');
});

check('days off inside a stage are in its length and hatched', () => {
  const a = el('stage-drag-seg', { 'data-start': '2026-11-19', 'data-end': '2026-11-24' }); // Thu..Tue: 4 working days
  L.layout(bar([a]), c, D);
  assert.strictEqual(a.style.width, '160px'); // 6 calendar days
  assert.deepStrictEqual(offs(a), [['120px', '20px']]); // Sat, Sun: the 3rd and 4th days
});

check('a stage ending on Friday takes the weekend up to the next stage starting on Monday', () => {
  const a = el('stage-drag-seg', { 'data-start': '2026-11-19', 'data-end': '2026-11-20' }); // Thu-Fri
  const b = el('stage-drag-seg', { 'data-start': '2026-11-23', 'data-end': '2026-11-23' }); // Mon
  L.layout(bar([a, b]), c, D);
  assert.strictEqual(a.style.width, '140px'); // Thu..Sun
  assert.deepStrictEqual(offs(a), [['120px', '20px']]);
  assert.strictEqual(b.style.width, '110px');
  assert.strictEqual(a.getAttribute('data-span'), '4');
});

check('a stage that counts every day has no hatching inside, but the days after it still are', () => {
  const a = el('stage-drag-seg', { 'data-start': '2026-11-19', 'data-end': '2026-11-21', 'data-all-days': '1' }); // Thu..Sat
  const b = el('stage-drag-seg', { 'data-start': '2026-11-23', 'data-end': '2026-11-23' });
  L.layout(bar([a, b]), c, D);
  assert.strictEqual(a.style.width, '140px');
  assert.deepStrictEqual(offs(a), [['130px', '10px']]); // only the Sunday after it
});

check('the dates being adjusted win over the saved ones', () => {
  const a = el('stage-drag-seg', { 'data-start': '2026-11-16', 'data-end': '2026-11-16', 'data-plan-start': '2026-11-16', 'data-plan-end': '2026-11-18' });
  L.layout(bar([a]), c, D);
  assert.strictEqual(a.style.width, '130px');
});

console.log(`${n} checks passed`);
