/* Qisheng Guo — Portfolio 2026
   Small, dependency-free interactions. */

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ---------- */
  const header = document.querySelector("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  const menuClose = document.querySelector("[data-menu-close]");

  if (menuToggle && mobileMenu) {
    const setMenu = (open) => {
      document.body.classList.toggle("menu-open", open);
      mobileMenu.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileMenu.setAttribute("aria-hidden", String(!open));
      if (open) {
        menuClose?.focus();
      } else if (document.activeElement && mobileMenu.contains(document.activeElement)) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener("click", () => setMenu(true));
    menuClose?.addEventListener("click", () => setMenu(false));
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMenu(false);
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024 && mobileMenu.classList.contains("is-open")) {
        setMenu(false);
      }
    });
  }

  /* ---------- Hero title: words and characters ---------- */
  const heroTitle = document.querySelector("[data-hero-title]");
  if (heroTitle) {
    const label = heroTitle.textContent.trim();
    const words = label.split(/\s+/);
    heroTitle.textContent = "";
    let index = 0;

    words.forEach((word, wordIndex) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "word";
      wordSpan.setAttribute("aria-hidden", "true");
      Array.from(word).forEach((char) => {
        const wrap = document.createElement("span");
        wrap.className = "char-wrap";
        const inner = document.createElement("span");
        inner.className = "char";
        inner.textContent = char;
        inner.style.setProperty("--i", String(index));
        index += 1;
        wrap.appendChild(inner);
        wordSpan.appendChild(wrap);
      });
      heroTitle.appendChild(wordSpan);
      if (wordIndex < words.length - 1) {
        heroTitle.appendChild(document.createTextNode(" "));
      }
    });

    heroTitle.setAttribute("aria-label", label);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => heroTitle.classList.add("is-ready"));
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  if (revealItems.length) {
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
      );
      revealItems.forEach((item) => observer.observe(item));
    }
  }

  /* ---------- Media loading / low-quality placeholders ---------- */
  const markMediaLoaded = (img) => {
    const media = img.closest(".media");
    if (media) media.classList.add("is-loaded");
  };

  document.querySelectorAll(".media img").forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      markMediaLoaded(img);
    } else {
      img.addEventListener("load", () => markMediaLoaded(img), { once: true });
      img.addEventListener("error", () => markMediaLoaded(img), { once: true });
    }
  });

  /* ---------- Work filters ---------- */
  const workGrid = document.querySelector("[data-work-grid]");
  if (workGrid) {
    const cards = Array.from(workGrid.querySelectorAll(".work-card"));
    const buttons = Array.from(document.querySelectorAll("[data-filter]"));
    const status = document.querySelector("[data-filter-status]");

    const applyFilter = (key) => {
      let count = 0;
      cards.forEach((card) => {
        const tags = (card.dataset.tags || "").split(/\s+/);
        const show = key === "all" || tags.includes(key);
        if (show) {
          count += 1;
          card.hidden = false;
          card.classList.add("is-visible");
          if (!reduceMotion && typeof card.animate === "function") {
            card.animate(
              [
                { opacity: 0, transform: "translateY(12px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            );
          }
        } else {
          card.hidden = true;
        }
      });

      if (status) {
        status.textContent = `Showing ${String(count).padStart(2, "0")} ${count === 1 ? "project" : "projects"}`;
      }
      buttons.forEach((button) => {
        const active = button.dataset.filter === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => applyFilter(button.dataset.filter || "all"));
    });
  }

  /* ---------- Archive accordion ---------- */
  const archiveButtons = Array.from(document.querySelectorAll("[data-archive-button]"));
  archiveButtons.forEach((button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls") || "");
    if (!panel) return;

    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      if (reduceMotion) {
        button.setAttribute("aria-expanded", String(!open));
        panel.style.height = open ? "0px" : "auto";
        return;
      }
      if (open) {
        panel.style.height = `${panel.scrollHeight}px`;
        requestAnimationFrame(() => {
          panel.style.height = "0px";
        });
        button.setAttribute("aria-expanded", "false");
      } else {
        button.setAttribute("aria-expanded", "true");
        panel.style.height = `${panel.scrollHeight}px`;
        const onEnd = (event) => {
          if (event.propertyName === "height") {
            panel.style.height = "auto";
            panel.removeEventListener("transitionend", onEnd);
          }
        };
        panel.addEventListener("transitionend", onEnd);
      }
    });
  });

  /* ---------- Back to top ---------- */
  const backTop = document.querySelector("[data-back-top]");
  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Scroll progress on case studies ---------- */
  if (document.body.classList.contains("page-project")) {
    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${value})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  /* ---------- Case study contents rail ---------- */
  const railLinks = Array.from(document.querySelectorAll("[data-rail-link]"));
  if (railLinks.length) {
    const railSections = railLinks
      .map((link) => document.getElementById(link.dataset.railLink))
      .filter(Boolean);

    const setRailActive = () => {
      if (!railSections.length) return;
      const marker = window.scrollY + 180;
      let active = railSections[0].id;
      railSections.forEach((section) => {
        if (section.offsetTop <= marker) active = section.id;
      });
      railLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.railLink === active);
      });
    };

    setRailActive();
    window.addEventListener("scroll", setRailActive, { passive: true });
    window.addEventListener("resize", setRailActive);
  }

  /* ---------- Lightbox ---------- */
  const lightbox = document.querySelector("[data-lightbox-root]");
  const triggers = Array.from(document.querySelectorAll("[data-lightbox]"));
  if (lightbox && triggers.length) {
    const image = lightbox.querySelector("[data-lightbox-img]");
    const caption = lightbox.querySelector("[data-lightbox-caption]");
    const closeButton = lightbox.querySelector("[data-lightbox-close]");
    const prevButton = lightbox.querySelector("[data-lightbox-prev]");
    const nextButton = lightbox.querySelector("[data-lightbox-next]");
    let current = 0;
    let lastFocus = null;

    const render = (index) => {
      current = (index + triggers.length) % triggers.length;
      const trigger = triggers[current];
      image.src = trigger.getAttribute("href") || "";
      image.alt = trigger.dataset.alt || "";
      caption.textContent = trigger.dataset.caption || "";
      caption.hidden = !trigger.dataset.caption;
    };

    const open = (index) => {
      lastFocus = document.activeElement;
      render(index);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      closeButton.focus();
    };

    const close = () => {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    const step = (delta) => render(current + delta);

    triggers.forEach((trigger, index) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        open(index);
      });
    });

    closeButton.addEventListener("click", close);
    prevButton.addEventListener("click", () => step(-1));
    nextButton.addEventListener("click", () => step(1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) close();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "Tab") {
        const focusables = [closeButton, prevButton, nextButton];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
