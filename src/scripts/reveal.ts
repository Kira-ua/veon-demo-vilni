// Adds .is-visible to [data-reveal] (vstup steps) and [data-draw] (day line, 30% bar) once they enter the viewport.
// Content stays visible without JS (hidden states live under .js) and with prefers-reduced-motion.
const items = document.querySelectorAll<HTMLElement>("[data-reveal], [data-draw]");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduce || !("IntersectionObserver" in window)) {
  items.forEach((el) => el.classList.add("is-visible"));
} else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.2 });
  items.forEach((el) => io.observe(el));
}
