import { mountKnot } from "./knot.js";

const root = document.documentElement;
const theme = document.querySelector(".theme");
const canvas = document.querySelector("canvas");
const redraw = canvas && mountKnot(canvas);
function syncTheme() {
  theme.setAttribute("aria-pressed", root.dataset.theme === "dark");
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--bg").trim();
  redraw?.();
}
syncTheme();
theme.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  try { localStorage.setItem("qg-theme", root.dataset.theme); } catch {}
  syncTheme();
});

const menu = document.querySelector(".menu");
const nav = document.querySelector("#sections");
function showMenu(show) {
  menu.setAttribute("aria-expanded", show);
  nav.classList.toggle("expanded", show);
  if (show) nav.querySelector("a").focus();
}
menu.addEventListener("click", () => showMenu(!nav.classList.contains("expanded")));
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) showMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("expanded")) {
    showMenu(false);
    menu.focus();
  }
});
window.matchMedia("(max-width: 900px)").addEventListener("change", () => showMenu(false));

const sections = [...document.querySelectorAll("[data-section], .detail-section")];
const links = document.querySelectorAll(canvas ? "[data-nav-link]" : "[data-v3-rail]");
if (sections.length) {
  let current;
  const highlight = () => {
    const atEnd = scrollY + innerHeight >= root.scrollHeight - 2;
    const visible = sections.findLast(s => s.getBoundingClientRect().top <= 135);
    const id = atEnd ? sections.at(-1).id : visible?.id;
    if (id === current) return;
    current = id;
    links.forEach(link => {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  highlight();
  window.addEventListener("scroll", highlight, {passive:true});
  new ResizeObserver(highlight).observe(document.body);
}

const filters = document.querySelector(".filters");
if (filters) {
  filters.hidden = false;
  filters.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const filter = button.dataset.filter;
    filters.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", item === button));
    document.querySelectorAll("[data-categories]").forEach(item => {
      item.hidden = filter !== "all" && !item.dataset.categories.split(" ").includes(filter);
    });
  });
  function openSkills() {
    if (location.hash === "#skills") document.querySelector("#skills").open = true;
  }
  openSkills();
  window.addEventListener("hashchange", openSkills);
}

const copy = document.querySelector(".copy");
let feedbackTimer;
copy?.addEventListener("click", async () => {
  const email = document.querySelector(".contact a");
  const feedback = document.querySelector(".feedback");
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    feedback.textContent = "邮箱地址已复制";
  } catch {
    window.getSelection().selectAllChildren(email);
    feedback.textContent = "已选中邮箱地址，请手动复制";
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedback.textContent = "", 3000);
});

const viewer = document.querySelector("dialog");
if (viewer) {
  const large = viewer.querySelector("img");
  document.querySelectorAll(".figure-media, .cover-media").forEach(media => {
    media.addEventListener("click", () => {
      const image = media.querySelector("img");
      large.sizes = "max(96vw, 1350px)";
      large.src = image.src;
      large.srcset = image.srcset;
      large.alt = image.alt;
      viewer.showModal();
      viewer.scrollTo(0,0);
    });
  });
  viewer.addEventListener("click", () => viewer.close());
}
