/*
 * Sequential Tasks: the lengths of the boxes of a stage bar (the issue page and the new issue form), in one place.
 * A box is BASE px for its first day and DAY px for each later day, the same on every issue, so equal days give equal
 * lengths whatever the stage is called. A box takes the calendar days from its start up to the day before the next
 * stage starts (the last one: up to its end): days off inside it, and days off after it (it ends on a Friday, the
 * next starts on Monday), are in its length and hatched. A stage that counts every day has no hatching inside.
 * Each box reads its dates from data-plan-start / data-plan-end (set by the adjusting scripts), else data-start /
 * data-end. The label of a stage (.sqb-node, right after its box, out of it so a bamboo top's mask does not cut it off)
 * is placed under the box's left end (the dates); its name goes above the box, outside it like the dates, so it
 * reads the same on any stage color. The bar keeps room above and under it.
 */
(function (root) {
  'use strict';

  var BASE = 110; // px: the first day of a stage, wide enough for the day box and "count non-working days" while adjusting
  var DAY = 10;   // px: each later day, working or not

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function dates(seg, D) {
    var s = seg.getAttribute('data-plan-start') || seg.getAttribute('data-start');
    var e = seg.getAttribute('data-plan-end') || seg.getAttribute('data-end');
    return { start: s ? D.dayNumber(s) : null, end: e ? D.dayNumber(e) : null, all: seg.getAttribute('data-all-days') === '1' };
  }

  // The left edge (px) of the j-th calendar day of a box (j = 0: its first day)
  function dayLeft(j) { return j === 0 ? 0 : BASE + DAY * (j - 1); }

  // How many calendar days a width shows (the inverse of the box width; at least 1)
  function daysForWidth(px) { return Math.max(1 + Math.round((px - BASE) / DAY), 1); }

  // The label of a box: the element right after it
  function nodeOf(seg) {
    var n = seg.nextElementSibling;
    return n && n.classList.contains('sqb-node') ? n : null;
  }

  // Lays the boxes of a bar out. calc: SqDates.make(...); D: SqDates
  function layout(bar, calc, D) {
    if (!bar) return;
    var segs = Array.prototype.slice.call(bar.querySelectorAll('.stage-drag-seg'));
    var info = segs.map(function (seg) { return dates(seg, D); });
    segs.forEach(function (seg, i) {
      each(seg.querySelectorAll('.sqb-off'), function (el) { el.parentNode.removeChild(el); });
      var d = info[i];
      if (d.start === null || d.end === null) { seg.style.width = BASE + 'px'; seg.setAttribute('data-span', '1'); return; }
      var next = info[i + 1];
      var spanEnd = next && next.start !== null && next.start > d.end ? next.start - 1 : d.end;
      var span = Math.max(spanEnd - d.start + 1, 1);
      seg.style.width = (BASE + DAY * (span - 1)) + 'px';
      seg.setAttribute('data-span', span);
      // the days off: runs of them, inside (unless every day counts) and after the stage
      var run = null;
      function close() {
        if (!run) return;
        var el = document.createElement('div');
        el.className = 'sqb-off';
        el.style.left = dayLeft(run.from) + 'px';
        el.style.width = (dayLeft(run.to + 1) - dayLeft(run.from)) + 'px';
        seg.insertBefore(el, seg.firstChild);
        run = null;
      }
      for (var j = 0; j < span; j++) {
        var day = d.start + j;
        var off = day > d.end ? true : (!d.all && !calc.isWorking(day));
        if (off) { if (run) run.to = j; else run = { from: j, to: j }; } else close();
      }
      close();
    });
    segs.forEach(function (seg) { // the labels under the left ends, and the names over the boxes (as wide as the box)
      var node = nodeOf(seg);
      if (!node) return;
      node.style.left = seg.offsetLeft + 'px';
      node.style.width = seg.offsetWidth + 'px';
    });
    fitLabels(bar);
    showCurrent(bar);
  }

  // A schedule wider than its frame scrolls inside it: the first time, bring the current (or late) stage into view,
  // so a late stage near the end is not hidden off to the right
  function showCurrent(bar) {
    if (bar._sqbShown) return;
    bar._sqbShown = true;
    var box = bar.parentNode;
    if (!box || !box.classList || !box.classList.contains('sqb-scroll') || box.scrollWidth <= box.clientWidth) return;
    var cur = bar.querySelector('.sq-bar-delayed, .sq-bar-cur');
    if (cur) box.scrollLeft = Math.max(cur.offsetLeft - 40, 0);
  }

  // The labels hang under the bar and the stage names over it, out of the flow: keep room for the tallest of each,
  // whatever the text size is. The names sit above the boxes at the bar's height (--sqb-h), which changes while
  // adjusting, so it is kept up to date when the bar resizes.
  function fitLabels(bar) {
    if (!bar) return;
    bar.style.setProperty('--sqb-h', bar.offsetHeight + 'px');
    var below = 0, above = 0;
    var names = bar.querySelectorAll('.sqb-node-name');
    each(names, function (el) { el.style.paddingTop = ''; }); // their own heights first
    // a word too long for its box (an English stage name): a smaller size first (down to 12px), cut only if still too long
    each(names, function (el) {
      el.style.fontSize = ''; el.style.overflowWrap = '';
      var size = parseFloat(window.getComputedStyle(el).fontSize) || 16;
      while (el.scrollWidth > el.clientWidth + 1 && size > 12) { size -= 1; el.style.fontSize = size + 'px'; }
      if (el.scrollWidth > el.clientWidth + 1) el.style.overflowWrap = 'anywhere';
    });
    each(bar.querySelectorAll('.sqb-node, .sqb-due'), function (el) { below = Math.max(below, el.offsetHeight); });
    each(names, function (el) { above = Math.max(above, el.offsetHeight); });
    // every name as tall as the tallest, its words kept at the bottom: the line at its left reaches the same height
    each(names, function (el) { var gap = above - el.offsetHeight; if (gap > 0) el.style.paddingTop = gap + 'px'; });
    if (below > 0) bar.style.marginBottom = (below + 10) + 'px';
    if (above > 0) bar.style.marginTop = (above + 10) + 'px'; // a little room from the heading row above
    if (!bar._sqbWatched && typeof ResizeObserver !== 'undefined') {
      bar._sqbWatched = true;
      new ResizeObserver(function () { bar.style.setProperty('--sqb-h', bar.offsetHeight + 'px'); }).observe(bar);
    }
  }

  var SqBarLayout = { BASE: BASE, DAY: DAY, layout: layout, nodeOf: nodeOf, fitLabels: fitLabels, daysForWidth: daysForWidth, dayLeft: dayLeft };
  root.SqBarLayout = SqBarLayout;
  if (typeof module !== 'undefined' && module.exports) module.exports = SqBarLayout;
})(typeof window !== 'undefined' ? window : this);
