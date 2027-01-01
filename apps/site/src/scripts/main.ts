/**
 * Everything that moves with scrolling or the pointer. The page is complete without it: this only
 * sets CSS variables and classes, and the styles decide what they mean.
 */
import { searchSamples } from '../data/search';

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const findAll = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

/* Cards come up as they enter the screen. */
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
for (const element of findAll('[data-reveal]')) reveal.observe(element);

/* Scroll position: header, the workspace standing up, gists filing themselves, the status bar. */
const header = find('[data-header]');
const hero = find('[data-hero]');
const story = find('[data-story]');
const percent = find('[data-status-percent]');
const sectionName = find('[data-status-section]');
const sections = findAll('[data-section]');
let queued = false;

function update() {
  queued = false;
  const height = innerHeight;
  const max = root.scrollHeight - height;
  header?.classList.toggle('is-stuck', scrollY > 16);
  if (percent) percent.textContent = `${String(Math.round(clamp(scrollY / max) * 100))}%`;
  hero?.style.setProperty('--flat', clamp(scrollY / (height * 0.55)).toFixed(3));

  if (story) {
    const box = story.getBoundingClientRect();
    const progress = clamp(-box.top / Math.max(1, box.height - height));
    story.style.setProperty('--p', calm.matches ? '1' : progress.toFixed(3));
    story.dataset.step = progress < 0.18 ? '1' : progress < 0.6 ? '2' : '3';
  }

  const current = sections.findLast((s) => s.getBoundingClientRect().top < height / 2);
  if (sectionName) sectionName.textContent = current?.dataset.section ?? 'Home';
}

function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(update);
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
calm.addEventListener('change', schedule);
update();

/* The pointer moves a light and the things floating at different depths. */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm.matches) {
  hero?.addEventListener('pointermove', (event) => {
    const box = hero.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    hero.style.setProperty('--light-x', `${String(x)}px`);
    hero.style.setProperty('--light-y', `${String(y)}px`);
    hero.style.setProperty('--mx', (x / box.width - 0.5).toFixed(3));
    hero.style.setProperty('--my', (event.clientY / innerHeight - 0.5).toFixed(3));
  });

  for (const card of findAll('[data-card]')) {
    const turn = Number(card.dataset.tilt ?? 4); // degrees, side to side
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      card.style.setProperty('--x', `${String(x * 100)}%`);
      card.style.setProperty('--y', `${String(y * 100)}%`);
      card.style.setProperty('--rx', `${((0.5 - y) * turn).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((x - 0.5) * turn).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  }
}

/* The workspace picture: pick a file, or let it turn the pages until someone does. */
const editor = find('[data-editor]');
if (editor) {
  const buttons = [...editor.querySelectorAll<HTMLButtonElement>('button[data-file]')];
  const panels = [...editor.querySelectorAll<HTMLElement>('[data-panel]')];
  const language = editor.querySelector('[data-language-label]');
  const names = panels.map((panel) => panel.dataset.panel ?? '');
  let shown = names.indexOf('useDebounce.ts');
  let taken = false;
  let visible = false;

  const show = (name: string) => {
    shown = names.indexOf(name);
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.file === name));
    for (const panel of panels) {
      panel.hidden = panel.dataset.panel !== name;
      if (!panel.hidden && language) language.textContent = panel.dataset.language ?? '';
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      taken = true;
      show(button.dataset.file ?? '');
    });
  }
  editor.addEventListener('focusin', () => (taken = true));
  new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? false)).observe(editor);
  setInterval(() => {
    if (taken || !visible || calm.matches || editor.matches(':hover')) return;
    show(names[(shown + 1) % names.length] ?? '');
  }, 3800);
}

/* The search box really searches the sample gists. */
const search = document.querySelector<HTMLInputElement>('[data-search]');
const results = find('[data-results]');
search?.addEventListener('input', () => {
  if (!results) return;
  const hits = searchSamples(search.value);
  results.replaceChildren(
    ...hits.map((hit) => {
      const item = document.createElement('li');
      item.className = 'truncate';
      const where = document.createElement('span');
      where.className = 'text-muted';
      where.textContent = `${hit.file}:${String(hit.line)} `;
      const mark = document.createElement('mark');
      mark.className = 'rounded-sm bg-[#623315] text-white';
      mark.textContent = hit.match;
      item.append(where, hit.before, mark, hit.after);
      return item;
    }),
  );
  if (hits.length === 0) results.textContent = 'No matches in the sample gists.';
});
