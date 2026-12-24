(function () {
  "use strict";

  function initFooter() {
    // Skip if the page already has a footer (e.g. index.html ships a static one)
    if (document.querySelector("footer.footer")) {
      setYear();
      return;
    }

    // ===== PAGE LAYOUT (sticky footer) =====
    document.documentElement.style.height = "100%";
    document.body.style.minHeight = "100vh";
    document.body.style.display = "flex";
    document.body.style.flexDirection = "column";

    // Wrap existing content inside <main> if not present
    // (leaves the fixed #header, scripts and styles where they are)
    let main = document.querySelector("main");
    if (!main) {
      main = document.createElement("main");
      Array.from(document.body.childNodes).forEach((node) => {
        if (
          node.nodeType === 1 &&
          (node.id === "header" || /^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(node.nodeName))
        ) return;
        main.appendChild(node);
      });
      const header = document.getElementById("header");
      if (header && header.parentNode === document.body) header.after(main);
      else document.body.prepend(main);
    }
    main.style.flex = "1 0 auto";

    // ===== Inject CSS (once) =====
    if (!document.getElementById("main-footer-styles")) {
      const style = document.createElement("style");
      style.id = "main-footer-styles";
      style.textContent = `
        .footer {
          flex-shrink: 0;
          padding: 2rem 0;
          margin-top: 2rem;
          background: hsl(0, 0%, 12%);
          color: #fff;
          font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
        }
        .footer *, .footer *::before, .footer *::after { box-sizing: border-box; }
        .footer .footer-content {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1rem;
        }
        @media (min-width: 768px) {
          .footer .footer-content {
            flex-direction: row;
            justify-content: space-between;
          }
        }
        .footer a { text-decoration: none; }
        .footer .footer-logo {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.25rem;
          font-weight: 700;
        }
        .footer .footer-logo-text { color: #fff; }
        .footer .footer-logo-accent { color: hsl(18, 100%, 60%); }
        .footer .footer-copyright {
          margin: 0;
          font-size: 0.875rem;
          color: rgba(255,255,255,0.7);
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.25rem;
        }
        .footer .heart-icon { color: hsl(18, 100%, 60%); display: block; }
        .footer .footer-back-to-top {
          font-size: 0.875rem;
          color: rgba(255,255,255,0.7);
          transition: color 0.3s ease;
        }
        .footer .footer-back-to-top:hover { color: hsl(18, 100%, 60%); }
      `;
      document.head.appendChild(style);
    }

    // ===== Inject HTML =====
    const footer = document.createElement("footer");
    footer.className = "footer";
    footer.innerHTML = `
      <div class="footer-content">
        <a href="/" class="footer-logo" aria-label="Antar GFX – Home">
          <span class="footer-logo-text">Antar</span><span class="footer-logo-accent">GFX</span>
        </a>

        <p class="footer-copyright">
          © <span id="currentYear">${new Date().getFullYear()}</span> Antar Saha. Made with
          <svg class="heart-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="love">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
          </svg>
        </p>

        <a href="#" class="footer-back-to-top">Pixels with purpose.</a>
      </div>
    `;

    // Smooth scroll to top without leaving "#" in the URL
    footer.querySelector(".footer-back-to-top").addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    main.after(footer);
  }

  function setYear() {
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFooter);
  } else {
    initFooter();
  }
})();
