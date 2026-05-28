/**
 * ======================================================================
 *   UNIVERSE PORTFOLIO LOGIC & INTERACTIVES (app.js)
 * ======================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    initCanvasBackground();
    initScrollRevelations();
    initGlassCardSpotlights();
    initHeaderScrollState();
    initMobileNavigation();
    initTransmissionConsole();
    initSmoothNavigation();
});

/**
 * 1. Interactive Starfield Canvas Background
 * Draws twinkling stars and constellation links to the mouse pointer
 */
function initCanvasBackground() {
    const canvas = document.getElementById('space-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let stars = [];
    let mouse = { x: null, y: null, radius: 140 };
    let animationFrameId;

    // Adjust canvas size to window
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initStars();
    }

    class Star {
        constructor() {
            this.reset(true);
        }

        reset(isInitial = false) {
            this.x = Math.random() * canvas.width;
            // Spread stars evenly initially, else feed from top/sides
            this.y = isInitial ? Math.random() * canvas.height : 0;
            this.size = Math.random() * 1.8 + 0.4; // 0.4px to 2.2px
            this.baseOpacity = Math.random() * 0.6 + 0.2;
            this.opacity = this.baseOpacity;
            this.twinkleFactor = Math.random() * 0.02 + 0.005;
            this.twinkleDir = Math.random() > 0.5 ? 1 : -1;
            // Slow orbital drift
            this.vx = (Math.random() - 0.5) * 0.05;
            this.vy = Math.random() * 0.08 + 0.02;
        }

        update() {
            // Position drift
            this.x += this.vx;
            this.y += this.vy;

            // Twinkle logic (opacity pulse)
            this.opacity += this.twinkleFactor * this.twinkleDir;
            if (this.opacity >= 0.95 || this.opacity <= 0.15) {
                this.twinkleDir *= -1;
            }

            // Boundary reset
            if (this.y > canvas.height || this.x < 0 || this.x > canvas.width) {
                this.reset(false);
                this.y = 0;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.shadowBlur = this.size > 1.2 ? 4 : 0;
            ctx.shadowColor = 'var(--color-cyan)';
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow for efficiency
        }
    }

    function initStars() {
        stars = [];
        // Scale number of stars to window size (roughly 1 star per 6000 pixels)
        const starCount = Math.floor((canvas.width * canvas.height) / 7500);
        const count = Math.min(Math.max(starCount, 80), 220); // Cap between 80 and 220
        
        for (let i = 0; i < count; i++) {
            stars.push(new Star());
        }
    }

    function drawConstellations() {
        if (mouse.x === null || mouse.y === null) return;
        
        for (let i = 0; i < stars.length; i++) {
            const star = stars[i];
            const dx = star.x - mouse.x;
            const dy = star.y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Connect nearby stars to mouse cursor to create a live constellation grid
            if (distance < mouse.radius) {
                const alpha = (1 - (distance / mouse.radius)) * 0.18;
                ctx.beginPath();
                ctx.moveTo(star.x, star.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Render & update stars
        stars.forEach(star => {
            star.update();
            star.draw();
        });
        
        drawConstellations();
        
        animationFrameId = requestAnimationFrame(animate);
    }

    // Set listeners
    window.addEventListener('resize', resizeCanvas);
    
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Start
    resizeCanvas();
    animate();
}

/**
 * 2. IntersectionObserver for Reveal Animations on Scroll
 */
function initScrollRevelations() {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Trigger when 15% visible
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it's the skills section, animate the bars (handled via CSS transition on active class)
                observer.unobserve(entry.target); // Reveal once only
            }
        });
    }, observerOptions);

    revealElements.forEach(el => {
        observer.observe(el);
    });
}

/**
 * 3. Spotlight Tracking Hover for Glass Cards
 * Dynamically binds mouse coordinates to card borders for interactive glow shaders
 */
function initGlassCardSpotlights() {
    const cards = document.querySelectorAll('.glass-card, .small-activity-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });
}

/**
 * 4. Pinned Header Shrinking & Shadow styling on Scroll
 */
function initHeaderScrollState() {
    const header = document.getElementById('main-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

/**
 * 5. Responsive Mobile Drawer Trigger
 */
function initMobileNavigation() {
    const toggleBtn = document.getElementById('btn-mobile-toggle');
    const overlay = document.getElementById('mobile-nav-overlay');
    const links = document.querySelectorAll('.mobile-nav-link');

    if (!toggleBtn || !overlay) return;

    function toggleMenu() {
        toggleBtn.classList.toggle('open');
        overlay.classList.toggle('open');
        // Prevent body scrolling when open
        document.body.style.overflow = overlay.classList.contains('open') ? 'hidden' : '';
    }

    toggleBtn.addEventListener('click', toggleMenu);

    links.forEach(link => {
        link.addEventListener('click', () => {
            if (overlay.classList.contains('open')) {
                toggleMenu();
            }
        });
    });

    // Close on overlay outer clicks
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            toggleMenu();
        }
    });
}

/**
 * 6. Space Transmission Console (Contact Form Submit Mock)
 */
function initTransmissionConsole() {
    const form = document.getElementById('space-transmission-form');
    const successPortal = document.getElementById('transmission-success-portal');
    const resetBtn = document.getElementById('btn-reset-transmission');
    const submitBtn = document.getElementById('btn-submit-form');

    if (!form || !successPortal || !resetBtn) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Show cosmic transmission simulation
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Transmitting...</span>';
        
        setTimeout(() => {
            // Transitions
            form.style.display = 'none';
            successPortal.style.display = 'flex';
            
            // Clean up
            form.reset();
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }, 1800);
    });

    resetBtn.addEventListener('click', () => {
        successPortal.style.display = 'none';
        form.style.display = 'flex';
    });
}

/**
 * 7. Smooth scrolling for internal anchor links
 */
function initSmoothNavigation() {
    const allLinks = document.querySelectorAll('a[href^="#"]');
    
    allLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;
            
            e.preventDefault();
            
            const headerHeight = document.getElementById('main-header').offsetHeight || 80;
            const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
            const offsetPosition = elementPosition - headerHeight;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        });
    });

    // Sun node click listener (scroll to top/hero)
    const sunNode = document.getElementById('solar-sun-node');
    if (sunNode) {
        sunNode.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Scroll Down Indicator Arrow
    const scrollArrow = document.getElementById('scroll-indicator-arrow');
    if (scrollArrow) {
        scrollArrow.addEventListener('click', () => {
            const nextSection = document.getElementById('about');
            if (nextSection) {
                const headerHeight = document.getElementById('main-header').offsetHeight || 80;
                const elementPosition = nextSection.getBoundingClientRect().top + window.scrollY;
                window.scrollTo({
                    top: elementPosition - headerHeight,
                    behavior: 'smooth'
                });
            }
        });
    }
}
