// ===== Projects Data =====
const projects = [
    {
        title: 'Premium Sneaker Social Media Ad Design',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/f1e9c0231763265.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/231763265/Premium-Sneaker-Social-Media-Ad-Design',
        category: 'Social Media',
        appreciations: 22,
        views: 30,
    },
    {
        title: 'Headphone Social Media Post Design',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/a64d22231656785.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/231656785/Headphone-Social-Media-Post-Design',
        category: 'Social Media',
        appreciations: 5,
        views: 69,
    },
    {
        title: 'Natural Skincare Serum Design',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/cf7813231433745.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/231433745/Natural-Skincare-Serum-Social-Media-Post-Design',
        category: 'Product Design',
        appreciations: 1,
        views: 13,
    },
    {
        title: 'Luxury Watch Social Media Design',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/92aedd231226917.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/231226917/Luxury-Watch-Social-Media-Post-Design',
        category: 'Social Media',
        appreciations: 2,
        views: 25,
    },
    {
        title: 'Wireless Headphone Ad Banner',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/1dd41d229439645.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/229439645/Wireless-Headphone-Ad-Banner-Social-Media-Design',
        category: 'Ad Banner',
        appreciations: 5,
        views: 64,
    },
    {
        title: 'Burger Ad Design Social Media',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/3e0aca228978301.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/228978301/Burger-Ad-Design-Social-Media-Post-Promotion',
        category: 'Food Design',
        appreciations: 2,
        views: 22,
    },
    {
        title: 'Luxury Green Perfume Design',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/0d8d4f231163239.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/231163239/Luxury-Green-Perfume-Social-Media-Post-Design',
        category: 'Product Design',
        appreciations: 6,
        views: 116,
    },
    {
        title: 'Hot & Spicy Burger Ad Design',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/607e4a229430837.Y3JvcCw0MjYxLDMzMzMsMzY5LDA.jpg',
        link: 'https://www.behance.net/gallery/229430837/Hot-Spicy-Burger-Social-Media-Ad-Design',
        category: 'Food Design',
        appreciations: 4,
        views: 23,
    },
    {
        title: 'ESCAPE - Sportswear Brand Identity',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/c2ccbf228334107.Y3JvcCw4MDgsNjMyLDAsMA.jpg',
        link: 'https://www.behance.net/gallery/228334107/ESCAPE-Sportswear-Brand-Identity',
        category: 'Branding',
        appreciations: 2,
        views: 17,
    },
    {
        title: 'ESCAPE – Futuristic Sportswear Branding',
        image: 'https://mir-s3-cdn-cf.behance.net/projects/404/1593a5227978245.Y3JvcCwzMzY3LDI2MzMsMCww.jpg',
        link: 'https://www.behance.net/gallery/227978245/ESCAPE-Futuristic-Sportswear-Branding',
        category: 'Branding',
        appreciations: 5,
        views: 15,
    },
];

// ===== Helpers =====
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mqTablet = window.matchMedia('(min-width: 640px)');
const mqDesktop = window.matchMedia('(min-width: 1024px)');

const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ===== Initialize =====
function init() {
    initRevealAnimations();
    initSkillBars();
    initSlideshow();
    initContactForm();
    initBackToTop();
    setCurrentYear();
}

// ===== Reveal Animations =====
function initRevealAnimations() {
    const elements = document.querySelectorAll('.animate-fadeInUp, .animate-slideInLeft, .animate-scaleIn');
    if (!elements.length) return;

    const finish = (el) => el.classList.add('in-view', 'is-done');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        elements.forEach(finish);
        return;
    }

    elements.forEach((el) => {
        // Once the entrance animation ends, drop it so hover transforms work again.
        el.addEventListener('animationend', (e) => {
            if (e.target === el) el.classList.add('is-done');
        });
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    elements.forEach((el) => observer.observe(el));

    // Safety net: never leave content invisible (e.g. animation blocked or tab in background).
    window.addEventListener('load', () => {
        setTimeout(() => {
            document.querySelectorAll('.in-view:not(.is-done)').forEach((el) => el.classList.add('is-done'));
        }, 3000);
    }, { once: true });
}

// ===== Skill Bars =====
function initSkillBars() {
    const bars = document.querySelectorAll('.skill-progress');
    if (!bars.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        bars.forEach((bar) => bar.classList.add('is-filled'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const bar = entry.target.querySelector('.skill-progress');
                setTimeout(() => bar.classList.add('is-filled'), 300);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    bars.forEach((bar) => observer.observe(bar.parentElement));
}

// ===== Slideshow =====
const AUTO_SLIDE_DELAY = 5000;
const SLIDE_DURATION = 500;

let currentSlide = 0;
let itemsPerSlide = 3;
let isAnimating = false;
let autoSlideTimer = null;
let isPaused = false;
let inViewport = false;

let slideshowTrack, slideshowIndicators, slideshowContainer, slideshowWrapper;

function initSlideshow() {
    slideshowTrack = document.getElementById('slideshowTrack');
    slideshowIndicators = document.getElementById('slideshowIndicators');
    slideshowContainer = document.getElementById('slideshowContainer');
    if (!slideshowTrack || !slideshowIndicators || !slideshowContainer) return;

    slideshowWrapper = slideshowContainer.closest('.slideshow-wrapper');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    itemsPerSlide = getItemsPerSlide();
    renderProjects();
    renderIndicators();
    updateSlidePosition();
    initTouchSwipe();

    prevBtn?.addEventListener('click', () => {
        if (isAnimating) return;
        prevSlide();
        resetAutoSlide();
    });

    nextBtn?.addEventListener('click', () => {
        if (isAnimating) return;
        nextSlide();
        resetAutoSlide();
    });

    // Keyboard support
    slideshowWrapper?.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { prevSlide(); resetAutoSlide(); }
        if (e.key === 'ArrowRight') { nextSlide(); resetAutoSlide(); }
    });

    // Pause on hover / focus
    slideshowWrapper?.addEventListener('mouseenter', () => { isPaused = true; });
    slideshowWrapper?.addEventListener('mouseleave', () => { isPaused = false; });
    slideshowWrapper?.addEventListener('focusin', () => { isPaused = true; });
    slideshowWrapper?.addEventListener('focusout', () => { isPaused = false; });

    // Re-layout only when the breakpoint actually changes
    const onBreakpointChange = () => {
        const newItems = getItemsPerSlide();
        if (newItems === itemsPerSlide) return;
        itemsPerSlide = newItems;
        currentSlide = Math.min(currentSlide, getTotalSlides() - 1);
        renderIndicators();
        updateSlidePosition(false);
    };
    [mqTablet, mqDesktop].forEach((mq) => {
        if (mq.addEventListener) mq.addEventListener('change', onBreakpointChange);
        else mq.addListener(onBreakpointChange);
    });

    // Only autoplay while visible on screen; preload all slide images once the section is near.
    if ('IntersectionObserver' in window) {
        let imagesPrimed = false;
        new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                inViewport = entry.isIntersecting;
                if (inViewport && !imagesPrimed) {
                    imagesPrimed = true;
                    slideshowTrack.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
                }
            });
        }, { rootMargin: '300px 0px' }).observe(slideshowContainer);
    } else {
        inViewport = true;
    }

    startAutoSlide();
}

function initTouchSwipe() {
    let touchStartX = 0;
    let touchStartY = 0;

    slideshowContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
        isPaused = true;
    }, { passive: true });

    slideshowContainer.addEventListener('touchend', (e) => {
        const dx = touchStartX - e.changedTouches[0].clientX;
        const dy = touchStartY - e.changedTouches[0].clientY;
        isPaused = false;

        // Horizontal swipe only (ignore vertical scrolling)
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && !isAnimating) {
            dx > 0 ? nextSlide() : prevSlide();
            resetAutoSlide();
        }
    }, { passive: true });
}

function getItemsPerSlide() {
    if (mqDesktop.matches) return 3;
    if (mqTablet.matches) return 2;
    return 1;
}

function getTotalSlides() {
    return Math.max(1, Math.ceil(projects.length / itemsPerSlide));
}

function renderProjects() {
    slideshowTrack.innerHTML = projects.map((project, index) => {
        const title = escapeHTML(project.title);
        return `
        <div class="project-slide" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${projects.length}">
            <a href="${escapeHTML(project.link)}" target="_blank" rel="noopener noreferrer" class="project-card">
                <div class="project-image-wrapper">
                    <img src="${escapeHTML(project.image)}" alt="${title}" class="project-image" width="808" height="632" loading="lazy" decoding="async">
                    <div class="project-overlay">
                        <span>
                            View Project
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                                <polyline points="15 3 21 3 21 9"/>
                                <line x1="10" y1="14" x2="21" y2="3"/>
                            </svg>
                        </span>
                    </div>
                    <span class="project-category">${escapeHTML(project.category)}</span>
                </div>
                <div class="project-content">
                    <h3 class="project-title">${title}</h3>
                </div>
            </a>
        </div>`;
    }).join('');

    // Fade images in once loaded (avoids half-painted images popping in)
    slideshowTrack.querySelectorAll('.project-image').forEach((img) => {
        const done = () => img.classList.add('is-loaded');
        if (img.complete && img.naturalWidth) done();
        else {
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
        }
    });
}

function renderIndicators() {
    const totalSlides = getTotalSlides();
    slideshowIndicators.innerHTML = Array.from({ length: totalSlides }, (_, i) =>
        `<button type="button" class="indicator" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>`
    ).join('');

    slideshowIndicators.querySelectorAll('.indicator').forEach((indicator) => {
        indicator.addEventListener('click', () => {
            if (!isAnimating) goToSlide(parseInt(indicator.dataset.slide, 10));
        });
    });
}

function updateSlidePosition(animate = true) {
    // Clamp so the last page is always full (no empty space at the end)
    const maxStart = Math.max(0, projects.length - itemsPerSlide);
    const startIndex = Math.min(currentSlide * itemsPerSlide, maxStart);
    const offset = startIndex * (100 / itemsPerSlide);

    if (!animate) slideshowTrack.style.transition = 'none';
    slideshowTrack.style.transform = `translateX(-${offset}%)`;
    if (!animate) {
        void slideshowTrack.offsetWidth; // flush
        slideshowTrack.style.transition = '';
    }

    // Hide off-screen cards from keyboard / screen readers
    slideshowTrack.querySelectorAll('.project-slide').forEach((slide, i) => {
        const visible = i >= startIndex && i < startIndex + itemsPerSlide;
        slide.setAttribute('aria-hidden', String(!visible));
        const link = slide.querySelector('a');
        if (link) link.tabIndex = visible ? 0 : -1;
    });

    slideshowIndicators.querySelectorAll('.indicator').forEach((indicator, index) => {
        const active = index === currentSlide;
        indicator.classList.toggle('active', active);
        if (active) indicator.setAttribute('aria-current', 'true');
        else indicator.removeAttribute('aria-current');
    });
}

function lockAnimation() {
    isAnimating = true;
    setTimeout(() => { isAnimating = false; }, SLIDE_DURATION);
}

function nextSlide() {
    lockAnimation();
    currentSlide = (currentSlide + 1) % getTotalSlides();
    updateSlidePosition();
}

function prevSlide() {
    lockAnimation();
    currentSlide = (currentSlide - 1 + getTotalSlides()) % getTotalSlides();
    updateSlidePosition();
}

function goToSlide(index) {
    lockAnimation();
    currentSlide = index;
    updateSlidePosition();
    resetAutoSlide();
}

function startAutoSlide() {
    if (prefersReducedMotion) return;
    clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(() => {
        if (!isAnimating && !isPaused && inViewport && !document.hidden) nextSlide();
    }, AUTO_SLIDE_DELAY);
}

function resetAutoSlide() {
    startAutoSlide();
}

// ===== Contact Form =====
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const field = (id) => contactForm.elements.namedItem(id).value.trim();
        const name = field('name');
        const email = field('email');
        const subject = field('subject');
        const message = field('message');

        const recipientEmail = 'antar.gfx@gmail.com';
        const emailSubject = encodeURIComponent(subject);
        const emailBody = encodeURIComponent(
            `Hi Antar,\n\n${message}\n\n---\nFrom: ${name}\nEmail: ${email}`
        );

        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        if (isMobile) {
            // Open default mail app
            window.location.href = `mailto:${recipientEmail}?subject=${emailSubject}&body=${emailBody}`;
        } else {
            // Open Gmail compose in a new tab on desktop; fall back to mailto if blocked
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipientEmail}&su=${emailSubject}&body=${emailBody}`;
            const win = window.open(gmailUrl, '_blank');
            if (win) win.opener = null;
            else window.location.href = `mailto:${recipientEmail}?subject=${emailSubject}&body=${emailBody}`;
        }

        showToast();
        setTimeout(() => contactForm.reset(), 500);
    });
}

let toastTimer;
function showToast() {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}

// ===== Back to Top =====
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    let ticking = false;
    const update = () => {
        btn.classList.toggle('show', window.scrollY > 600);
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
        }
    }, { passive: true });

    btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        history.replaceState(null, '', location.pathname + location.search);
    });

    update();
}

// ===== Current Year =====
function setCurrentYear() {
    const el = document.getElementById('currentYear');
    if (el) el.textContent = new Date().getFullYear();
}

// ===== Boot =====
// Runs last so every top-level binding above is initialised.
// Loaded with `defer`, so the DOM is ready; still guard for direct (non-deferred) inclusion.
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
