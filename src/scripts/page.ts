// Page behaviour: mobile menu, scroll-spy, sticky header hairline, hero stairs → level choice in #rivni.
// Everything works as plain anchors and native controls without this script.

const header = document.querySelector<HTMLElement>("[data-hdr]");
const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");

// Menu: close after choosing a link, on Escape, and when the layout grows past the burger.
if (menu) {
  menu.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t.closest(".menu__panel a")) menu.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector<HTMLElement>("summary")?.focus();
    }
  });
  const wide = window.matchMedia("(min-width: 72rem)");
  wide.addEventListener("change", () => { if (wide.matches) menu.open = false; });
}

// Header hairline once the page scrolls.
if (header) {
  const sentinel = document.getElementById("hero");
  if (sentinel && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => header.classList.toggle("is-scrolled", e.boundingClientRect.top < 0), { threshold: [0, 1] }).observe(sentinel);
  }
}

// Scroll-spy: the section that crosses the upper third of the screen marks its nav link.
const links = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>("[data-spy]").forEach((a) => links.set(a.dataset.spy!, a));
const spyTargets = [...links.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
// «Команда» lives under «Підхід» in the menu.
const komanda = document.getElementById("komanda");
if (komanda) spyTargets.push(komanda);
if (spyTargets.length && "IntersectionObserver" in window) {
  const setActive = (id: string | null) => {
    links.forEach((a, key) => {
      if (key === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        const id = e.target.id === "komanda" ? "pidkhid" : e.target.id;
        setActive(id);
      }
    }
  }, { rootMargin: "-35% 0px -60% 0px" });
  spyTargets.forEach((el) => io.observe(el));
  // At the very bottom the last section can't reach the upper third: mark it anyway.
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const de = document.documentElement;
      if (window.innerHeight + window.scrollY >= de.scrollHeight - 4) setActive("kampusy");
    });
  }, { passive: true });
  const hero = document.getElementById("hero");
  if (hero) new IntersectionObserver(([e]) => { if (e.isIntersecting) setActive(null); }, { rootMargin: "-35% 0px -60% 0px" }).observe(hero);
}

// Level choice → on a phone the filter result sits below the fold, so bring the first matching campus into view.
const narrow = window.matchMedia("(max-width: 59.99rem)");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const showResult = (level: string) => {
  if (!narrow.matches) return;
  void level;
  const target = document.querySelector<HTMLElement>(".campuses");
  target?.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
};
document.querySelectorAll<HTMLInputElement>('input[name="level"]').forEach((r) => {
  r.addEventListener("change", () => { if (r.checked) showResult(r.value); });
});

// Hero stairs choose the level in #rivni before the jump.
document.querySelectorAll<HTMLAnchorElement>("a[data-level]").forEach((a) => {
  a.addEventListener("click", (e) => {
    const level = a.dataset.level!;
    const radio = document.getElementById(`lvl-${level}`) as HTMLInputElement | null;
    if (radio) radio.checked = true;
    if (narrow.matches) {
      e.preventDefault();
      history.pushState(null, "", "#rivni");
      showResult(level);
    }
  });
});

// FutureLink: on tap or keyboard (Enter, Space) show the note for 2.5 s; Space must not scroll the page.
const timers = new WeakMap<HTMLElement, number>();
const flash = (el: HTMLElement) => {
  el.classList.add("is-tapped");
  window.clearTimeout(timers.get(el));
  timers.set(el, window.setTimeout(() => el.classList.remove("is-tapped"), 2500));
};
document.querySelectorAll<HTMLElement>(".future-link").forEach((el) => {
  el.addEventListener("click", (e) => { e.preventDefault(); flash(el); });
  el.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Spacebar" || e.key === "Enter") { e.preventDefault(); flash(el); }
  });
});
