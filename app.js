/* ================================================================
   SOORAJ L — PORTFOLIO APPLICATION
   Ultra-premium interactions, GSAP animations, Three.js particles,
   GitHub API integration, custom cursor, magnetic buttons
   ================================================================ */

// ======================== GLOBALS ========================
const GITHUB_USERNAME = 'soo6aj';
const GITHUB_API = `https://api.github.com/users/${GITHUB_USERNAME}`;

// ======================== UTILITY ========================
const lerp = (a, b, n) => (1 - n) * a + n * b;
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const isMobile = () => window.innerWidth <= 768 || 'ontouchstart' in window;

// ======================== PRELOADER ========================
class Preloader {
    constructor() {
        this.el = document.getElementById('preloader');
        this.counter = document.getElementById('preloader-count');
        this.count = 0;
        this.target = 100;
        this.speed = 2;
    }

    init() {
        return new Promise((resolve) => {
            // Animate preloader elements in
            const tl = gsap.timeline();
            tl.to('.preloader-name', { opacity: 1, duration: 0.8, ease: 'power2.out' })
              .to('.preloader-line', { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, '-=0.3')
              .to('.preloader-tagline', { opacity: 1, duration: 0.6, ease: 'power2.out' }, '-=0.2');

            // Count up
            const interval = setInterval(() => {
                this.count += Math.floor(Math.random() * 8) + 2;
                if (this.count >= this.target) {
                    this.count = this.target;
                    clearInterval(interval);
                    setTimeout(() => this.hide(resolve), 400);
                }
                this.counter.textContent = this.count;
            }, 50);
        });
    }

    hide(callback) {
        gsap.to(this.el, {
            yPercent: -100,
            duration: 1.2,
            ease: 'power4.inOut',
            onComplete: () => {
                this.el.style.display = 'none';
                if (callback) callback();
            }
        });
    }
}

// ======================== CUSTOM CURSOR ========================
class CustomCursor {
    constructor() {
        if (isMobile()) return;
        this.dot = document.getElementById('cursor-dot');
        this.outline = document.getElementById('cursor-outline');
        this.mouse = { x: 0, y: 0 };
        this.dotPos = { x: 0, y: 0 };
        this.outlinePos = { x: 0, y: 0 };
        this.isHovering = false;
        this.init();
    }

    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        // Hover targets
        const hoverTargets = document.querySelectorAll('a, button, .project-card, .skill-tag, input, textarea, .github-stat-card');
        hoverTargets.forEach(el => {
            el.addEventListener('mouseenter', () => this.setHover(true));
            el.addEventListener('mouseleave', () => this.setHover(false));
        });

        this.animate();
    }

    setHover(state) {
        this.isHovering = state;
        document.body.classList.toggle('cursor-hover', state);
    }

    animate() {
        this.dotPos.x = lerp(this.dotPos.x, this.mouse.x, 0.2);
        this.dotPos.y = lerp(this.dotPos.y, this.mouse.y, 0.2);
        this.outlinePos.x = lerp(this.outlinePos.x, this.mouse.x, 0.08);
        this.outlinePos.y = lerp(this.outlinePos.y, this.mouse.y, 0.08);

        if (this.dot) {
            this.dot.style.left = `${this.dotPos.x}px`;
            this.dot.style.top = `${this.dotPos.y}px`;
        }
        if (this.outline) {
            this.outline.style.left = `${this.outlinePos.x}px`;
            this.outline.style.top = `${this.outlinePos.y}px`;
        }

        requestAnimationFrame(() => this.animate());
    }
}

// ======================== PARTICLE BACKGROUND ========================
class ParticleBackground {
    constructor() {
        this.canvas = document.getElementById('particle-canvas');
        if (!this.canvas || typeof THREE === 'undefined') return;
        this.init();
    }

    init() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.mouse = { x: 0, y: 0 };

        // Create particles
        const count = isMobile() ? 600 : 1500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 10;
            positions[i + 1] = (Math.random() - 0.5) * 10;
            positions[i + 2] = (Math.random() - 0.5) * 10;
            velocities[i] = (Math.random() - 0.5) * 0.002;
            velocities[i + 1] = (Math.random() - 0.5) * 0.002;
            velocities[i + 2] = (Math.random() - 0.5) * 0.002;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.velocities = velocities;

        const material = new THREE.PointsMaterial({
            size: 0.015,
            color: 0xffffff,
            transparent: true,
            opacity: 0.5,
            sizeAttenuation: true,
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);

        this.camera.position.z = 4;

        window.addEventListener('resize', () => this.onResize());
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        this.animate();
    }

    onResize() {
        if (!this.camera || !this.renderer) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        if (!this.particles) return;
        requestAnimationFrame(() => this.animate());

        const positions = this.particles.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] += this.velocities[i];
            positions[i + 1] += this.velocities[i + 1];
            positions[i + 2] += this.velocities[i + 2];

            // Wrap around
            if (Math.abs(positions[i]) > 5) this.velocities[i] *= -1;
            if (Math.abs(positions[i + 1]) > 5) this.velocities[i + 1] *= -1;
            if (Math.abs(positions[i + 2]) > 5) this.velocities[i + 2] *= -1;
        }
        this.particles.geometry.attributes.position.needsUpdate = true;

        // Subtle rotation based on mouse
        this.particles.rotation.y = lerp(this.particles.rotation.y, this.mouse.x * 0.15, 0.02);
        this.particles.rotation.x = lerp(this.particles.rotation.x, this.mouse.y * 0.1, 0.02);

        this.renderer.render(this.scene, this.camera);
    }
}

// ======================== MAGNETIC BUTTONS ========================
class MagneticButtons {
    constructor() {
        if (isMobile()) return;
        this.buttons = document.querySelectorAll('.btn-magnetic');
        this.init();
    }

    init() {
        this.buttons.forEach(btn => {
            btn.addEventListener('mousemove', (e) => this.onMove(e, btn));
            btn.addEventListener('mouseleave', (e) => this.onLeave(e, btn));
            btn.addEventListener('click', (e) => this.onRipple(e, btn));
        });
    }

    onMove(e, btn) {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, {
            x: x * 0.25,
            y: y * 0.25,
            duration: 0.4,
            ease: 'power2.out'
        });
    }

    onLeave(e, btn) {
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.6,
            ease: 'elastic.out(1, 0.4)'
        });
    }

    onRipple(e, btn) {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.left = `${e.clientX - rect.left}px`;
        ripple.style.top = `${e.clientY - rect.top}px`;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }
}

// ======================== 3D TILT CARDS ========================
class TiltCards {
    constructor() {
        if (isMobile()) return;
        this.cards = document.querySelectorAll('.project-card, .featured-project, .github-stat-card');
        this.init();
    }

    init() {
        this.cards.forEach(card => {
            card.addEventListener('mousemove', (e) => this.onMove(e, card));
            card.addEventListener('mouseleave', (e) => this.onLeave(e, card));
        });
    }

    onMove(e, card) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateX = (y - 0.5) * -8;
        const rotateY = (x - 0.5) * 8;

        gsap.to(card, {
            rotateX,
            rotateY,
            duration: 0.5,
            ease: 'power2.out',
            transformPerspective: 1000,
        });
    }

    onLeave(e, card) {
        gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.8,
            ease: 'elastic.out(1, 0.5)',
        });
    }
}

// ======================== SCROLL ANIMATIONS ========================
class ScrollAnimations {
    constructor() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        gsap.registerPlugin(ScrollTrigger);
        this.init();
    }

    init() {
        // Section reveal animations
        const animatedElements = document.querySelectorAll('[data-animate]');
        animatedElements.forEach(el => {
            gsap.fromTo(el, 
                { opacity: 0, y: 60, filter: 'blur(4px)' },
                {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    duration: 1.2,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        end: 'top 50%',
                        toggleActions: 'play none none none',
                    }
                }
            );
        });

        // Parallax on hero content
        gsap.to('.hero-content', {
            y: 100,
            opacity: 0,
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
            }
        });

        // Timeline items stagger
        gsap.utils.toArray('.timeline-item').forEach((item, i) => {
            gsap.fromTo(item,
                { opacity: 0, x: -30 },
                {
                    opacity: 1,
                    x: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: item,
                        start: 'top 85%',
                        toggleActions: 'play none none none',
                    },
                    delay: i * 0.1,
                }
            );
        });

        // Skill tags stagger
        gsap.utils.toArray('.skill-category').forEach(category => {
            const tags = category.querySelectorAll('.skill-tag');
            gsap.fromTo(tags,
                { opacity: 0, y: 20, scale: 0.9 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.5,
                    ease: 'power3.out',
                    stagger: 0.04,
                    scrollTrigger: {
                        trigger: category,
                        start: 'top 80%',
                        toggleActions: 'play none none none',
                    }
                }
            );
        });

        // Navbar show/hide on scroll
        let lastScrollY = 0;
        ScrollTrigger.create({
            start: 'top -80',
            onUpdate: (self) => {
                const navbar = document.getElementById('navbar');
                if (self.direction === -1) {
                    gsap.to(navbar, { y: 0, duration: 0.4, ease: 'power2.out' });
                } else {
                    gsap.to(navbar, { y: -100, duration: 0.4, ease: 'power2.out' });
                }
            }
        });

        // Stats counter animation
        gsap.utils.toArray('.stat-value').forEach(stat => {
            const target = stat.textContent;
            if (target.match(/\d+/)) {
                const num = parseInt(target.match(/\d+/)[0]);
                const suffix = target.replace(/\d+/, '');
                gsap.fromTo(stat, { textContent: 0 }, {
                    textContent: num,
                    duration: 2,
                    ease: 'power2.out',
                    snap: { textContent: 1 },
                    scrollTrigger: {
                        trigger: stat,
                        start: 'top 85%',
                        toggleActions: 'play none none none',
                    },
                    onUpdate: function() {
                        stat.textContent = Math.round(gsap.getProperty(stat, 'textContent')) + suffix;
                    }
                });
            }
        });
    }
}

// ======================== HERO ANIMATIONS ========================
class HeroAnimation {
    constructor() {
        if (typeof gsap === 'undefined') return;
    }

    play() {
        const tl = gsap.timeline({ delay: 0.2 });

        tl.to('.hero-title-word', {
            y: 0,
            duration: 1.4,
            ease: 'power4.out',
            stagger: 0.15,
        })
        .to('.hero-eyebrow', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.8')
        .to('.hero-subtitle', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.5')
        .to('.hero-cta', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.4')
        .to('.scroll-indicator', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.3')
        .to('#navbar', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.6');
    }
}

// ======================== FLOATING TAGS ========================
class FloatingTags {
    constructor() {
        if (isMobile()) return;
        this.tags = document.querySelectorAll('[data-float]');
        this.init();
    }

    init() {
        this.tags.forEach((tag, i) => {
            const offset = Math.random() * Math.PI * 2;
            const amplitude = 3 + Math.random() * 4;
            const speed = 2 + Math.random() * 2;

            const animate = () => {
                const time = Date.now() / 1000;
                const y = Math.sin(time / speed + offset) * amplitude;
                tag.style.transform = `translateY(${y}px)`;
                requestAnimationFrame(animate);
            };
            // Start with small delay for visual stagger
            setTimeout(animate, i * 50);
        });
    }
}

// ======================== NAVIGATION ========================
class Navigation {
    constructor() {
        this.menuBtn = document.getElementById('nav-menu-btn');
        this.mobileMenu = document.getElementById('mobile-menu');
        this.isOpen = false;
        this.init();
    }

    init() {
        if (this.menuBtn) {
            this.menuBtn.addEventListener('click', () => this.toggle());
        }

        // Smooth scroll for nav links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    if (this.isOpen) this.close();
                    gsap.to(window, {
                        scrollTo: { y: target, offsetY: 80 },
                        duration: 1.2,
                        ease: 'power3.inOut',
                    });
                }
            });
        });
    }

    toggle() {
        this.isOpen ? this.close() : this.open();
    }

    open() {
        this.isOpen = true;
        this.menuBtn.classList.add('active');
        this.mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Animate links in
        gsap.fromTo('.mobile-link', 
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', delay: 0.2 }
        );
    }

    close() {
        this.isOpen = false;
        this.menuBtn.classList.remove('active');
        this.mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ======================== GITHUB API ========================
class GitHubIntegration {
    constructor() {
        this.profileData = null;
        this.repos = [];
        this.init();
    }

    async init() {
        try {
            const [profileRes, reposRes] = await Promise.all([
                fetch(GITHUB_API),
                fetch(`${GITHUB_API}/repos?sort=updated&per_page=10`)
            ]);

            if (profileRes.ok) {
                this.profileData = await profileRes.json();
                this.updateProfile();
            }

            if (reposRes.ok) {
                this.repos = await reposRes.json();
                this.renderRepos();
            }
        } catch (error) {
            console.warn('GitHub API fetch failed, using fallback data:', error);
            this.useFallbackData();
        }
    }

    updateProfile() {
        const data = this.profileData;
        document.getElementById('gh-repos').textContent = data.public_repos || '1';
        document.getElementById('gh-followers').textContent = data.followers || '0';
        document.getElementById('gh-following').textContent = data.following || '0';
    }

    renderRepos() {
        const container = document.getElementById('github-repos');
        if (!container || this.repos.length === 0) return;

        this.repos.forEach(repo => {
            const card = document.createElement('div');
            card.className = 'project-card';
            card.innerHTML = `
                <div class="project-card-header">
                    <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="project-card-title link-animated">${this.formatRepoName(repo.name)}</a>
                    <span class="project-card-stars">★ ${repo.stargazers_count}</span>
                </div>
                <p class="project-card-desc">${repo.description || 'No description available.'}</p>
                <span class="project-card-lang">
                    <span class="lang-dot" style="background: ${this.getLanguageColor(repo.language)}"></span>
                    ${repo.language || 'Unknown'}
                </span>
            `;
            container.appendChild(card);
        });

        // Re-init tilt cards for dynamically added elements
        new TiltCards();
    }

    formatRepoName(name) {
        return name.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    getLanguageColor(lang) {
        const colors = {
            'JavaScript': '#f1e05a',
            'Python': '#3572A5',
            'TypeScript': '#2b7489',
            'HTML': '#e34c26',
            'CSS': '#563d7c',
            'Jupyter Notebook': '#DA5B0B',
            'Java': '#b07219',
            'R': '#198CE7',
        };
        return colors[lang] || '#888888';
    }

    useFallbackData() {
        document.getElementById('gh-repos').textContent = '1';
        document.getElementById('gh-followers').textContent = '0';
        document.getElementById('gh-following').textContent = '0';

        const container = document.getElementById('github-repos');
        if (container) {
            container.innerHTML = `
                <div class="project-card">
                    <div class="project-card-header">
                        <a href="https://github.com/soo6aj/Stock-Market-Trust-Analyzer" target="_blank" rel="noopener noreferrer" class="project-card-title link-animated">Stock Market Trust Analyzer</a>
                        <span class="project-card-stars">★ 2</span>
                    </div>
                    <p class="project-card-desc">End-to-end EDA and ML project analyzing trustworthiness of NSE Indian IT stocks with AI price prediction dashboard</p>
                    <span class="project-card-lang">
                        <span class="lang-dot" style="background: #DA5B0B"></span>
                        Jupyter Notebook
                    </span>
                </div>
            `;
        }
    }
}

// ======================== CONTACT FORM ========================
class ContactForm {
    constructor() {
        this.form = document.getElementById('contact-form');
        if (!this.form) return;
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }

    handleSubmit() {
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const message = document.getElementById('form-message').value;
        
        // Construct mailto link
        const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        const mailtoLink = `mailto:soo6joffcl@gmail.com?subject=${subject}&body=${body}`;
        
        window.location.href = mailtoLink;
        
        // Visual feedback
        const btn = document.getElementById('form-submit-btn');
        const originalText = btn.querySelector('.btn-text').textContent;
        btn.querySelector('.btn-text').textContent = 'Opening Mail Client...';
        
        setTimeout(() => {
            btn.querySelector('.btn-text').textContent = originalText;
            this.form.reset();
        }, 2000);
    }
}

// ======================== CURSOR GLOW EFFECT ========================
class CursorGlow {
    constructor() {
        if (isMobile()) return;
        this.init();
    }

    init() {
        const hero = document.querySelector('.hero-section');
        if (!hero) return;

        // Create glow element
        const glow = document.createElement('div');
        glow.style.cssText = `
            position: fixed;
            width: 500px;
            height: 500px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%);
            pointer-events: none;
            z-index: 1;
            transform: translate(-50%, -50%);
            transition: opacity 0.3s;
        `;
        document.body.appendChild(glow);

        document.addEventListener('mousemove', (e) => {
            glow.style.left = `${e.clientX}px`;
            glow.style.top = `${e.clientY}px`;
        });
    }
}

// ======================== APP INIT ========================
document.addEventListener('DOMContentLoaded', async () => {
    // Wait for GSAP to be available
    const waitForGSAP = () => {
        return new Promise((resolve) => {
            const check = () => {
                if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                    resolve();
                } else {
                    setTimeout(check, 50);
                }
            };
            check();
        });
    };

    await waitForGSAP();

    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    // Initialize preloader
    const preloader = new Preloader();
    await preloader.init();

    // Initialize everything after preloader
    const hero = new HeroAnimation();
    hero.play();

    new CustomCursor();
    new ParticleBackground();
    new MagneticButtons();
    new TiltCards();
    new ScrollAnimations();
    new FloatingTags();
    new Navigation();
    new GitHubIntegration();
    new ContactForm();
    new CursorGlow();
});
