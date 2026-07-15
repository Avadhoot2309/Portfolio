/* ==========================================================================
   INTERACTIVE LOGIC - PREMIUM GLASSMORPHISM PORTFOLIO
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initHeroEntrance();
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
   1. PREMIUM CUSTOM CURSOR (Performant)
   ========================================================================== */
function initCustomCursor() {
    const outline = document.getElementById('cursor-outline');
    
    if (!outline) return;

    // Detect if device supports hover
    if (window.matchMedia("(pointer: coarse)").matches) {
        outline.style.display = "none";
        return;
    }

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    
    // Outline trailing coordinates
    let outlineX = mouseX;
    let outlineY = mouseY;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Show cursor if it was hidden
        outline.style.opacity = 1;
    });
    
    window.addEventListener('mouseout', () => {
        outline.style.opacity = 0;
    });

    // Animation loop for smooth trailing outline (Lerp)
    const render = () => {
        // Linear interpolation formula: current = current + (target - current) * speed
        // Increased speed from 0.15 to 0.25 for a slightly tighter fluid feel
        outlineX += (mouseX - outlineX) * 0.25;
        outlineY += (mouseY - outlineY) * 0.25;
        
        outline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0)`;
        requestAnimationFrame(render);
    };
    
    requestAnimationFrame(render);
}

/* ==========================================================================
   3. MOBILE NAVIGATION NAVIGATION MENU
   ========================================================================== */
function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('nav-menu');
    const navItems = document.querySelectorAll('.nav-item');

    if (!toggle || !menu) return;

    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggle.classList.toggle('active');
        menu.classList.toggle('active');
    });

    // Close menu when clicking nav link
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            toggle.classList.remove('active');
            menu.classList.remove('active');
            
            // Set active class visually
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Close menu when clicking anywhere else
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && e.target !== toggle) {
            toggle.classList.remove('active');
            menu.classList.remove('active');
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

    // 4.1. Reveal elements on viewport entrance
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it is the skills section, animate the circular progress bars
                if (entry.target.id === 'skills' || entry.target.querySelector('.bar-circle')) {
                    animateSkillsCircles();
                }
                
                // Keep observing once activated so they stay visible
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15, // Trigger when 15% is visible
        rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(el => revealObserver.observe(el));

    // 4.2. Parallax background text shift
    let lastScrollY = window.scrollY;
    let ticking = false;

    window.addEventListener('scroll', () => {
        lastScrollY = window.scrollY;
        if (!ticking) {
            window.requestAnimationFrame(() => {


                // Active nav item indicator highlight on scroll
                let currentSectionId = '';
                sections.forEach(sec => {
                    const top = sec.offsetTop - 120;
                    const height = sec.offsetHeight;
                    if (lastScrollY >= top && lastScrollY < top + height) {
                        currentSectionId = sec.getAttribute('id');
                    }
                });

                if (currentSectionId) {
                    navItems.forEach(item => {
                        item.classList.remove('active');
                        if (item.getAttribute('href') === `#${currentSectionId}`) {
                            item.classList.add('active');
                        }
                    });
                }

                ticking = false;
            });
            ticking = true;
        }
    });

    // 4.3. Animate Skill Progress Rings
    function animateSkillsCircles() {
        const circles = document.querySelectorAll('.bar-circle');
        circles.forEach(circle => {
            const percent = parseInt(circle.getAttribute('data-percent'), 10);
            const radius = circle.r.baseVal.value;
            const circumference = 2 * Math.PI * radius; // 314.159
            
            // Calculate offset stroke
            const offset = circumference - (percent / 100) * circumference;
            circle.style.strokeDashoffset = offset;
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

    techCards.forEach(card => {
        const showDetails = () => {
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

        card.addEventListener('mouseenter', showDetails);
        card.addEventListener('click', showDetails); // Touch support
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
   8. CONTACT FORM VALIDATIONS & FEEDBACK DIALOG
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const alertModal = document.getElementById('alert-modal');
    const alertClose = document.getElementById('alert-close');

    if (!form || !alertModal || !alertClose) return;

    const fields = [
        { el: document.getElementById('user-name'), validator: val => val.trim().length > 1 },
        { el: document.getElementById('user-email'), validator: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) },
        { el: document.getElementById('form-subject'), validator: val => val.trim().length > 2 },
        { el: document.getElementById('form-message'), validator: val => val.trim().length > 5 }
    ];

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
        const parent = field.el.parentElement;
        const isValid = field.validator(field.el.value);
        
        if (!isValid) {
            parent.classList.add('invalid');
        } else {
            parent.classList.remove('invalid');
        }
        return isValid;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Validate all fields
        let isFormValid = true;
        fields.forEach(field => {
            const isValid = validateField(field);
            if (!isValid) isFormValid = false;
        });

        if (isFormValid) {
            // Form is successfully validated, trigger mock submission success
            alertModal.classList.add('active');
            alertModal.setAttribute('aria-hidden', 'false');
            
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
            
            // Reset form
            form.reset();
            
            // Remove any leftover class states
            fields.forEach(field => {
                field.el.parentElement.classList.remove('invalid');
            });
        }
    });

    // Close success dialogue
    alertClose.addEventListener('click', () => {
        alertModal.classList.remove('active');
        alertModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    });

    alertModal.addEventListener('click', (e) => {
        if (e.target === alertModal) {
            alertModal.classList.remove('active');
            alertModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    });
}
