const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme ---------- */

const themeToggle = document.querySelector("[data-theme-toggle]");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  root.dataset.theme = theme;
  if (themeToggle) themeToggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
  if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#F7F8FA" : "#0A0E1A");
  try {
    localStorage.setItem("qg-theme", theme);
  } catch (error) {
    /* storage may be unavailable */
  }
  window.dispatchEvent(new CustomEvent("qg-theme-change", { detail: { theme } }));
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
}

setTheme(root.dataset.theme || "dark");

/* ---------- Nav, menu, scroll ---------- */

const nav = document.querySelector("[data-nav]");
const menuButton = document.querySelector("[data-menu-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const backToTop = document.querySelector("[data-back-to-top]");

function closeMenu() {
  if (!mobileMenu || !menuButton) return;
  mobileMenu.hidden = true;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "打开菜单");
  document.body.classList.remove("menu-open");
}

if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    if (open) {
      closeMenu();
    } else {
      mobileMenu.hidden = false;
      menuButton.setAttribute("aria-expanded", "true");
      menuButton.setAttribute("aria-label", "关闭菜单");
      document.body.classList.add("menu-open");
    }
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

function onScroll() {
  const y = window.scrollY;
  if (nav) nav.classList.toggle("is-scrolled", y > 18);
  if (backToTop) backToTop.classList.toggle("is-visible", y > 700);
}

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

/* ---------- Reveal ---------- */

const revealItems = Array.from(document.querySelectorAll(".reveal"));
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* ---------- Count up ---------- */

const counters = Array.from(document.querySelectorAll("[data-count]"));

function formatNumber(value, format) {
  if (format === "comma") return Math.round(value).toLocaleString("en-US");
  return String(Math.round(value));
}

function animateCounter(el) {
  if (el.dataset.counted === "true") return;
  el.dataset.counted = "true";
  const target = Number(el.dataset.count || 0);
  const format = el.dataset.format || "";
  if (reduceMotion) {
    el.textContent = formatNumber(target, format);
    return;
  }
  const duration = 1200;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = formatNumber(target * eased, format);
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = formatNumber(target, format);
  };
  requestAnimationFrame(tick);
}

if (counters.length) {
  if (reduceMotion) {
    counters.forEach((el) => {
      el.dataset.counted = "true";
      el.textContent = formatNumber(Number(el.dataset.count || 0), el.dataset.format || "");
    });
  } else if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 },
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }
}

/* ---------- Scroll spy ---------- */

const sections = Array.from(document.querySelectorAll("[data-section]"));
const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));

function setActiveSection(id) {
  navLinks.forEach((link) => {
    const active = link.dataset.navLink === id;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

if (sections.length) {
  const spy = () => {
    const marker = window.scrollY + 140;
    let current = sections[0].dataset.section;
    sections.forEach((section) => {
      if (section.offsetTop <= marker) current = section.dataset.section;
    });
    setActiveSection(current);
  };
  spy();
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("resize", spy);
}

/* ---------- Project filters ---------- */

const filterButtons = Array.from(document.querySelectorAll("[data-project-filter]"));
const projectCards = Array.from(document.querySelectorAll("[data-project-card]"));
const projectCount = document.querySelector("[data-project-count]");

function applyFilter(filter) {
  let visible = 0;
  projectCards.forEach((card) => {
    const categories = (card.dataset.categories || "").split(/\s+/).filter(Boolean);
    const show = filter === "all" || categories.includes(filter);
    card.hidden = !show;
    if (show) visible += 1;
  });
  if (projectCount) {
    projectCount.textContent = (visible < 10 ? "0" + visible : String(visible)) + (visible === 1 ? " project" : " projects");
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.projectFilter;
    filterButtons.forEach((b) => {
      const active = b === button;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    applyFilter(filter);
  });
});

/* ---------- Case study rail ---------- */

const railLinks = Array.from(document.querySelectorAll("[data-v3-rail]"));
if (railLinks.length) {
  const railSections = railLinks
    .map((link) => document.getElementById(link.dataset.v3Rail))
    .filter(Boolean);

  const setRail = () => {
    const marker = window.scrollY + 180;
    let active = railSections[0] ? railSections[0].id : "";
    railSections.forEach((section) => {
      if (section.offsetTop <= marker) active = section.id;
    });
    railLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.v3Rail === active));
  };

  setRail();
  window.addEventListener("scroll", setRail, { passive: true });
  window.addEventListener("resize", setRail);
}

/* ---------- Copy email ---------- */

const copyButton = document.querySelector("[data-copy-email]");
if (copyButton) {
  copyButton.addEventListener("click", async () => {
    const value = copyButton.dataset.copyEmail || "";
    const original = copyButton.textContent;
    try {
      await navigator.clipboard.writeText(value);
      copyButton.textContent = "已复制";
      setTimeout(() => {
        copyButton.textContent = original;
      }, 1600);
    } catch (error) {
      window.location.href = "mailto:" + value;
    }
  });
}

/* ---------- Card glow ---------- */

if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".research-card, .project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width) * 100 + "%");
      card.style.setProperty("--my", ((event.clientY - rect.top) / rect.height) * 100 + "%");
    });
  });
}

/* ---------- Neural canvas ---------- */

const canvas = document.querySelector("[data-neural]");

if (canvas) {
  const context = canvas.getContext("2d");
  const frame = canvas.parentElement;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let raf = 0;
  let mouse = { x: 0.5, y: 0.5, active: false };
  let colors = { cyan: "#00e5ff", purple: "#7c5cff" };

  const readColors = () => {
    const styles = getComputedStyle(document.documentElement);
    colors = {
      cyan: styles.getPropertyValue("--cyan").trim() || "#00e5ff",
      purple: styles.getPropertyValue("--purple").trim() || "#7c5cff",
    };
  };

  function createNodes() {
    const count = width < 520 ? 26 : 42;
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.6 + 0.8,
      hue: Math.random() > 0.72 ? "purple" : "cyan",
    }));
  }

  function resize() {
    const rect = frame.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    createNodes();
    if (reduceMotion) draw(true);
  }

  function draw(staticFrame) {
    context.clearRect(0, 0, width, height);

    const gradient = context.createRadialGradient(width * 0.5, height * 0.45, 0, width * 0.5, height * 0.45, width * 0.6);
    gradient.addColorStop(0, "rgba(0, 229, 255, 0.055)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const maxDistance = width < 520 ? 110 : 150;
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (!staticFrame) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
      }
      const mx = (mouse.x - 0.5) * width * 0.035;
      const my = (mouse.y - 0.5) * height * 0.035;
      for (let j = i + 1; j < nodes.length; j += 1) {
        const other = nodes[j];
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < maxDistance) {
          const alpha = (1 - distance / maxDistance) * 0.22;
          context.strokeStyle = "rgba(0, 229, 255, " + alpha + ")";
          context.lineWidth = 0.6;
          context.beginPath();
          context.moveTo(node.x + mx, node.y + my);
          context.lineTo(other.x + mx, other.y + my);
          context.stroke();
        }
      }
      const color = node.hue === "purple" ? colors.purple : colors.cyan;
      context.fillStyle = color;
      context.globalAlpha = 0.9;
      context.beginPath();
      context.arc(node.x + mx, node.y + my, node.r, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
    }
  }

  function loop() {
    draw(false);
    raf = requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse = {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
      active: true,
    };
  });

  canvas.addEventListener("pointerleave", () => {
    mouse = { x: 0.5, y: 0.5, active: false };
  });

  window.addEventListener("qg-theme-change", () => {
    readColors();
    if (reduceMotion) draw(true);
  });

  readColors();
  resize();
  if (!reduceMotion) loop();

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      resize();
    }).observe(frame);
  } else {
    window.addEventListener("resize", resize);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else if (!reduceMotion) {
      loop();
    }
  });
}
