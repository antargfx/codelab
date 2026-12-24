(function () {
  "use strict";

  /* =============================
     Ensure fonts are loaded once (replaces the render-blocking
     @import that used to live in main-header.css)
  ============================== */
  if (!document.querySelector('link[href*="fonts.googleapis.com/css"]')) {
    const head = document.head;
    [
      ["preconnect", "https://fonts.googleapis.com"],
      ["preconnect", "https://fonts.gstatic.com", true],
    ].forEach(([rel, href, cors]) => {
      const l = document.createElement("link");
      l.rel = rel;
      l.href = href;
      if (cors) l.crossOrigin = "anonymous";
      head.appendChild(l);
    });
    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap";
    head.appendChild(font);
  }

  function initHeader() {
    if (document.getElementById("header")) return; // never inject twice

    const path = location.pathname;
    const isHome = path === "/" || path.endsWith("/index.html") || path === "/index.html";
    const link = (hash) => (isHome ? `#${hash}` : `/#${hash}`);

    /* =============================
       Inject Header
    ============================== */
    document.body.insertAdjacentHTML(
      "afterbegin",
      `
<header id="header">
  <div class="container header-content">
    <a href="${isHome ? "#home" : "/"}" class="logo" aria-label="Antar GFX – Home">
      <span class="logo-text">Antar</span><span class="logo-accent">GFX</span>
    </a>

    <nav class="nav" id="nav" aria-label="Main navigation">
      <a href="${link("home")}" class="nav-link" data-section="home">Home</a>
      <a href="${link("about")}" class="nav-link" data-section="about">About</a>
      <a href="${link("projects")}" class="nav-link" data-section="projects">Projects</a>

      <div class="nav-item has-submenu">
        <button type="button" class="nav-link submenu-toggle" aria-haspopup="true" aria-expanded="false" aria-controls="toolsSubmenu">
          <span>Tools</span>
          <svg class="dropdown-icon" viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>

        <div class="submenu" id="toolsSubmenu">
          <a href="https://antargfx.github.io/stockmeta">StockMeta</a>
          <a href="https://antargfx.github.io/events.html">Events</a>
          <a href="https://antargfx.github.io/imggen">ImgGen</a>
          <a href="https://antargfx.github.io/vidgen">VidGen</a>
          <a href="https://antargfx.github.io/software.html">Software</a>
          <a href="https://antargfx.github.io/qr-scanner">Online QR Scanner</a>
        </div>
      </div>

      <a href="${link("contact")}" class="nav-link" data-section="contact">Contact</a>
      <a href="${link("contact")}" class="btn btn-primary btn-cta">Hire Me</a>
    </nav>

    <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="nav">
      <svg class="menu-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
      <svg class="close-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="display:none;">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  </div>
</header>
`
    );

    const header = document.getElementById("header");
    const nav = document.getElementById("nav");
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const menuIcon = mobileMenuBtn.querySelector(".menu-icon");
    const closeIcon = mobileMenuBtn.querySelector(".close-icon");
    const submenus = header.querySelectorAll(".has-submenu");

    /* =============================
       Mobile menu toggle
    ============================== */
    function setMenu(open) {
      nav.classList.toggle("open", open);
      header.classList.toggle("menu-open", open);
      menuIcon.style.display = open ? "none" : "block";
      closeIcon.style.display = open ? "block" : "none";
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      mobileMenuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (!open) closeSubmenus();
    }

    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenu(!nav.classList.contains("open"));
    });

    /* close the mobile menu after choosing a link */
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => setMenu(false))
    );

    /* reset when resizing up to desktop */
    const desktopMq = window.matchMedia("(min-width: 768px)");
    const onMq = () => { if (desktopMq.matches) setMenu(false); };
    if (desktopMq.addEventListener) desktopMq.addEventListener("change", onMq);
    else desktopMq.addListener(onMq);

    /* =============================
       Submenu toggle (ALL devices)
    ============================== */
    function closeSubmenus(except) {
      submenus.forEach((item) => {
        if (item === except) return;
        item.classList.remove("open");
        item.querySelector(".submenu-toggle")?.setAttribute("aria-expanded", "false");
      });
    }

    header.querySelectorAll(".submenu-toggle").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const item = btn.parentElement;
        const open = !item.classList.contains("open");
        closeSubmenus(item);
        item.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    /* close dropdown / menu when clicking outside */
    document.addEventListener("click", (e) => {
      if (header.contains(e.target)) {
        if (!e.target.closest(".has-submenu")) closeSubmenus();
        return;
      }
      closeSubmenus();
      if (nav.classList.contains("open")) setMenu(false);
    });

    /* close on Escape */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      closeSubmenus();
      if (nav.classList.contains("open")) {
        setMenu(false);
        mobileMenuBtn.focus();
      }
    });

    /* =============================
       Header background + active section
       (single rAF-throttled, passive scroll listener)
    ============================== */
    const sectionIds = ["home", "about", "projects", "contact"];
    const sections = isHome
      ? sectionIds.map((id) => document.getElementById(id)).filter(Boolean)
      : [];
    const sectionLinks = header.querySelectorAll("[data-section]");

    function updateActive(id) {
      sectionLinks.forEach((l) => {
        const active = l.getAttribute("data-section") === id;
        l.classList.toggle("active", active);
        if (active) l.setAttribute("aria-current", "true");
        else l.removeAttribute("aria-current");
      });
    }

    let ticking = false;
    function onScroll() {
      header.classList.toggle("scrolled", window.scrollY > 20);

      if (sections.length) {
        const offset = header.offsetHeight + window.innerHeight * 0.25;
        let current = sections[0].id;
        for (const sec of sections) {
          if (sec.getBoundingClientRect().top <= offset) current = sec.id;
        }
        updateActive(current);
      }
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );

    onScroll(); // correct state on load / when restored mid-page
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader);
  } else {
    initHeader();
  }
})();
