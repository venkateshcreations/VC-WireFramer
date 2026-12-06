(() => {
  "use strict";

  const gallery = [
    {
      src: "images/app-dashboard.png",
      kicker: "WORKSPACE",
      title: "Orbit Dashboard",
      alt: "The VC-WireFramer workspace showing the Orbit Dashboard template, component library, canvas and properties panel.",
      caption: "The Edit workspace with the Orbit Dashboard template open: components on the left, the board in the center and properties on the right."
    },
    {
      src: "images/components-library.png",
      kicker: "COMPONENT LIBRARY",
      title: "Navigation Components",
      alt: "The VC-WireFramer component library filtered to Navigation components.",
      caption: "Filter to Navigation, Forms, Data or Mobile and drop editable blocks straight onto the board. No asset hunting, no placeholder library to groom."
    },
    {
      src: "images/mobile-flow.png",
      kicker: "BOARDS",
      title: "Roam Mobile Boards",
      alt: "The Roam Mobile board workspace with phone screens arranged across the canvas and mobile components in the library.",
      caption: "Phone boards sit side by side with the mobile component set and properties close at hand. Presets cover desktop, laptop, phone, tablet, square, slide and custom sizes."
    },
    {
      src: "images/prototype-flow.png",
      kicker: "PROTOTYPE",
      title: "Acme Onboarding Flow",
      alt: "The Prototype flow dialog showing three linked onboarding boards, five links and a start badge.",
      caption: "The flow map for the three-board Acme Onboarding Flow: five links, one start screen and every destination visible at a glance."
    },
    {
      src: "images/export-dialog.png",
      kicker: "EXPORT",
      title: "Northstar Landing Export",
      alt: "The Export dialog over the Northstar Landing board, showing PNG, PDF, SVG and project formats.",
      caption: "Export one board or many: PNG and raster PDF from 1x to 4x, editable SVG, or a complete .vcwf project copy for handoff and archive."
    },
    {
      src: "images/templates.png",
      kicker: "TEMPLATES",
      title: "Start from a Template",
      alt: "The New from Template gallery showing SaaS landing, dashboard, mobile app, onboarding, product page and brainstorm starting points.",
      caption: "The New from Template gallery includes SaaS landing, dashboard, mobile app, onboarding flow, product page and brainstorm."
    }
  ];

  const query = (selector, root = document) => root.querySelector(selector);
  const queryAll = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const pad = (value) => String(value).padStart(2, "0");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function initHeader() {
    const header = query(".site-header");
    if (!header) return;

    let frame = 0;
    const sync = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      frame = 0;
    };
    const requestSync = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", requestSync, { passive: true });
  }

  function initNavigation() {
    const toggle = query(".nav-toggle");
    const nav = query("#site-nav");
    if (!toggle || !nav) return;

    const close = (restoreFocus = false) => {
      if (!document.body.classList.contains("nav-open")) return;
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      if (restoreFocus) toggle.focus();
    };

    toggle.addEventListener("click", () => {
      const open = !document.body.classList.contains("nav-open");
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
        event.preventDefault();
        close(true);
      }
    });

    const desktop = window.matchMedia("(min-width: 981px)");
    const handleDesktop = (event) => {
      if (event.matches) close();
    };

    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", handleDesktop);
    } else {
      desktop.addListener(handleDesktop);
    }
  }

  function initActiveNavigation() {
    const links = queryAll('.site-nav a[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;

    const entries = links
      .map((link) => {
        const section = query(link.getAttribute("href"));
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    if (!entries.length) return;

    const setActive = (activeLink) => {
      entries.forEach(({ link }) => {
        const active = link === activeLink;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const observer = new IntersectionObserver(
      (records) => {
        const visible = records
          .filter((record) => record.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;

        const match = entries.find(({ section }) => section === visible.target);
        if (match) setActive(match.link);
      },
      { rootMargin: "-42% 0px -50% 0px", threshold: 0 }
    );

    entries.forEach(({ section }) => observer.observe(section));
  }

  function initReveals() {
    const items = queryAll(".reveal");
    if (!items.length) return;

    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (records, instance) => {
        records.forEach((record) => {
          if (!record.isIntersecting) return;
          record.target.classList.add("is-visible");
          instance.unobserve(record.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    items.forEach((item) => observer.observe(item));
  }

  function initTour() {
    const tabs = queryAll(".tour-tab");
    const image = query("#tour-image");
    if (!tabs.length || !image) return;

    const kicker = query("#tour-kicker");
    const caption = query("#tour-caption");
    const current = query("#tour-current");
    const total = query(".tour-counter-total");
    const panel = query("#tour-panel");
    const stageButton = query("#tour-stage-button");
    const activeIndex = Math.max(
      0,
      tabs.findIndex((tab) => tab.classList.contains("is-active"))
    );
    let selectedIndex = activeIndex;
    let loadToken = 0;

    if (total) total.textContent = `/ ${pad(gallery.length)}`;

    const render = (index) => {
      const item = gallery[index];
      const tab = tabs.find((candidate) => Number(candidate.dataset.gallery) === index);
      if (!item || !tab) return;

      const token = ++loadToken;
      const loader = new Image();
      const apply = () => {
        if (token !== loadToken) return;

        image.src = item.src;
        image.alt = item.alt;
        if (kicker) kicker.textContent = item.kicker;
        if (caption) caption.textContent = item.caption;
        if (current) current.textContent = pad(index + 1);
        if (stageButton) {
          stageButton.dataset.open = String(index);
          stageButton.setAttribute("aria-label", `Open ${item.title} full size`);
        }
        if (panel) panel.setAttribute("aria-labelledby", tab.id);
        image.classList.remove("is-swapping");
      };

      image.classList.add("is-swapping");
      loader.addEventListener("load", apply, { once: true });
      loader.addEventListener("error", apply, { once: true });
      loader.src = item.src;
    };

    const select = (index, options = {}) => {
      const tab = tabs[index];
      if (!tab) return;

      selectedIndex = index;
      tabs.forEach((candidate, candidateIndex) => {
        const active = candidateIndex === index;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-selected", String(active));
        candidate.tabIndex = active ? 0 : -1;
      });

      render(Number(tab.dataset.gallery));

      if (options.focus) tab.focus({ preventScroll: true });
      if (options.scroll) {
        tab.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "nearest",
          inline: "nearest"
        });
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(index));

      tab.addEventListener("keydown", (event) => {
        let next = null;

        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          next = (index + 1) % tabs.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          next = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          next = 0;
        } else if (event.key === "End") {
          next = tabs.length - 1;
        }

        if (next === null) return;
        event.preventDefault();
        select(next, { focus: true, scroll: true });
      });
    });

    if (tabs[selectedIndex]) {
      const item = gallery[Number(tabs[selectedIndex].dataset.gallery)];
      if (item && stageButton) {
        stageButton.setAttribute("aria-label", `Open ${item.title} full size`);
      }
    }
  }

  function initLightbox() {
    const dialog = query("#lightbox");
    if (!dialog) return;

    const image = query("#lightbox-image");
    const kicker = query("#lightbox-kicker");
    const title = query("#lightbox-title");
    const caption = query("#lightbox-caption");
    const counter = query("#lightbox-counter");
    const closeButton = query("#lightbox-close");
    const previousButton = query("#lightbox-prev");
    const nextButton = query("#lightbox-next");
    const triggers = queryAll("[data-open]");
    if (!image || !triggers.length) return;

    let index = 0;
    let lastTrigger = null;

    const preload = (galleryIndex) => {
      const item = gallery[galleryIndex];
      if (!item) return;
      const preloadImage = new Image();
      preloadImage.src = item.src;
    };

    const preloadNeighbours = () => {
      preload((index + 1) % gallery.length);
      preload((index - 1 + gallery.length) % gallery.length);
    };

    const render = () => {
      const item = gallery[index];
      if (!item) return;

      image.src = item.src;
      image.alt = item.alt;
      if (kicker) kicker.textContent = item.kicker;
      if (title) title.textContent = item.title;
      if (caption) caption.textContent = item.caption;
      if (counter) counter.textContent = `${pad(index + 1)} / ${pad(gallery.length)}`;
    };

    const open = (galleryIndex, trigger) => {
      index = Number.isInteger(galleryIndex)
        ? (galleryIndex + gallery.length) % gallery.length
        : 0;
      lastTrigger = trigger || document.activeElement;
      render();

      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }

      document.body.classList.add("lightbox-open");
      if (closeButton) closeButton.focus({ preventScroll: true });
      preloadNeighbours();
    };

    const unlock = () => {
      document.body.classList.remove("lightbox-open");
    };

    const restoreFocus = () => {
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus({ preventScroll: true });
        lastTrigger = null;
      }
    };

    const close = () => {
      if (!dialog.open) return;

      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
        restoreFocus();
      }

      unlock();
    };

    const move = (direction) => {
      index = (index + direction + gallery.length) % gallery.length;
      render();
      preloadNeighbours();
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        open(Number(trigger.dataset.open), trigger);
      });
    });

    if (closeButton) closeButton.addEventListener("click", close);
    if (previousButton) previousButton.addEventListener("click", () => move(-1));
    if (nextButton) nextButton.addEventListener("click", () => move(1));

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) close();
    });

    dialog.addEventListener("cancel", unlock);

    dialog.addEventListener("close", () => {
      unlock();
      restoreFocus();
    });

    document.addEventListener("keydown", (event) => {
      if (!dialog.open) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      }
    });
  }

  function initYear() {
    const year = query("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  initHeader();
  initNavigation();
  initActiveNavigation();
  initReveals();
  initTour();
  initLightbox();
  initYear();
})();
