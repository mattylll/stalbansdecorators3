/* ================================
   LUXURY ANIMATIONS & INTERACTIONS
   Premium Commercial Decorators Website
   ================================ */

document.addEventListener('DOMContentLoaded', function() {
    
    /* ================================
       LOADING ANIMATION
       ================================ */
    const initLoader = () => {
        const loader = document.querySelector('.loader-luxury');
        if (loader) {
            setTimeout(() => {
                loader.classList.add('hidden');
                initScrollAnimations();
            }, 1500);
        } else {
            initScrollAnimations();
        }
    };

    /* ================================
       HEADER SCROLL EFFECT
       ================================ */
    const initHeaderScroll = () => {
        const header = document.querySelector('.luxury-header');
        if (!header) return;
        
        let lastScroll = 0;
        
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            if (currentScroll > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            
            // Hide/show header on scroll
            if (currentScroll > lastScroll && currentScroll > 500) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }
            
            lastScroll = currentScroll;
        });
    };

    /* ================================
       SMOOTH SCROLL FOR ANCHOR LINKS
       ================================ */
    const initSmoothScroll = () => {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    const headerOffset = 100;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    };

    /* ================================
       PARALLAX EFFECTS
       ================================ */
    const initParallax = () => {
        const parallaxElements = document.querySelectorAll('.parallax-section');
        
        if (parallaxElements.length === 0) return;
        
        const handleParallax = () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const speed = element.dataset.speed || 0.5;
                const yPos = -(scrolled * speed);
                element.style.transform = `translateY(${yPos}px)`;
            });
        };
        
        window.addEventListener('scroll', () => {
            requestAnimationFrame(handleParallax);
        });
    };

    /* ================================
       SCROLL REVEAL ANIMATIONS
       ================================ */
    const initScrollAnimations = () => {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, index * 100);
                }
            });
        }, observerOptions);
        
        // Observe all scroll reveal elements
        const scrollElements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-scale');
        scrollElements.forEach(element => observer.observe(element));
        
        // Observe bento items for staggered animation
        const bentoItems = document.querySelectorAll('.bento-item');
        bentoItems.forEach((item, index) => {
            item.style.transitionDelay = `${index * 0.1}s`;
            observer.observe(item);
        });
    };

    /* ================================
       MAGNETIC BUTTON EFFECT
       ================================ */
    const initMagneticButtons = () => {
        const magneticButtons = document.querySelectorAll('.btn-luxury, .premium-cta');
        
        magneticButtons.forEach(button => {
            button.addEventListener('mousemove', (e) => {
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                button.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'translate(0, 0)';
            });
        });
    };

    /* ================================
       RIPPLE EFFECT ON CLICK
       ================================ */
    const initRippleEffect = () => {
        const rippleElements = document.querySelectorAll('.btn-luxury, .premium-cta, .bento-item');
        
        rippleElements.forEach(element => {
            element.addEventListener('click', function(e) {
                const ripple = document.createElement('span');
                ripple.classList.add('ripple');
                
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                
                // Add ripple styles
                ripple.style.position = 'absolute';
                ripple.style.borderRadius = '50%';
                ripple.style.background = 'rgba(212, 175, 55, 0.3)';
                ripple.style.transform = 'scale(0)';
                ripple.style.animation = 'rippleAnimation 0.6s ease-out';
                ripple.style.pointerEvents = 'none';
                
                this.style.position = 'relative';
                this.style.overflow = 'hidden';
                this.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });
    };

    /* ================================
       CURSOR GLOW EFFECT
       ================================ */
    const initCursorGlow = () => {
        if (window.innerWidth < 768) return; // Disable on mobile
        
        const cursorGlow = document.createElement('div');
        cursorGlow.classList.add('cursor-glow');
        document.body.appendChild(cursorGlow);
        
        // Add cursor glow styles
        cursorGlow.style.cssText = `
            width: 400px;
            height: 400px;
            position: fixed;
            pointer-events: none;
            z-index: 9998;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(212, 175, 55, 0.1) 0%, transparent 70%);
            transform: translate(-50%, -50%);
            transition: opacity 0.3s ease;
            mix-blend-mode: screen;
        `;
        
        let mouseX = 0, mouseY = 0;
        let glowX = 0, glowY = 0;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
        
        const animateGlow = () => {
            glowX += (mouseX - glowX) * 0.1;
            glowY += (mouseY - glowY) * 0.1;
            
            cursorGlow.style.left = glowX + 'px';
            cursorGlow.style.top = glowY + 'px';
            
            requestAnimationFrame(animateGlow);
        };
        
        animateGlow();
    };

    /* ================================
       TILT EFFECT FOR CARDS
       ================================ */
    const initTiltEffect = () => {
        const tiltElements = document.querySelectorAll('.bento-item, .testimonial-card');
        
        tiltElements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
            });
        });
    };

    /* ================================
       NUMBER COUNTER ANIMATION
       ================================ */
    const initCounterAnimation = () => {
        const counters = document.querySelectorAll('.counter');
        const speed = 200;
        
        const animateCounter = (counter) => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const increment = target / speed;
            
            if (count < target) {
                counter.innerText = Math.ceil(count + increment);
                setTimeout(() => animateCounter(counter), 1);
            } else {
                counter.innerText = target.toLocaleString();
            }
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        counters.forEach(counter => observer.observe(counter));
    };

    /* ================================
       TYPEWRITER EFFECT
       ================================ */
    const initTypewriter = () => {
        const typewriterElements = document.querySelectorAll('.typewriter');
        
        typewriterElements.forEach(element => {
            const text = element.textContent;
            element.textContent = '';
            element.style.visibility = 'visible';
            
            let index = 0;
            const typeSpeed = 50;
            
            const type = () => {
                if (index < text.length) {
                    element.textContent += text.charAt(index);
                    index++;
                    setTimeout(type, typeSpeed);
                }
            };
            
            // Start typing when element is in view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        type();
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(element);
        });
    };

    /* ================================
       FORM VALIDATION & SUBMISSION
       ================================ */
    const initFormHandling = () => {
        const forms = document.querySelectorAll('.contact-form-luxury');
        
        forms.forEach(form => {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const submitBtn = form.querySelector('.form-submit');
                const originalText = submitBtn.textContent;
                
                // Animate button
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;
                submitBtn.style.background = 'linear-gradient(135deg, #495057 0%, #6c757d 100%)';
                
                // Simulate form submission
                setTimeout(() => {
                    submitBtn.textContent = 'Message Sent!';
                    submitBtn.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
                    
                    // Reset form
                    setTimeout(() => {
                        form.reset();
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                        submitBtn.style.background = '';
                    }, 3000);
                }, 2000);
            });
            
            // Add input animations
            const inputs = form.querySelectorAll('.form-input, .form-textarea');
            inputs.forEach(input => {
                input.addEventListener('focus', () => {
                    input.parentElement.classList.add('focused');
                });
                
                input.addEventListener('blur', () => {
                    if (!input.value) {
                        input.parentElement.classList.remove('focused');
                    }
                });
            });
        });
    };

    /* ================================
       MOBILE MENU HANDLING
       ================================ */
    const initMobileMenu = () => {
        const menuToggle = document.createElement('button');
        menuToggle.classList.add('menu-toggle');
        menuToggle.innerHTML = '<span></span><span></span><span></span>';
        menuToggle.setAttribute('aria-label', 'Toggle menu');
        
        // Add menu toggle styles
        menuToggle.style.cssText = `
            display: none;
            flex-direction: column;
            gap: 4px;
            background: transparent;
            border: none;
            cursor: pointer;
            padding: 10px;
            z-index: 1001;
        `;
        
        const header = document.querySelector('.luxury-header');
        if (header && window.innerWidth <= 768) {
            menuToggle.style.display = 'flex';
            header.querySelector('.header-container').appendChild(menuToggle);
            
            menuToggle.addEventListener('click', () => {
                document.body.classList.toggle('menu-open');
            });
        }
    };

    /* ================================
       LAZY LOADING IMAGES
       ================================ */
    const initLazyLoading = () => {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px'
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    };

    /* ================================
       SMOOTH PAGE TRANSITIONS
       ================================ */
    const initPageTransitions = () => {
        const links = document.querySelectorAll('a:not([href^="#"]):not([href^="tel"]):not([href^="mailto"])');
        
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && !href.includes('http') && !link.target) {
                    e.preventDefault();
                    document.body.classList.add('page-transition');
                    
                    setTimeout(() => {
                        window.location.href = href;
                    }, 500);
                }
            });
        });
    };

    /* ================================
       INITIALIZE ALL FEATURES
       ================================ */
    const init = () => {
        // Core functionality
        initLoader();
        initHeaderScroll();
        initSmoothScroll();
        initParallax();
        
        // Interactive effects
        initMagneticButtons();
        initRippleEffect();
        initCursorGlow();
        initTiltEffect();
        
        // Animations
        initCounterAnimation();
        initTypewriter();
        
        // Form handling
        initFormHandling();
        
        // Mobile
        initMobileMenu();
        
        // Performance
        initLazyLoading();
        initPageTransitions();
    };
    
    // Start initialization
    init();
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes rippleAnimation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        .page-transition {
            opacity: 0;
            transition: opacity 0.5s ease;
        }
        
        .menu-toggle span {
            width: 25px;
            height: 2px;
            background: var(--color-royal-gold);
            transition: all 0.3s ease;
        }
        
        .menu-open .menu-toggle span:nth-child(1) {
            transform: rotate(45deg) translate(5px, 5px);
        }
        
        .menu-open .menu-toggle span:nth-child(2) {
            opacity: 0;
        }
        
        .menu-open .menu-toggle span:nth-child(3) {
            transform: rotate(-45deg) translate(5px, -5px);
        }
        
        img.loaded {
            animation: fadeIn 0.5s ease;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
});

/* ================================
   PERFORMANCE MONITORING
   ================================ */
window.addEventListener('load', () => {
    // Log performance metrics
    if (window.performance) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`Page Load Time: ${pageLoadTime}ms`);
    }
    
    // Remove loader if still present
    const loader = document.querySelector('.loader-luxury');
    if (loader) {
        loader.classList.add('hidden');
    }
});