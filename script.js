/* ==========================================================================
   INTERACTIVE LOGIC - PREMIUM GLASSMORPHISM PORTFOLIO
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initHeroEntrance();
    initHeroVideo();
    initCustomCursor();
    initMobileNav();
    initScrollEffects();
    initTechStackHover();
    initTestimonialsSlider();
    initProjectModals();
    initContactForm();
});

/* ==========================================================================
   0. HERO ENTRANCE ANIMATION TRIGGER
   ========================================================================== */
function initHeroEntrance() {
    // Small delay to ensure paint is ready, then trigger all CSS entrance transitions
    requestAnimationFrame(() => {
        setTimeout(() => {
            document.body.classList.add('hero-loaded');
        }, 100);
    });
}

/* ==========================================================================
   0.5. HERO VIDEO LOOP & MOBILE AUTOPLAY RELIABILITY
   ========================================================================== */
function initHeroVideo() {
    const video = document.getElementById('hero-video');
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('loop', '');

    let isVideoInView = true;

    const tryPlay = () => {
        if (!isVideoInView) return;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
                // Mobile browsers may defer autoplay until first user interaction
                const resumeOnGesture = () => {
                    if (isVideoInView) video.play().catch(() => {});
                };
                document.addEventListener('touchstart', resumeOnGesture, { once: true, passive: true });
                document.addEventListener('click', resumeOnGesture, { once: true });
            });
        }
    };

    // Pause video while scrolled off-screen to keep mobile scrolling silky smooth
    if ('IntersectionObserver' in window) {
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isVideoInView = entry.isIntersecting;
                if (isVideoInView && !document.hidden) {
                    tryPlay();
                } else if (!video.paused) {
                    video.pause();
                }
            });
        }, { threshold: 0.05 });
        videoObserver.observe(video);
    }

    // Fallback loop handler for mobile browsers that occasionally ignore loop attr
    video.addEventListener('ended', () => {
        video.currentTime = 0;
        if (isVideoInView) video.play().catch(() => {});
    });

    // Resume smoothly when returning to the tab on mobile/desktop
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && isVideoInView && video.paused) {
            video.play().catch(() => {});
        } else if (document.hidden && !video.paused) {
            video.pause();
        }
    });

    if (video.readyState >= 2) {
        tryPlay();
    } else {
        video.addEventListener('canplay', tryPlay, { once: true });
        tryPlay();
    }
}

/* ==========================================================================
   1. CUSTOM GLASS CURSOR
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.querySelector('.glass-cursor');
    if (!cursor) return;

    // Only enable on devices with a precise hover pointer (desktop mice)
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        cursor.style.display = 'none';
        return;
    }

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursor.style.opacity = '1';
    });

    // Show cursor once mouse enters viewport
    document.addEventListener('mouseenter', () => {
        cursor.style.opacity = '1';
    });
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
    });

    // Hover grow effect on interactive elements
    const interactives = document.querySelectorAll('a, button, .btn, input, textarea, select, [role="button"]');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });

    // Click shrink effect
    document.addEventListener('mousedown', () => cursor.classList.add('click'));
    document.addEventListener('mouseup', () => cursor.classList.remove('click'));
}

/* ==========================================================================
   3. MOBILE NAVIGATION NAVIGATION MENU
   ========================================================================== */
function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('nav-menu');
    const navItems = document.querySelectorAll('.nav-item');

    if (!toggle || !menu) return;

    const closeMenu = () => {
        toggle.classList.remove('active');
        menu.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = toggle.classList.toggle('active');
        menu.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when clicking any link inside the menu
    const menuLinks = menu.querySelectorAll('a');
    menuLinks.forEach(item => {
        item.addEventListener('click', () => {
            closeMenu();

            // Set active class visually if it is a nav-item
            if (item.classList.contains('nav-item')) {
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');
            }
        });
    });

    // Close menu when clicking anywhere else
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !toggle.contains(e.target)) {
            closeMenu();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('active')) {
            closeMenu();
        }
    });

    // Reset mobile menu when resizing back to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 900 && menu.classList.contains('active')) {
            closeMenu();
        }
    });
}

/* ==========================================================================
   4. SCROLL REVEALS & PARALLAX EFFECT
   ========================================================================== */
function initScrollEffects() {
    const reveals = document.querySelectorAll('.reveal, .reveal-text');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section');

    let skillsAnimated = false;

    const activateElement = (el) => {
        el.classList.add('active');
        if (!skillsAnimated && (el.id === 'skills' || el.querySelector('.bar-circle'))) {
            skillsAnimated = true;
            animateSkillsCircles();
        }
    };

    let pendingReveals = Array.from(reveals);
    let sectionOffsets = [];
    let maxScroll = 0;

    // Cache layout metrics outside scroll frames to prevent forced reflows / FPS drops
    const measureSections = () => {
        sectionOffsets = Array.from(sections).map(sec => ({
            id: sec.getAttribute('id'),
            top: sec.offsetTop
        }));
        maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    };

    // 4.1. Reveal elements on viewport entrance (mobile-friendly low threshold)
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                activateElement(entry.target);
                revealObserver.unobserve(entry.target);
                pendingReveals = pendingReveals.filter(el => el !== entry.target);
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -15px 0px'
    });

    reveals.forEach(el => revealObserver.observe(el));

    // Fallback: reveal elements already visible/passed on load or fast mobile scroll
    const checkVisibleReveals = () => {
        if (pendingReveals.length === 0) return;
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        pendingReveals = pendingReveals.filter(el => {
            if (el.classList.contains('active')) return false;
            const rect = el.getBoundingClientRect();
            if (rect.top < viewportHeight - 10) {
                activateElement(el);
                revealObserver.unobserve(el);
                return false;
            }
            return true;
        });
    };

    // 4.2. Active nav item indicator on scroll (zero layout reads during scroll)
    let scrollTicking = false;
    let lastActiveId = '';
    const updateActiveNav = () => {
        if (sectionOffsets.length === 0) return;
        const y = window.scrollY;
        const scrollPos = y + Math.min(window.innerHeight * 0.35, 220);
        let currentId = sectionOffsets[0].id || '';

        for (let i = 0; i < sectionOffsets.length; i++) {
            if (sectionOffsets[i].top <= scrollPos) {
                currentId = sectionOffsets[i].id;
            }
        }

        // Ensure Contact highlights at the very bottom of the page
        if (y >= maxScroll - 40) {
            currentId = sectionOffsets[sectionOffsets.length - 1].id;
        }

        if (currentId !== lastActiveId) {
            lastActiveId = currentId;
            navItems.forEach(item => {
                item.classList.toggle('active', item.getAttribute('href') === `#${currentId}`);
            });
        }
    };

    const onScroll = () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(() => {
                checkVisibleReveals();
                updateActiveNav();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    };

    let resizeTimer = null;
    const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            measureSections();
            checkVisibleReveals();
            lastActiveId = '';
            updateActiveNav();
        }, 150);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', () => {
        measureSections();
        checkVisibleReveals();
        updateActiveNav();
    });
    measureSections();
    checkVisibleReveals();
    updateActiveNav();

    // 4.3. Animate Skill Progress Rings
    function animateSkillsCircles() {
        const circles = document.querySelectorAll('.bar-circle');
        circles.forEach(circle => {
            const percent = parseInt(circle.getAttribute('data-percent'), 10);
            const radius = circle.r.baseVal.value;
            const circumference = 2 * Math.PI * radius; // 314.159

            // Calculate offset stroke
            const offset = circumference - (percent / 100) * circumference;
            circle.style.strokeDasharray = `${circumference}`;
            circle.style.strokeDashoffset = `${offset}`;
        });
    }
}

/* ==========================================================================
   5. INTERACTIVE TECH STACK INFO
   ========================================================================== */
function initTechStackHover() {
    const techCards = document.querySelectorAll('.tech-icon-card');
    const displayBox = document.getElementById('tech-details-box');
    const nameEl = document.getElementById('tech-name');
    const descEl = document.getElementById('tech-description');

    if (!displayBox || !nameEl || !descEl) return;

    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    techCards.forEach(card => {
        const showDetails = () => {
            if (card.classList.contains('active-tech')) return;

            const name = card.getAttribute('data-name');
            const desc = card.getAttribute('data-desc');

            // Add subtle active layout styling
            techCards.forEach(c => c.classList.remove('active-tech'));
            card.classList.add('active-tech');

            // Animate detail swap
            displayBox.style.opacity = '0';
            displayBox.style.transform = 'translateY(5px)';

            setTimeout(() => {
                nameEl.textContent = name;
                descEl.textContent = desc;
                displayBox.style.opacity = '1';
                displayBox.style.transform = 'translateY(0)';
            }, 150);
        };

        if (supportsHover) {
            card.addEventListener('mouseenter', showDetails);
        }
        card.addEventListener('click', showDetails); // Touch & keyboard click support
    });
}

/* ==========================================================================
   6. TESTIMONIALS SLIDER CAROUSEL (DRAG & CLICKS)
   ========================================================================== */
function initTestimonialsSlider() {
    const wrapper = document.getElementById('testimonials-wrapper');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.getElementById('prev-testimonial');
    const nextBtn = document.getElementById('next-testimonial');
    const dotsContainer = document.getElementById('carousel-dots');

    if (!wrapper || slides.length === 0) return;

    let currentIndex = 0;
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let animationID = 0;

    // 6.1. Dynamically render carousel dot indicators
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
        const dot = document.createElement('div');
        dot.classList.add('carousel-dot');
        if (idx === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(idx));
        dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.carousel-dot');

    // Update layout on slide change
    function updateSlider() {
        wrapper.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === currentIndex);
        });
    }

    function goToSlide(index) {
        currentIndex = index;
        updateSlider();
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlider();
    }

    function prevSlide() {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateSlider();
    }

    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    // 6.2. Touch / Mouse Drag Support
    wrapper.addEventListener('touchstart', touchStart);
    wrapper.addEventListener('touchend', touchEnd);
    wrapper.addEventListener('touchmove', touchMove);

    wrapper.addEventListener('mousedown', dragStart);
    wrapper.addEventListener('mouseup', dragEnd);
    wrapper.addEventListener('mouseleave', dragEnd);
    wrapper.addEventListener('mousemove', dragMove);

    function dragStart(e) {
        isDragging = true;
        startX = e.clientX;
        wrapper.style.cursor = 'grabbing';
    }

    function dragEnd() {
        if (!isDragging) return;
        isDragging = false;
        wrapper.style.cursor = 'grab';
        evaluateDrag();
    }

    function dragMove(e) {
        if (!isDragging) return;
        const currentX = e.clientX;
        const diff = currentX - startX;
        // Limit movement
        if (Math.abs(diff) > 20) {
            e.preventDefault();
        }
    }

    function touchStart(e) {
        startX = e.touches[0].clientX;
        isDragging = true;
    }

    function touchEnd() {
        isDragging = false;
        evaluateDrag();
    }

    function touchMove(e) {
        if (!isDragging) return;
        const currentX = e.touches[0].clientX;
        const diff = currentX - startX;
        if (Math.abs(diff) > 15) {
            // prevent default scrolling
        }
    }

    function evaluateDrag() {
        // Evaluate swipe length threshold to slide next/prev
        const threshold = 80;
        const endX = isDragging ? startX : window.event.clientX || window.event.changedTouches?.[0]?.clientX;
        if (!endX) return;

        const diff = endX - startX;

        if (diff < -threshold) {
            nextSlide();
        } else if (diff > threshold) {
            prevSlide();
        }
    }

    // Auto loop slide reviews every 8 seconds
    let autoPlay = setInterval(nextSlide, 8000);

    // Pause autoplay on mouse hover
    const container = document.querySelector('.testimonials-slider-container');
    container.addEventListener('mouseenter', () => clearInterval(autoPlay));
    container.addEventListener('mouseleave', () => {
        autoPlay = setInterval(nextSlide, 8000);
    });
}

/* ==========================================================================
   7. PROJECT MODALS (CASE STUDY POPULATOR)
   ========================================================================== */
const PROJECTS_DATA = {
    "1": {
        title: "Aetheria Luxury Storefront",
        tag: "E-Commerce",
        client: "Aetheria Collective",
        role: "Lead Web Designer & Front-end Developer",
        duration: "3 Months",
        tech: ["Figma", "HTML5", "CSS3", "JavaScript", "Webflow"],
        visualClass: "gradient-blue",
        visualText: "Aetheria",
        overview: "Aetheria is an immersive online boutique designed for a high-end luxury watch brand. The project goals were to combine premium visuals, smooth cart dynamics, and frosted-glass surfaces to provide an online shopping experience matching the physical boutique's prestige.",
        challenges: "The primary challenge lay in maintaining a high-fidelity experience containing heavy video loops and animations without exceeding page budget guidelines, ensuring responsive rendering on high-density Retina screens down to mobile devices.",
        solution: "We solved the performance issues by lazy-loading visual details, serving assets in compressed WebP format, and utilizing pure CSS variables and hardware-accelerated transforms for overlays. Interactive triggers pull elements dynamically based on user scrolling offsets."
    },
    "2": {
        title: "Nova Wealth Platform",
        tag: "Fintech / Web3",
        client: "Nova Wealth Ltd.",
        role: "UI/UX Designer & Data Visualizer",
        duration: "4 Months",
        tech: ["Figma", "React", "JavaScript", "Sass", "Git"],
        visualClass: "gradient-gold",
        visualText: "Nova",
        overview: "Nova is a decentralized asset tracker presenting real-time price feeds, asset distributions, and encrypted records. We redesigned the UX structure to represent highly technical data via responsive grid systems and minimalist charts.",
        challenges: "Integrating real-time WebSocket pipelines into modular layouts without causing layout shifts or lag spikes, and ensuring color harmony under high information-density contexts.",
        solution: "We implemented windowing algorithms to render list items, optimized React re-render passes, and created a dual-theme glassmorphism structure with highly tailored color tokens, delivering clean charts that scale natively."
    },
    "3": {
        title: "Vortex Branding Agency",
        tag: "Branding Agency",
        client: "Vortex Media Group",
        role: "Creative Digital Creator",
        duration: "2 Months",
        tech: ["Figma", "HTML5", "CSS3", "JavaScript", "Sass"],
        visualClass: "gradient-purple",
        visualText: "Vortex",
        overview: "A visual portfolio website developed for a creative content agency, emphasizing dynamic layouts, cinematic video loops, and layered frosted-glass details to showcase design projects.",
        challenges: "Managing compound scroll-linked parallax animations across different devices, resolving backdrop-filter blur rendering glitches on older browser engines, and handling vertical scroll offsets cleanly.",
        solution: "We created a lightweight Javascript scroll controller that dampens touch scrolls, optimized frame loads utilizing requestAnimationFrame, and designed visual fallback boards for browsers lacking backdrop-filter support."
    },
    "4": {
        title: "Verdant Sustainable Living",
        tag: "Mobile Web App",
        client: "EcoAct Association",
        role: "UX Researcher & Prototyper",
        duration: "2 Months",
        tech: ["Figma", "HTML5", "CSS3", "JavaScript", "React"],
        visualClass: "gradient-green",
        visualText: "Verdant",
        overview: "Verdant is a mobile-first portal helping citizens track daily carbon offsets, discover organic vendors, and calculate sustainable energy scores.",
        challenges: "Developing high-density dashboards within limited screen boundaries and styling complex visual elements to be touch-friendly with minimum response delays.",
        solution: "We engineered a clean tabbed panel grid, scaled interactive SVG charts natively, and applied physical button triggers with magnetic pull states to maximize click engagement."
    }
};

function initProjectModals() {
    // Temporarily disabled project popup modal (uncomment return below to re-enable)
    return;

    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close');
    const projectCards = document.querySelectorAll('.project-card');

    if (!modal || !closeBtn) return;

    // Elements inside modal to populate
    const visualBox = document.getElementById('modal-hero-visual');
    const tagEl = document.getElementById('modal-tag');
    const headingEl = document.getElementById('modal-title-heading');
    const clientEl = document.getElementById('modal-client');
    const roleEl = document.getElementById('modal-role');
    const durationEl = document.getElementById('modal-duration');
    const techListEl = document.getElementById('modal-tech-list');
    const overviewEl = document.getElementById('modal-overview-desc');
    const challengesEl = document.getElementById('modal-challenges-desc');
    const solutionEl = document.getElementById('modal-solution-desc');

    function openModal(projectId) {
        const data = PROJECTS_DATA[projectId];
        if (!data) return;

        // 1. Populate modal fields
        tagEl.textContent = data.tag;
        headingEl.textContent = data.title;
        clientEl.textContent = data.client;
        roleEl.textContent = data.role;
        durationEl.textContent = data.duration;
        overviewEl.textContent = data.overview;
        challengesEl.textContent = data.challenges;
        solutionEl.textContent = data.solution;

        // Populate tech tag pills
        techListEl.innerHTML = '';
        data.tech.forEach(tech => {
            const pill = document.createElement('span');
            pill.classList.add('modal-stack-tag');
            pill.textContent = tech;
            techListEl.appendChild(pill);
        });

        // Set visual block
        visualBox.className = `modal-hero-visual ${data.visualClass}`;
        visualBox.innerHTML = `
            <span class="project-title-large" style="position: absolute; bottom: 20px; left: 30px; top: auto; font-size: 5rem;">
                ${data.visualText}
            </span>
        `;

        // 2. Open Modal overlay
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');

        // Prevent body scrolling
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    projectCards.forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-project-id');
            openModal(id);
        });
    });

    closeBtn.addEventListener('click', closeModal);

    // Close modal when clicking backdrop
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

/* ==========================================================================
   8. CONTACT FORM VALIDATIONS, REAL EMAIL DELIVERY & FEEDBACK DIALOG
   ========================================================================== */
const CONTACT_EMAIL = '4vadhootgurav@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

function initContactForm() {
    const form = document.getElementById('contact-form');
    const alertModal = document.getElementById('alert-modal');
    const alertClose = document.getElementById('alert-close');
    const alertIcon = document.getElementById('alert-icon');
    const alertTitle = document.getElementById('alert-title');
    const alertMessage = document.getElementById('alert-message');
    const submitBtn = document.getElementById('submit-btn');

    if (!form || !alertModal || !alertClose) return;

    const defaultBtnHTML = submitBtn ? submitBtn.innerHTML : '';

    const fields = [
        { el: document.getElementById('user-name'), validator: val => val.trim().length > 1 },
        { el: document.getElementById('user-email'), validator: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) },
        { el: document.getElementById('form-subject'), validator: val => val.trim().length > 2 },
        { el: document.getElementById('form-message'), validator: val => val.trim().length > 5 }
    ];

    function showAlert(type, title, messageText, mailtoHref = '') {
        if (alertIcon) {
            alertIcon.className = 'alert-icon';
            if (type === 'error') {
                alertIcon.classList.add('error');
                alertIcon.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i>';
            } else if (type === 'info') {
                alertIcon.classList.add('info');
                alertIcon.innerHTML = '<i class="fa-solid fa-envelope-circle-check"></i>';
            } else {
                alertIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
            }
        }

        if (alertTitle) alertTitle.textContent = title;
        if (alertMessage) {
            alertMessage.textContent = messageText;
            if (mailtoHref) {
                const br = document.createElement('br');
                const link = document.createElement('a');
                link.href = mailtoHref;
                link.className = 'alert-fallback-link';
                link.textContent = `Email ${CONTACT_EMAIL} directly`;
                alertMessage.appendChild(document.createTextNode(' '));
                alertMessage.appendChild(br);
                alertMessage.appendChild(link);
            }
        }

        alertModal.classList.add('active');
        alertModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeAlert() {
        alertModal.classList.remove('active');
        alertModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    // Real-time validations on focus out
    fields.forEach(field => {
        if (!field.el) return;

        field.el.addEventListener('blur', () => {
            validateField(field);
        });

        // Clear error styling on active input typing
        field.el.addEventListener('input', () => {
            const parent = field.el.parentElement;
            parent.classList.remove('invalid');
        });
    });

    function validateField(field) {
        if (!field.el) return true;
        const parent = field.el.parentElement;
        const isValid = field.validator(field.el.value);

        if (!isValid) {
            parent.classList.add('invalid');
        } else {
            parent.classList.remove('invalid');
        }
        return isValid;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate all fields
        let isFormValid = true;
        fields.forEach(field => {
            const isValid = validateField(field);
            if (!isValid) isFormValid = false;
        });

        if (!isFormValid) return;

        // Honeypot spam check
        const honeyField = form.querySelector('input[name="_honey"]');
        if (honeyField && honeyField.value.trim() !== '') {
            form.reset();
            showAlert('success', 'Message Sent!', 'Thank you for reaching out. Avadhoot Gurav will get back to you shortly.');
            return;
        }

        const nameVal = document.getElementById('user-name').value.trim();
        const emailVal = document.getElementById('user-email').value.trim();
        const subjectVal = document.getElementById('form-subject').value.trim();
        const messageVal = document.getElementById('form-message').value.trim();

        const mailtoFallback = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(`Name: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`)}`;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Sending...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
        }

        try {
            const response = await fetch(FORMSUBMIT_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: nameVal,
                    email: emailVal,
                    subject: subjectVal,
                    message: messageVal,
                    _subject: `Portfolio Message: ${subjectVal}`,
                    _replyto: emailVal,
                    _template: 'table',
                    _captcha: 'false',
                    _honey: ''
                })
            });

            const data = await response.json().catch(() => ({}));
            const isSuccess = response.ok && (data.success === true || data.success === 'true');
            const needsActivation = typeof data.message === 'string' && data.message.toLowerCase().includes('activat');

            if (isSuccess) {
                form.reset();
                fields.forEach(field => field.el?.parentElement.classList.remove('invalid'));
                showAlert(
                    'success',
                    'Message Sent!',
                    'Thank you for reaching out. Avadhoot Gurav has received your message and will reply shortly.'
                );
            } else if (needsActivation) {
                showAlert(
                    'info',
                    'One-Time Setup Required',
                    'A confirmation email was sent to the site owner to activate this contact form. Please check the inbox (and spam folder) and click Activate.',
                    mailtoFallback
                );
            } else {
                showAlert(
                    'error',
                    'Message Could Not Be Sent',
                    'There was a problem delivering your message right now. Please try again or email directly:',
                    mailtoFallback
                );
            }
        } catch (err) {
            showAlert(
                'error',
                'Connection Error',
                'Unable to send your message right now. Please check your connection or email directly:',
                mailtoFallback
            );
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = defaultBtnHTML;
            }
        }
    });

    // Close feedback dialog
    alertClose.addEventListener('click', closeAlert);

    alertModal.addEventListener('click', (e) => {
        if (e.target === alertModal) closeAlert();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && alertModal.classList.contains('active')) {
            closeAlert();
        }
    });
}
