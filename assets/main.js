/* Hiệu ứng động cho portfolio
   - chuyển trang bằng "màn trượt" (curtain) màu nhấn
   - thanh tiến trình đọc dưới menu, menu thu gọn khi cuộn
   - scroll reveal nhiều kiểu: trượt lên / từ trái / từ phải / phóng to, có so le
   - chữ gõ tự động (typewriter) dưới tên
   - nghiêng 3D theo chuột cho ảnh đại diện và banner dự án
   - đếm số tăng dần cho các con số thống kê
   - hiệu ứng gợn sóng (ripple) khi bấm nút
   - nút quay lên đầu trang */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- Chuyển trang ---------- */
  function isInternal(a) {
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('data-toggle')) return false;
    if (/^(mailto:|tel:|https?:|javascript:)/i.test(href)) return false;
    if (/\.(pdf|jpg|jpeg|png|gif|webp)(#|$)/i.test(href)) return false;
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || reduce || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !isInternal(a)) return;
    e.preventDefault();
    root.classList.add('page-leave');
    setTimeout(function () { window.location.href = a.getAttribute('href'); }, 420);
  });
  window.addEventListener('pageshow', function () { root.classList.remove('page-leave'); });

  document.addEventListener('DOMContentLoaded', function () {
    requestAnimationFrame(function () { root.classList.add('page-ready'); });

    /* ---------- Menu + tiến trình đọc + nút lên đầu ---------- */
    var nav = document.getElementById('mainNav');
    var bar = document.getElementById('readBar');
    var toTop = document.getElementById('toTop');
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (nav) nav.classList.toggle('navbar-shrink', y > 40);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (toTop) toTop.classList.toggle('show', y > 500);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

    /* ---------- Chữ gõ tự động ---------- */
    var typed = document.getElementById('typed');
    if (typed) {
      var words = (typed.getAttribute('data-words') || '').split('|');
      if (reduce) { typed.textContent = words[0]; }
      else {
        var wi = 0, ci = 0, del = false;
        (function tick() {
          var w = words[wi];
          ci += del ? -1 : 1;
          typed.textContent = w.slice(0, ci);
          var wait = del ? 35 : 75;
          if (!del && ci === w.length) { del = true; wait = 1600; }
          else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; wait = 350; }
          setTimeout(tick, wait);
        })();
      }
    }

    /* ---------- Scroll reveal ---------- */
    var groups = [
      ['.publication-item .col-md-4, .publication-item .col-md-3', 'left'],
      ['.publication-item .col-md-8, .publication-item .col-md-9', 'right'],
      ['.cover-wrap, .infographic, .gallery figure, .step-imgs a, .pdf-frame', 'zoom'],
      ['.about-side > *', 'left'],
      ['.sec-h, .about-main > p, .about-main > .btn-compact, .edu-item, .plain-list > li, .goal-box, .table-wrap, .toc, ' +
       '.step-card, .cards > *, .principle, .callout, .quote, .prompt-grid > .box, .compare > .box, .stats > .stat, ' +
       '.steps > li, .refs > li, .pager-row, .rx-intro-text, .rx-stats .stat, .rx-step, .rx-skill, .rx-proud, .rx-ch, .rx-fut, .rx-lead, .r-block, .mini-block, .r-card, .ch-card, .f-card, .detail > p, .detail > ul > li, .links-row, .detail-title, .tags, .publication-tabs', 'up']
    ];
    var els = [];
    groups.forEach(function (g) {
      Array.prototype.forEach.call(document.querySelectorAll(g[0]), function (el) {
        if (el.classList.contains('sr')) return;
        el.classList.add('sr', 'sr-' + g[1]);
        var idx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = (idx % 6) * 80 + 'ms';
        els.push(el);
      });
    });
    function countUp(el) {
      var m = el.textContent.match(/^(~?)(\d+)(.*)$/);
      if (!m || el.dataset.counted) return;
      el.dataset.counted = 1;
      var end = +m[2], t0 = null;
      (function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1100, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = m[1] + Math.round(end * e) + m[3];
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    }
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('sr-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('sr-in');
          if (en.target.classList.contains('stat')) { var b = en.target.querySelector('b'); if (b) countUp(b); }
          io.unobserve(en.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      els.forEach(function (el) { io.observe(el); });
    }

    /* ---------- Nghiêng 3D theo chuột ---------- */
    if (!reduce && window.matchMedia('(hover: hover)').matches) {
      Array.prototype.forEach.call(document.querySelectorAll('.tilt'), function (el) {
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          el.style.transform = 'perspective(800px) rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 10) + 'deg) scale(1.02)';
          el.style.setProperty('--mx', (x + .5) * 100 + '%');
          el.style.setProperty('--my', (y + .5) * 100 + '%');
        });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
      });
    }

    /* ---------- Ripple khi bấm nút ---------- */
    Array.prototype.forEach.call(document.querySelectorAll('.btn-compact'), function (b) {
      b.addEventListener('click', function (e) {
        var r = b.getBoundingClientRect(), s = document.createElement('span');
        s.className = 'ripple';
        s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
        b.appendChild(s); setTimeout(function () { s.remove(); }, 600);
      });
    });
  });
})();
