// Movement that CSS cannot do alone. The site works fully without this file.
{
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (cls, parent) => {
    const el = document.createElement('i');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    parent.append(el);
    return el;
  };

  // Reading progress and the current menu item.
  const bar = add('bar', document.querySelector('header'));
  const links = $$('nav a');
  const places = ['top', 'flavours', 'events', 'parties', 'book', 'visit'].map(id => document.getElementById(id));
  let queued = false;
  const track = () => {
    queued = false;
    const end = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', end > 0 ? Math.min(1, scrollY / end) : 0);
    const here = scrollY >= end - 4 ? places.at(-1) : places.filter(p => p.getBoundingClientRect().top < innerHeight * .45).at(-1);
    for (const a of links) {
      if (here && a.hash === `#${here.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(track); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  track();

  if (!still) {
    const ease = 'cubic-bezier(.2, .8, .2, 1)';

    // Page transition: header and footer links sweep a curtain across, then land on the section.
    const curtain = document.querySelector('.curtain');
    let busy = false;
    const jump = hash => {
      const root = document.documentElement;
      root.style.scrollBehavior = 'auto';
      if (location.hash === hash) document.querySelector(hash).scrollIntoView();
      else location.hash = hash;
      // The browser scrolls a moment later, so smooth scrolling stays off until it has landed.
      setTimeout(() => { root.style.scrollBehavior = ''; }, 200);
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('header a[href^="#"], footer a[href^="#"]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (busy) return;
      busy = true;
      const shown = { visibility: 'visible' };
      curtain.animate([{ translate: '0 125%', ...shown }, { translate: '0 0', ...shown }], { duration: 420, easing: 'cubic-bezier(.6, 0, .3, 1)', fill: 'forwards' });
      setTimeout(() => {
        jump(a.hash);
        curtain.getAnimations().forEach(x => x.cancel());
        curtain.animate([{ translate: '0 0', ...shown }, { translate: '0 -125%', ...shown }], { duration: 560, delay: 90, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'backwards' });
        busy = false;
      }, 440);
    });

    // Scroll animation: each group waits off screen, then its parts arrive one after another.
    const from = (x, y) => [{ opacity: 0, translate: `${x}px ${y}px` }, { opacity: 1, translate: '0 0' }];
    const write = [{ opacity: 1, clipPath: 'inset(-30% 100% -30% 0)' }, { opacity: 1, clipPath: 'inset(-30% -10% -30% 0)' }];
    const groups = new Map();
    const group = (box, parts, step = 80, frames = () => from(0, 34)) => {
      if (!box || box.getBoundingClientRect().bottom < 0) return;
      parts.forEach(p => p.classList.add('wait'));
      groups.set(box, { parts, step, frames });
    };
    const heading = el => el.matches('.script') ? write : from(0, 34);
    $$('.head').forEach(h => group(h, $$('.script, h2, .btn', h), 120, heading));
    $$('.cards, .strip, .party, .foot').forEach(b => group(b, [...b.children]));
    $$('fieldset').forEach(f => group(f, [f.firstElementChild, ...$$('button', f)], 28, () => from(0, 18)));
    const aside = document.querySelector('aside');
    group(aside, [aside], 0, () => from(-40, 0));
    $$('.story').forEach(s => group(s, [...s.children], 140, (el, i) => from(i ? 40 : -40, 0)));
    $$('.offer').forEach(o => group(o, [o], 0, () => from(40, 0)));
    const intro = document.querySelector('.book > div');
    group(intro, [...intro.children], 100, heading);
    const form = document.getElementById('form');
    group(form, $$('label:not(.trap):not([for=f-msg]), #submit, #note', form), 55, () => from(0, 22));

    const seen = new IntersectionObserver(entries => {
      for (const e of entries) {
        // Also show anything already scrolled past, so nothing is left blank after a jump.
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        seen.unobserve(e.target);
        const { parts, step, frames } = groups.get(e.target);
        parts.forEach((p, i) => {
          p.classList.remove('wait');
          p.animate(frames(p, i), { duration: 750, delay: i * step, easing: ease, fill: 'backwards' });
        });
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    groups.forEach((_, box) => seen.observe(box));

    // Cursor: ring, magnetic buttons and tilting cards, for mouse users only.
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const ring = add('ring', document.body);
      let x = 0, y = 0, rx = 0, ry = 0, running = false;
      const follow = () => {
        rx += (x - rx) * .2;
        ry += (y - ry) * .2;
        ring.style.translate = `${rx}px ${ry}px`;
        running = Math.abs(x - rx) + Math.abs(y - ry) > .2;
        if (running) requestAnimationFrame(follow);
      };
      const reset = el => {
        el.style.translate = '';
        for (const v of ['--rx', '--ry']) el.style.removeProperty(v);
      };
      let held = null;
      document.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        ({ clientX: x, clientY: y } = e);
        if (!ring.classList.contains('on')) { rx = x; ry = y; ring.classList.add('on'); }
        if (!running) { running = true; requestAnimationFrame(follow); }

        const chip = e.target.closest('.chips button');
        ring.classList.toggle('over', !!e.target.closest('a, button, label, select, input'));
        ring.classList.toggle('tint', !!chip);
        if (chip) ring.style.setProperty('--c', chip.style.getPropertyValue('--c'));

        const el = e.target.closest('.btn, .cards button, .party a');
        if (held && held !== el) reset(held);
        held = el;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
        if (el.matches('.btn')) {
          el.style.setProperty('--mx', `${px * 100}%`);
          el.style.setProperty('--my', `${py * 100}%`);
          el.style.translate = `${(px - .5) * 10}px ${(py - .5) * 8}px`;
        } else {
          el.style.setProperty('--rx', `${(.5 - py) * 9}deg`);
          el.style.setProperty('--ry', `${(px - .5) * 9}deg`);
        }
      });
      document.documentElement.addEventListener('pointerleave', () => {
        ring.classList.remove('on');
        if (held) reset(held);
        held = null;
      });
    }

    // Micro interactions: sprinkles, and a squish when the cone changes flavour.
    const burst = (el, colours, count) => {
      const r = el.getBoundingClientRect();
      for (let i = 0; i < count; i++) {
        const s = add('sprinkle', document.body);
        s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colours[i % colours.length]}`;
        const angle = Math.random() * Math.PI * 2, far = 40 + Math.random() * count * 3;
        const dx = Math.cos(angle) * far, dy = Math.sin(angle) * far - 24;
        s.animate([
          { translate: '0 0', rotate: '0deg', opacity: 1 },
          { translate: `${dx}px ${dy}px`, rotate: `${angle * 90}deg`, opacity: 1, offset: .55 },
          { translate: `${dx * 1.15}px ${dy + 50}px`, rotate: `${angle * 160}deg`, opacity: 0 },
        ], { duration: 800, easing: 'ease-out' });
        setTimeout(() => s.remove(), 800);
      }
    };
    const squish = () => document.getElementById('swirl').animate(
      [{ transform: 'none' }, { transform: 'scale(1.07, .94)' }, { transform: 'scale(.97, 1.04)' }, { transform: 'none' }],
      { duration: 420, easing: 'ease-out' });
    document.getElementById('groups').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      squish();
      if (b.getAttribute('aria-pressed') !== 'true') return;
      burst(b.querySelector('.dot'), [b.style.getPropertyValue('--c'), '#d03f7f', '#ffd3e2'], 9);
      const slot = $$('#slots div').find(d => d.querySelector('button')?.dataset.x === b.dataset.f);
      slot?.animate([{ scale: .9, opacity: .3 }, { scale: 1.04 }, { scale: 1, opacity: 1 }], { duration: 340, easing: 'ease-out' });
    });
    $$('.mode input').forEach(i => i.addEventListener('change', squish));

    // A bigger burst when an inquiry has been sent.
    const status = document.getElementById('status');
    new MutationObserver(() => {
      if (!status.hidden && status.classList.contains('good')) burst(document.getElementById('submit'), ['#d03f7f', '#ffb21a', '#a9cf78', '#6fc4ea', '#fff1cf'], 34);
    }).observe(status, { attributes: true, attributeFilter: ['hidden'] });
  }
}
