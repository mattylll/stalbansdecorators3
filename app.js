/**
 * St Albans Decorators - Main JavaScript Application
 * Vanilla JS implementation for optimal performance
 */

(function() {
    'use strict';

    // Utility Functions
    const Utils = {
        // Debounce function for performance optimization
        debounce: function(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },

        // Throttle function for scroll events
        throttle: function(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        // Safe query selector with error handling
        select: function(selector, context = document) {
            try {
                return context.querySelector(selector);
            } catch (e) {
                console.error('Invalid selector:', selector);
                return null;
            }
        },

        // Safe query selector all
        selectAll: function(selector, context = document) {
            try {
                return [...context.querySelectorAll(selector)];
            } catch (e) {
                console.error('Invalid selector:', selector);
                return [];
            }
        }
    };

    // Mobile Menu Module
    const MobileMenu = {
        init: function() {
            this.menuToggle = Utils.select('.mobile-menu-toggle, .menu-toggle, #menu-toggle');
            this.mobileMenu = Utils.select('.mobile-menu, .nav-menu, #mobile-menu');
            this.menuOverlay = Utils.select('.menu-overlay');
            this.closeBtn = Utils.select('.menu-close, .close-menu');
            
            if (!this.menuToggle || !this.mobileMenu) {
                console.warn('Mobile menu elements not found');
                return;
            }

            this.setupEventListeners();
        },

        setupEventListeners: function() {
            // Toggle menu
            this.menuToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMenu();
            });

            // Close button
            if (this.closeBtn) {
                this.closeBtn.addEventListener('click', () => this.closeMenu());
            }

            // Close on overlay click
            if (this.menuOverlay) {
                this.menuOverlay.addEventListener('click', () => this.closeMenu());
            }

            // Close on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen()) {
                    this.closeMenu();
                }
            });

            // Close menu when clicking on menu links
            const menuLinks = Utils.selectAll('a', this.mobileMenu);
            menuLinks.forEach(link => {
                link.addEventListener('click', () => {
                    setTimeout(() => this.closeMenu(), 300);
                });
            });
        },

        toggleMenu: function() {
            if (this.isOpen()) {
                this.closeMenu();
            } else {
                this.openMenu();
            }
        },

        openMenu: function() {
            this.mobileMenu.classList.add('active', 'open');
            this.menuToggle.classList.add('active');
            document.body.classList.add('menu-open', 'no-scroll');
            
            if (this.menuOverlay) {
                this.menuOverlay.classList.add('active');
            }

            // Update ARIA attributes
            this.menuToggle.setAttribute('aria-expanded', 'true');
            this.mobileMenu.setAttribute('aria-hidden', 'false');
        },

        closeMenu: function() {
            this.mobileMenu.classList.remove('active', 'open');
            this.menuToggle.classList.remove('active');
            document.body.classList.remove('menu-open', 'no-scroll');
            
            if (this.menuOverlay) {
                this.menuOverlay.classList.remove('active');
            }

            // Update ARIA attributes
            this.menuToggle.setAttribute('aria-expanded', 'false');
            this.mobileMenu.setAttribute('aria-hidden', 'true');
        },

        isOpen: function() {
            return this.mobileMenu.classList.contains('active');
        }
    };

    // Smooth Scroll Module
    const SmoothScroll = {
        init: function() {
            const links = Utils.selectAll('a[href^="#"]:not([href="#"])');
            
            links.forEach(link => {
                link.addEventListener('click', (e) => {
                    const targetId = link.getAttribute('href');
                    const targetElement = Utils.select(targetId);
                    
                    if (targetElement) {
                        e.preventDefault();
                        this.scrollToElement(targetElement);
                        
                        // Update URL without triggering scroll
                        if (history.pushState) {
                            history.pushState(null, null, targetId);
                        }
                    }
                });
            });
        },

        scrollToElement: function(element) {
            const headerHeight = this.getHeaderHeight();
            const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - headerHeight - 20;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        },

        getHeaderHeight: function() {
            const header = Utils.select('header, .header, .site-header');
            return header ? header.offsetHeight : 0;
        }
    };

    // Sticky Header Module
    const StickyHeader = {
        init: function() {
            this.header = Utils.select('header, .header, .site-header');
            if (!this.header) return;

            this.lastScrollTop = 0;
            this.scrollThreshold = 100;
            this.headerHeight = this.header.offsetHeight;

            // Create placeholder to prevent content jump
            this.createPlaceholder();
            
            // Setup scroll listener with throttling
            this.handleScroll = Utils.throttle(this.onScroll.bind(this), 100);
            window.addEventListener('scroll', this.handleScroll);
            
            // Initial check
            this.onScroll();
        },

        createPlaceholder: function() {
            this.placeholder = document.createElement('div');
            this.placeholder.style.height = this.headerHeight + 'px';
            this.placeholder.style.display = 'none';
            this.header.parentNode.insertBefore(this.placeholder, this.header.nextSibling);
        },

        onScroll: function() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            // Add/remove sticky class
            if (scrollTop > this.scrollThreshold) {
                this.header.classList.add('sticky', 'scrolled');
                this.placeholder.style.display = 'block';
                
                // Hide/show on scroll direction
                if (scrollTop > this.lastScrollTop && scrollTop > this.headerHeight * 2) {
                    // Scrolling down
                    this.header.classList.add('hidden');
                } else {
                    // Scrolling up
                    this.header.classList.remove('hidden');
                }
            } else {
                this.header.classList.remove('sticky', 'scrolled', 'hidden');
                this.placeholder.style.display = 'none';
            }
            
            this.lastScrollTop = scrollTop;
        }
    };

    // Enhanced Form Validation Module
    const FormHandler = {
        init: function() {
            const forms = Utils.selectAll('form');
            forms.forEach(form => this.setupForm(form));
        },

        setupForm: function(form) {
            // Skip if no validation needed
            if (form.hasAttribute('novalidate')) return;

            // Add progress indicator
            this.addProgressIndicator(form);

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                if (this.validateForm(form)) {
                    this.submitForm(form);
                }
            });

            // Real-time validation with enhanced feedback
            const inputs = Utils.selectAll('input, textarea, select', form);
            inputs.forEach(input => {
                // Add character counter for textareas
                if (input.tagName === 'TEXTAREA' && input.hasAttribute('maxlength')) {
                    this.addCharacterCounter(input);
                }

                input.addEventListener('blur', () => this.validateField(input));
                input.addEventListener('input', Utils.debounce(() => {
                    if (input.classList.contains('error') || input.value.length > 0) {
                        this.validateField(input);
                    }
                    this.updateProgress(form);
                }, 500));

                // Add focus effects
                input.addEventListener('focus', () => {
                    input.parentElement.classList.add('focused');
                });

                input.addEventListener('blur', () => {
                    input.parentElement.classList.remove('focused');
                });
            });
        },

        addProgressIndicator: function(form) {
            const progress = document.createElement('div');
            progress.className = 'form-progress';
            progress.innerHTML = '<div class="form-progress-bar"></div>';
            form.insertBefore(progress, form.firstChild);
        },

        updateProgress: function(form) {
            const inputs = Utils.selectAll('input[required], textarea[required], select[required]', form);
            const filled = Array.from(inputs).filter(input => input.value.trim() !== '');
            const percentage = (filled.length / inputs.length) * 100;
            
            const progressBar = form.querySelector('.form-progress-bar');
            if (progressBar) {
                progressBar.style.width = percentage + '%';
                progressBar.setAttribute('aria-valuenow', Math.round(percentage));
            }
        },

        addCharacterCounter: function(textarea) {
            const maxLength = parseInt(textarea.getAttribute('maxlength'));
            const counter = document.createElement('div');
            counter.className = 'character-counter';
            counter.textContent = `0 / ${maxLength}`;
            
            textarea.parentElement.appendChild(counter);
            
            textarea.addEventListener('input', () => {
                const remaining = maxLength - textarea.value.length;
                counter.textContent = `${textarea.value.length} / ${maxLength}`;
                
                if (remaining < 20) {
                    counter.classList.add('warning');
                } else {
                    counter.classList.remove('warning');
                }
            });
        },

        validateForm: function(form) {
            const inputs = Utils.selectAll('input, textarea, select', form);
            let isValid = true;
            let firstError = null;

            inputs.forEach(input => {
                if (!this.validateField(input)) {
                    isValid = false;
                    if (!firstError) {
                        firstError = input;
                    }
                }
            });

            // Focus first error field
            if (firstError) {
                firstError.focus();
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            return isValid;
        },

        validateField: function(field) {
            const value = field.value.trim();
            let isValid = true;
            let errorMessage = '';

            // Remove previous error
            this.clearError(field);

            // Required validation
            if (field.hasAttribute('required') && !value) {
                errorMessage = 'This field is required';
                isValid = false;
            }

            // Email validation with more comprehensive regex
            else if (field.type === 'email' && value) {
                const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                if (!emailRegex.test(value)) {
                    errorMessage = 'Please enter a valid email address';
                    isValid = false;
                }
            }

            // Phone validation with UK format
            else if (field.type === 'tel' && value) {
                const phoneRegex = /^[\d\s\-\+\(\)]+$/;
                const cleanPhone = value.replace(/\D/g, '');
                
                if (!phoneRegex.test(value) || cleanPhone.length < 10 || cleanPhone.length > 15) {
                    errorMessage = 'Please enter a valid UK phone number';
                    isValid = false;
                }
            }

            // Postcode validation (UK)
            else if (field.name === 'postcode' && value) {
                const postcodeRegex = /^[A-Z]{1,2}[0-9]{1,2}[A-Z]?\s?[0-9][A-Z]{2}$/i;
                if (!postcodeRegex.test(value)) {
                    errorMessage = 'Please enter a valid UK postcode';
                    isValid = false;
                }
            }

            // Min/Max length validation
            else if (field.hasAttribute('minlength')) {
                const minLength = parseInt(field.getAttribute('minlength'));
                if (value.length < minLength) {
                    errorMessage = `Minimum ${minLength} characters required`;
                    isValid = false;
                }
            }
            
            else if (field.hasAttribute('maxlength')) {
                const maxLength = parseInt(field.getAttribute('maxlength'));
                if (value.length > maxLength) {
                    errorMessage = `Maximum ${maxLength} characters allowed`;
                    isValid = false;
                }
            }

            // Pattern validation
            else if (field.hasAttribute('pattern')) {
                const pattern = new RegExp(field.getAttribute('pattern'));
                if (!pattern.test(value)) {
                    errorMessage = field.getAttribute('data-pattern-error') || 'Please match the requested format';
                    isValid = false;
                }
            }

            // Custom validation for specific fields
            else if (field.name === 'budget' && value) {
                if (isNaN(value) || parseFloat(value) < 0) {
                    errorMessage = 'Please enter a valid budget amount';
                    isValid = false;
                }
            }

            if (!isValid) {
                this.showError(field, errorMessage);
            } else if (value) {
                this.showSuccess(field);
            }

            return isValid;
        },

        showError: function(field, message) {
            field.classList.add('error');
            field.classList.remove('success');
            
            // Create or update error message
            let errorEl = field.parentElement.querySelector('.error-message');
            if (!errorEl) {
                errorEl = document.createElement('span');
                errorEl.className = 'error-message';
                errorEl.id = 'error-' + (field.name || field.id);
                field.parentElement.appendChild(errorEl);
            }
            errorEl.textContent = message;
            
            // Add shake animation
            field.classList.add('shake');
            setTimeout(() => field.classList.remove('shake'), 500);
            
            // Set ARIA attributes
            field.setAttribute('aria-invalid', 'true');
            field.setAttribute('aria-describedby', errorEl.id);
        },

        showSuccess: function(field) {
            field.classList.add('success');
            field.classList.remove('error');
            
            // Add success icon
            let successIcon = field.parentElement.querySelector('.success-icon');
            if (!successIcon) {
                successIcon = document.createElement('span');
                successIcon.className = 'success-icon';
                successIcon.innerHTML = '✓';
                field.parentElement.appendChild(successIcon);
            }
            
            field.setAttribute('aria-invalid', 'false');
        },

        clearError: function(field) {
            field.classList.remove('error', 'success');
            const errorEl = field.parentElement.querySelector('.error-message');
            const successIcon = field.parentElement.querySelector('.success-icon');
            
            if (errorEl) {
                errorEl.remove();
            }
            if (successIcon) {
                successIcon.remove();
            }
            
            field.removeAttribute('aria-invalid');
            field.removeAttribute('aria-describedby');
        },

        submitForm: async function(form) {
            const submitBtn = form.querySelector('[type="submit"]');
            const originalText = submitBtn ? submitBtn.textContent : '';
            
            try {
                // Show loading state with spinner
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<span class="spinner"></span> Sending...';
                    submitBtn.classList.add('loading');
                }

                // Collect and validate form data
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);

                // Add metadata
                data.timestamp = new Date().toISOString();
                data.page = window.location.pathname;
                data.referrer = document.referrer;

                // For production, replace with actual API endpoint
                const response = await this.sendToAPI(data);

                if (response.success) {
                    // Success feedback
                    this.showSuccessMessage(form);
                    
                    // Track submission
                    this.trackSubmission(form, data);
                    
                    // Reset form after delay
                    setTimeout(() => {
                        form.reset();
                        this.updateProgress(form);
                    }, 1000);
                } else {
                    throw new Error(response.message || 'Submission failed');
                }

            } catch (error) {
                console.error('Form submission error:', error);
                this.showFormError(form, error.message || 'An error occurred. Please try again.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    submitBtn.classList.remove('loading');
                }
            }
        },

        sendToAPI: async function(data) {
            // Simulate API call - replace with actual endpoint
            return new Promise((resolve) => {
                console.log('Form data submitted:', data);
                setTimeout(() => {
                    resolve({ success: true });
                }, 1500);
            });
        },

        trackSubmission: function(form, data) {
            // Track with analytics
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_submit', {
                    'event_category': 'engagement',
                    'event_label': form.id || 'contact_form',
                    'value': data.type || 'general'
                });
            }

            // Store in localStorage for backup
            try {
                const submissions = JSON.parse(localStorage.getItem('form_submissions') || '[]');
                submissions.push({
                    id: Date.now(),
                    timestamp: data.timestamp,
                    type: form.id
                });
                
                // Keep only last 10 submissions
                if (submissions.length > 10) {
                    submissions.shift();
                }
                
                localStorage.setItem('form_submissions', JSON.stringify(submissions));
            } catch (e) {
                console.error('Error storing submission:', e);
            }
        },

        showSuccessMessage: function(form) {
            const message = document.createElement('div');
            message.className = 'success-message animated';
            message.innerHTML = `
                <div class="success-icon-large">✓</div>
                <h3>Thank You!</h3>
                <p>Your message has been sent successfully. We'll get back to you within 24 hours.</p>
            `;
            
            form.appendChild(message);
            
            // Animate in
            setTimeout(() => message.classList.add('show'), 10);
            
            // Remove after delay
            setTimeout(() => {
                message.classList.remove('show');
                setTimeout(() => message.remove(), 300);
            }, 5000);
        },

        showFormError: function(form, errorText) {
            const message = document.createElement('div');
            message.className = 'form-error-message animated';
            message.innerHTML = `
                <div class="error-icon-large">✕</div>
                <p>${errorText}</p>
                <button class="retry-btn">Try Again</button>
            `;
            
            form.appendChild(message);
            
            // Animate in
            setTimeout(() => message.classList.add('show'), 10);
            
            // Retry button
            const retryBtn = message.querySelector('.retry-btn');
            retryBtn.addEventListener('click', () => {
                message.classList.remove('show');
                setTimeout(() => message.remove(), 300);
            });
            
            // Auto remove
            setTimeout(() => {
                if (message.parentElement) {
                    message.classList.remove('show');
                    setTimeout(() => message.remove(), 300);
                }
            }, 7000);
        }
    };

    // Intersection Observer for Animations
    const ScrollAnimations = {
        init: function() {
            if (!('IntersectionObserver' in window)) {
                console.warn('IntersectionObserver not supported');
                return;
            }

            this.setupObserver();
            this.observeElements();
        },

        setupObserver: function() {
            const options = {
                root: null,
                rootMargin: '0px',
                threshold: 0.15
            };

            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateElement(entry.target);
                        
                        // Unobserve after animation for performance
                        if (!entry.target.hasAttribute('data-repeat-animation')) {
                            this.observer.unobserve(entry.target);
                        }
                    } else if (entry.target.hasAttribute('data-repeat-animation')) {
                        entry.target.classList.remove('animated', 'in-view');
                    }
                });
            }, options);
        },

        observeElements: function() {
            // Add data-animate attribute to elements you want to animate
            const animatedElements = Utils.selectAll('[data-animate], .fade-in, .slide-up, .zoom-in');
            
            animatedElements.forEach(element => {
                this.observer.observe(element);
                element.classList.add('animate-on-scroll');
            });
        },

        animateElement: function(element) {
            element.classList.add('animated', 'in-view');
            
            // Trigger custom animation if specified
            const animationType = element.getAttribute('data-animate');
            if (animationType) {
                element.classList.add(animationType);
            }

            // Dispatch custom event
            element.dispatchEvent(new CustomEvent('elementInView'));
        }
    };

    // Lazy Loading Module
    const LazyLoader = {
        init: function() {
            if ('loading' in HTMLImageElement.prototype) {
                // Native lazy loading supported
                this.setupNativeLazyLoading();
            } else {
                // Fallback to Intersection Observer
                this.setupObserverLazyLoading();
            }
        },

        setupNativeLazyLoading: function() {
            const images = Utils.selectAll('img[data-src]');
            images.forEach(img => {
                img.src = img.dataset.src;
                img.loading = 'lazy';
                if (img.dataset.srcset) {
                    img.srcset = img.dataset.srcset;
                }
                img.classList.add('lazy-loaded');
            });
        },

        setupObserverLazyLoading: function() {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px'
            });

            const images = Utils.selectAll('img[data-src]');
            images.forEach(img => imageObserver.observe(img));
        },

        loadImage: function(img) {
            const src = img.dataset.src;
            const srcset = img.dataset.srcset;

            if (!src) return;

            // Create temporary image to load
            const tempImg = new Image();
            
            tempImg.onload = () => {
                img.src = src;
                if (srcset) {
                    img.srcset = srcset;
                }
                img.classList.add('lazy-loaded');
                delete img.dataset.src;
                delete img.dataset.srcset;
            };

            tempImg.onerror = () => {
                console.error('Failed to load image:', src);
                img.classList.add('lazy-error');
            };

            tempImg.src = src;
        }
    };

    // Testimonial Carousel Module
    const TestimonialCarousel = {
        init: function() {
            this.carousel = Utils.select('.testimonial-carousel, .testimonials-slider');
            if (!this.carousel) return;

            this.slides = Utils.selectAll('.testimonial, .testimonial-slide', this.carousel);
            if (this.slides.length === 0) return;

            this.currentSlide = 0;
            this.autoPlayInterval = null;
            this.autoPlayDelay = 5000;
            this.isPlaying = true;

            this.setupCarousel();
            this.createControls();
            this.createIndicators();
            this.startAutoPlay();
            this.setupTouchEvents();
        },

        setupCarousel: function() {
            // Hide all slides except first
            this.slides.forEach((slide, index) => {
                slide.classList.toggle('active', index === 0);
                slide.setAttribute('aria-hidden', index !== 0);
            });
        },

        createControls: function() {
            const controlsWrapper = document.createElement('div');
            controlsWrapper.className = 'carousel-controls';

            // Previous button
            this.prevBtn = document.createElement('button');
            this.prevBtn.className = 'carousel-prev';
            this.prevBtn.innerHTML = '&larr;';
            this.prevBtn.setAttribute('aria-label', 'Previous testimonial');
            this.prevBtn.addEventListener('click', () => this.previousSlide());

            // Next button
            this.nextBtn = document.createElement('button');
            this.nextBtn.className = 'carousel-next';
            this.nextBtn.innerHTML = '&rarr;';
            this.nextBtn.setAttribute('aria-label', 'Next testimonial');
            this.nextBtn.addEventListener('click', () => this.nextSlide());

            controlsWrapper.appendChild(this.prevBtn);
            controlsWrapper.appendChild(this.nextBtn);
            this.carousel.appendChild(controlsWrapper);
        },

        createIndicators: function() {
            this.indicators = document.createElement('div');
            this.indicators.className = 'carousel-indicators';

            this.slides.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.className = 'carousel-dot';
                dot.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
                dot.classList.toggle('active', index === 0);
                
                dot.addEventListener('click', () => {
                    this.goToSlide(index);
                    this.resetAutoPlay();
                });

                this.indicators.appendChild(dot);
            });

            this.carousel.appendChild(this.indicators);
        },

        goToSlide: function(index) {
            // Hide current slide
            this.slides[this.currentSlide].classList.remove('active');
            this.slides[this.currentSlide].setAttribute('aria-hidden', 'true');
            this.indicators.children[this.currentSlide].classList.remove('active');

            // Show new slide
            this.currentSlide = index;
            this.slides[this.currentSlide].classList.add('active');
            this.slides[this.currentSlide].setAttribute('aria-hidden', 'false');
            this.indicators.children[this.currentSlide].classList.add('active');
        },

        nextSlide: function() {
            const nextIndex = (this.currentSlide + 1) % this.slides.length;
            this.goToSlide(nextIndex);
        },

        previousSlide: function() {
            const prevIndex = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
            this.goToSlide(prevIndex);
        },

        startAutoPlay: function() {
            if (!this.isPlaying) return;
            
            this.autoPlayInterval = setInterval(() => {
                this.nextSlide();
            }, this.autoPlayDelay);
        },

        stopAutoPlay: function() {
            if (this.autoPlayInterval) {
                clearInterval(this.autoPlayInterval);
                this.autoPlayInterval = null;
            }
        },

        resetAutoPlay: function() {
            this.stopAutoPlay();
            this.startAutoPlay();
        },

        setupTouchEvents: function() {
            let touchStartX = 0;
            let touchEndX = 0;

            this.carousel.addEventListener('touchstart', (e) => {
                touchStartX = e.touches[0].clientX;
                this.stopAutoPlay();
            });

            this.carousel.addEventListener('touchmove', (e) => {
                touchEndX = e.touches[0].clientX;
            });

            this.carousel.addEventListener('touchend', () => {
                const swipeThreshold = 50;
                const diff = touchStartX - touchEndX;

                if (Math.abs(diff) > swipeThreshold) {
                    if (diff > 0) {
                        this.nextSlide();
                    } else {
                        this.previousSlide();
                    }
                }

                this.startAutoPlay();
            });

            // Pause on hover
            this.carousel.addEventListener('mouseenter', () => this.stopAutoPlay());
            this.carousel.addEventListener('mouseleave', () => this.startAutoPlay());
        }
    };

    // Enhanced Service Cards Module
    const ServiceCards = {
        init: function() {
            const cards = Utils.selectAll('.service-card, .service-item, .card');
            
            cards.forEach(card => {
                this.enhanceCard(card);
            });

            // Setup filtering if available
            this.setupFiltering();
            
            // Setup comparison feature
            this.setupComparison();
        },

        enhanceCard: function(card) {
            // Add interactive states with 3D effect
            card.addEventListener('mouseenter', (e) => {
                card.classList.add('hovering');
                this.createRipple(e, card);
                this.add3DEffect(e, card);
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('hovering');
                this.remove3DEffect(card);
            });

            card.addEventListener('mousemove', (e) => {
                if (card.classList.contains('hovering')) {
                    this.update3DEffect(e, card);
                }
            });

            // Add click effect
            card.addEventListener('click', (e) => {
                this.createRipple(e, card);
                this.animateClick(card);
            });

            // Quick view button
            const quickViewBtn = card.querySelector('.quick-view, [data-quick-view]');
            if (quickViewBtn) {
                quickViewBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.showQuickView(card);
                });
            }

            // Make entire card clickable if it contains a link
            const link = card.querySelector('a:not(.quick-view)');
            if (link && !card.classList.contains('clickable')) {
                card.classList.add('clickable');
                card.style.cursor = 'pointer';
                
                card.addEventListener('click', (e) => {
                    if (!e.target.closest('a, button')) {
                        link.click();
                    }
                });
            }

            // Add lazy loading for card images
            const img = card.querySelector('img[data-src]');
            if (img) {
                this.lazyLoadImage(img);
            }
        },

        add3DEffect: function(event, card) {
            card.style.transition = 'transform 0.15s ease';
            card.style.transformStyle = 'preserve-3d';
        },

        update3DEffect: function(event, card) {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        },

        remove3DEffect: function(card) {
            card.style.transform = '';
        },

        animateClick: function(card) {
            card.classList.add('clicked');
            setTimeout(() => card.classList.remove('clicked'), 300);
        },

        createRipple: function(event, card) {
            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            
            const rect = card.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = event.clientX - rect.left - size / 2;
            const y = event.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            
            card.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        },

        showQuickView: function(card) {
            const modal = document.createElement('div');
            modal.className = 'quick-view-modal';
            
            const title = card.querySelector('h3, .card-title')?.textContent || 'Service Details';
            const description = card.querySelector('p, .card-description')?.textContent || '';
            const image = card.querySelector('img')?.src || '';
            const price = card.dataset.price || 'Contact for pricing';
            
            modal.innerHTML = `
                <div class="quick-view-content">
                    <button class="close-quick-view">&times;</button>
                    ${image ? `<img src="${image}" alt="${title}">` : ''}
                    <h2>${title}</h2>
                    <p class="description">${description}</p>
                    <div class="price-info">
                        <span class="label">Starting from:</span>
                        <span class="price">${price}</span>
                    </div>
                    <div class="actions">
                        <button class="btn-primary">Get Quote</button>
                        <button class="btn-secondary">Learn More</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            setTimeout(() => modal.classList.add('active'), 10);
            
            // Close handlers
            const closeBtn = modal.querySelector('.close-quick-view');
            const primaryBtn = modal.querySelector('.btn-primary');
            
            closeBtn.addEventListener('click', () => this.closeQuickView(modal));
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeQuickView(modal);
            });
            
            primaryBtn.addEventListener('click', () => {
                this.closeQuickView(modal);
                const contactForm = Utils.select('#contact');
                if (contactForm) {
                    SmoothScroll.scrollToElement(contactForm);
                }
            });
        },

        closeQuickView: function(modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        },

        setupFiltering: function() {
            const filterButtons = Utils.selectAll('[data-service-filter]');
            if (filterButtons.length === 0) return;

            const cards = Utils.selectAll('.service-card[data-category]');
            
            filterButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const filter = btn.dataset.serviceFilter;
                    
                    // Update active button
                    filterButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    
                    // Filter cards with animation
                    cards.forEach((card, index) => {
                        if (filter === 'all' || card.dataset.category === filter) {
                            setTimeout(() => {
                                card.style.display = 'block';
                                card.classList.add('fade-in');
                            }, index * 50);
                        } else {
                            card.classList.remove('fade-in');
                            setTimeout(() => {
                                card.style.display = 'none';
                            }, 300);
                        }
                    });
                });
            });
        },

        setupComparison: function() {
            const compareButtons = Utils.selectAll('.compare-service');
            if (compareButtons.length === 0) return;

            this.comparisonList = [];
            
            compareButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const card = btn.closest('.service-card');
                    if (card) {
                        this.toggleComparison(card, btn);
                    }
                });
            });
        },

        toggleComparison: function(card, btn) {
            const serviceId = card.dataset.serviceId || card.id;
            
            if (this.comparisonList.includes(serviceId)) {
                // Remove from comparison
                this.comparisonList = this.comparisonList.filter(id => id !== serviceId);
                card.classList.remove('in-comparison');
                btn.textContent = 'Compare';
            } else {
                // Add to comparison
                if (this.comparisonList.length >= 3) {
                    this.showNotification('Maximum 3 services can be compared');
                    return;
                }
                
                this.comparisonList.push(serviceId);
                card.classList.add('in-comparison');
                btn.textContent = 'Remove';
            }
            
            this.updateComparisonBar();
        },

        updateComparisonBar: function() {
            let bar = Utils.select('.comparison-bar');
            
            if (this.comparisonList.length > 0) {
                if (!bar) {
                    bar = this.createComparisonBar();
                }
                
                const count = bar.querySelector('.comparison-count');
                count.textContent = `${this.comparisonList.length} service${this.comparisonList.length > 1 ? 's' : ''} selected`;
                
                bar.classList.add('active');
            } else if (bar) {
                bar.classList.remove('active');
            }
        },

        createComparisonBar: function() {
            const bar = document.createElement('div');
            bar.className = 'comparison-bar';
            bar.innerHTML = `
                <span class="comparison-count">0 services selected</span>
                <button class="btn-compare">Compare Now</button>
                <button class="btn-clear">Clear All</button>
            `;
            
            document.body.appendChild(bar);
            
            const compareBtn = bar.querySelector('.btn-compare');
            const clearBtn = bar.querySelector('.btn-clear');
            
            compareBtn.addEventListener('click', () => this.showComparison());
            clearBtn.addEventListener('click', () => this.clearComparison());
            
            return bar;
        },

        showComparison: function() {
            // Create comparison modal with selected services
            console.log('Comparing services:', this.comparisonList);
            // Implementation would show detailed comparison
        },

        clearComparison: function() {
            const cards = Utils.selectAll('.service-card.in-comparison');
            const buttons = Utils.selectAll('.compare-service');
            
            cards.forEach(card => card.classList.remove('in-comparison'));
            buttons.forEach(btn => btn.textContent = 'Compare');
            
            this.comparisonList = [];
            this.updateComparisonBar();
        },

        showNotification: function(message) {
            const notification = document.createElement('div');
            notification.className = 'service-notification';
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            setTimeout(() => notification.classList.add('show'), 10);
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        },

        lazyLoadImage: function(img) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const image = entry.target;
                        image.src = image.dataset.src;
                        image.classList.add('loaded');
                        observer.unobserve(image);
                    }
                });
            });
            
            imageObserver.observe(img);
        }
    };

    // FAQ Accordion Module
    const FAQAccordion = {
        init: function() {
            const faqItems = Utils.selectAll('.faq-item, [data-accordion-item]');
            if (faqItems.length === 0) return;

            faqItems.forEach(item => {
                this.setupAccordionItem(item);
            });

            // Allow only one open at a time if specified
            const container = Utils.select('.faq-accordion, [data-accordion]');
            if (container && container.dataset.accordionSingle === 'true') {
                this.singleMode = true;
                this.container = container;
            }
        },

        setupAccordionItem: function(item) {
            const trigger = item.querySelector('.faq-question, [data-accordion-trigger]');
            const content = item.querySelector('.faq-answer, [data-accordion-content]');
            
            if (!trigger || !content) return;

            // Set initial state
            const isOpen = item.classList.contains('active') || item.dataset.open === 'true';
            this.setItemState(item, trigger, content, isOpen);

            // Add click handler
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleItem(item, trigger, content);
            });

            // Keyboard navigation
            trigger.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleItem(item, trigger, content);
                }
            });
        },

        toggleItem: function(item, trigger, content) {
            const isOpen = item.classList.contains('active');
            
            // Close other items in single mode
            if (this.singleMode && !isOpen && this.container) {
                const otherItems = Utils.selectAll('.faq-item.active, [data-accordion-item].active', this.container);
                otherItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        const otherTrigger = otherItem.querySelector('.faq-question, [data-accordion-trigger]');
                        const otherContent = otherItem.querySelector('.faq-answer, [data-accordion-content]');
                        this.setItemState(otherItem, otherTrigger, otherContent, false);
                    }
                });
            }

            // Toggle current item
            this.setItemState(item, trigger, content, !isOpen);
        },

        setItemState: function(item, trigger, content, isOpen) {
            if (isOpen) {
                item.classList.add('active');
                trigger.setAttribute('aria-expanded', 'true');
                content.setAttribute('aria-hidden', 'false');
                
                // Animate open
                content.style.height = 'auto';
                const height = content.offsetHeight;
                content.style.height = '0';
                content.offsetHeight; // Force reflow
                content.style.transition = 'height 0.3s ease, opacity 0.3s ease';
                content.style.height = height + 'px';
                content.style.opacity = '1';
                
                setTimeout(() => {
                    content.style.height = 'auto';
                }, 300);
            } else {
                item.classList.remove('active');
                trigger.setAttribute('aria-expanded', 'false');
                content.setAttribute('aria-hidden', 'true');
                
                // Animate close
                const height = content.offsetHeight;
                content.style.height = height + 'px';
                content.offsetHeight; // Force reflow
                content.style.transition = 'height 0.3s ease, opacity 0.3s ease';
                content.style.height = '0';
                content.style.opacity = '0';
            }
        }
    };

    // Service Area Interactive Module
    const ServiceArea = {
        init: function() {
            const areaMap = Utils.select('.service-area-map, [data-service-map]');
            const areaList = Utils.select('.service-area-list, [data-area-list]');
            
            if (areaMap || areaList) {
                this.setupInteractiveAreas();
            }

            // Setup area cards
            this.setupAreaCards();
        },

        setupInteractiveAreas: function() {
            const areas = Utils.selectAll('.area-item, [data-area]');
            
            areas.forEach(area => {
                // Add hover effects
                area.addEventListener('mouseenter', () => {
                    area.classList.add('highlight');
                    this.showAreaInfo(area);
                });

                area.addEventListener('mouseleave', () => {
                    area.classList.remove('highlight');
                    this.hideAreaInfo();
                });

                // Add click to show details
                area.addEventListener('click', () => {
                    this.showAreaDetails(area);
                });
            });
        },

        setupAreaCards: function() {
            const cards = Utils.selectAll('.area-card, [data-area-card]');
            
            cards.forEach(card => {
                const expandBtn = card.querySelector('.expand-details');
                const details = card.querySelector('.area-details');
                
                if (expandBtn && details) {
                    expandBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        card.classList.toggle('expanded');
                        details.classList.toggle('show');
                        expandBtn.textContent = card.classList.contains('expanded') ? 'Show Less' : 'Learn More';
                    });
                }
            });
        },

        showAreaInfo: function(area) {
            const tooltip = this.createTooltip(area);
            document.body.appendChild(tooltip);
            
            // Position tooltip
            const rect = area.getBoundingClientRect();
            tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
            tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + window.scrollY + 'px';
            
            setTimeout(() => {
                tooltip.classList.add('visible');
            }, 10);
        },

        hideAreaInfo: function() {
            const tooltip = Utils.select('.area-tooltip');
            if (tooltip) {
                tooltip.classList.remove('visible');
                setTimeout(() => tooltip.remove(), 300);
            }
        },

        createTooltip: function(area) {
            const tooltip = document.createElement('div');
            tooltip.className = 'area-tooltip';
            tooltip.innerHTML = `
                <strong>${area.dataset.areaName || area.textContent}</strong>
                <p>${area.dataset.areaInfo || 'Professional decorating services available'}</p>
            `;
            return tooltip;
        },

        showAreaDetails: function(area) {
            const modal = document.createElement('div');
            modal.className = 'area-modal';
            modal.innerHTML = `
                <div class="area-modal-content">
                    <button class="modal-close">&times;</button>
                    <h3>${area.dataset.areaName || area.textContent}</h3>
                    <p>${area.dataset.areaDetails || 'We provide comprehensive decorating services in this area.'}</p>
                    <button class="cta-button">Get Quote for This Area</button>
                </div>
            `;
            
            document.body.appendChild(modal);
            setTimeout(() => modal.classList.add('visible'), 10);
            
            // Close handlers
            const closeBtn = modal.querySelector('.modal-close');
            const ctaBtn = modal.querySelector('.cta-button');
            
            closeBtn.addEventListener('click', () => this.closeModal(modal));
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeModal(modal);
            });
            
            ctaBtn.addEventListener('click', () => {
                this.closeModal(modal);
                // Scroll to contact form
                const contactForm = Utils.select('#contact, .contact-form');
                if (contactForm) {
                    SmoothScroll.scrollToElement(contactForm);
                }
            });
        },

        closeModal: function(modal) {
            modal.classList.remove('visible');
            setTimeout(() => modal.remove(), 300);
        }
    };

    // Dynamic Testimonial Display Module
    const DynamicTestimonials = {
        init: function() {
            // Enhanced testimonial carousel
            this.setupTestimonialGrid();
            this.setupTestimonialFilters();
            this.setupRatingDisplay();
        },

        setupTestimonialGrid: function() {
            const grid = Utils.select('.testimonials-grid, [data-testimonials-grid]');
            if (!grid) return;

            const testimonials = Utils.selectAll('.testimonial-card', grid);
            
            // Add staggered animation
            testimonials.forEach((card, index) => {
                card.style.animationDelay = `${index * 0.1}s`;
                card.classList.add('fade-in-up');
            });

            // Add read more functionality
            testimonials.forEach(card => {
                const content = card.querySelector('.testimonial-content');
                const text = content ? content.textContent : '';
                
                if (text.length > 150) {
                    const truncated = text.substring(0, 150);
                    const full = text;
                    
                    content.innerHTML = `
                        <span class="truncated">${truncated}...</span>
                        <span class="full-text" style="display: none;">${full}</span>
                        <button class="read-more-btn">Read More</button>
                    `;
                    
                    const btn = content.querySelector('.read-more-btn');
                    const truncatedSpan = content.querySelector('.truncated');
                    const fullSpan = content.querySelector('.full-text');
                    
                    btn.addEventListener('click', () => {
                        if (fullSpan.style.display === 'none') {
                            truncatedSpan.style.display = 'none';
                            fullSpan.style.display = 'inline';
                            btn.textContent = 'Read Less';
                        } else {
                            truncatedSpan.style.display = 'inline';
                            fullSpan.style.display = 'none';
                            btn.textContent = 'Read More';
                        }
                    });
                }
            });
        },

        setupTestimonialFilters: function() {
            const filterContainer = Utils.select('.testimonial-filters');
            if (!filterContainer) return;

            const filters = Utils.selectAll('[data-filter]', filterContainer);
            const testimonials = Utils.selectAll('.testimonial-card[data-category]');

            filters.forEach(filter => {
                filter.addEventListener('click', () => {
                    const category = filter.dataset.filter;
                    
                    // Update active filter
                    filters.forEach(f => f.classList.remove('active'));
                    filter.classList.add('active');
                    
                    // Filter testimonials
                    testimonials.forEach(testimonial => {
                        if (category === 'all' || testimonial.dataset.category === category) {
                            testimonial.style.display = 'block';
                            testimonial.classList.add('fade-in');
                        } else {
                            testimonial.style.display = 'none';
                        }
                    });
                });
            });
        },

        setupRatingDisplay: function() {
            const ratings = Utils.selectAll('.star-rating, [data-rating]');
            
            ratings.forEach(ratingElement => {
                const rating = parseFloat(ratingElement.dataset.rating || 5);
                const stars = this.createStars(rating);
                
                if (!ratingElement.querySelector('.star')) {
                    ratingElement.innerHTML = stars;
                }
            });
        },

        createStars: function(rating) {
            let stars = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= rating) {
                    stars += '<span class="star filled">★</span>';
                } else if (i - 0.5 <= rating) {
                    stars += '<span class="star half">★</span>';
                } else {
                    stars += '<span class="star empty">☆</span>';
                }
            }
            return stars;
        }
    };

    // Click-to-Call Tracking
    const CallTracking = {
        init: function() {
            const phoneLinks = Utils.selectAll('a[href^="tel:"]');
            
            phoneLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    this.trackCall(link);
                });

                // Add visual feedback
                link.addEventListener('mousedown', () => {
                    link.classList.add('calling');
                });

                link.addEventListener('mouseup', () => {
                    setTimeout(() => link.classList.remove('calling'), 200);
                });
            });
        },

        trackCall: function(link) {
            const phoneNumber = link.getAttribute('href').replace('tel:', '');
            const location = link.dataset.location || 'unknown';
            
            // Log call click
            console.log('Phone call initiated:', {
                number: phoneNumber,
                location: location,
                timestamp: new Date().toISOString(),
                page: window.location.pathname,
                referrer: document.referrer,
                device: this.getDeviceType()
            });

            // Send to analytics if available
            if (typeof gtag !== 'undefined') {
                gtag('event', 'click_to_call', {
                    'event_category': 'engagement',
                    'event_label': phoneNumber,
                    'value': location,
                    'custom_map.dimension1': this.getDeviceType()
                });
            }

            if (typeof ga !== 'undefined') {
                ga('send', 'event', 'Contact', 'Call', phoneNumber);
            }

            // Store in localStorage for internal tracking
            this.storeCallData(phoneNumber, location);

            // Show feedback
            this.showCallFeedback(phoneNumber);
        },

        getDeviceType: function() {
            const width = window.innerWidth;
            if (width < 768) return 'mobile';
            if (width < 1024) return 'tablet';
            return 'desktop';
        },

        showCallFeedback: function(number) {
            const feedback = document.createElement('div');
            feedback.className = 'call-feedback';
            feedback.textContent = `Calling ${number}...`;
            document.body.appendChild(feedback);
            
            setTimeout(() => feedback.classList.add('show'), 10);
            setTimeout(() => {
                feedback.classList.remove('show');
                setTimeout(() => feedback.remove(), 300);
            }, 2000);
        },

        storeCallData: function(number, location) {
            const callData = {
                number: number,
                location: location,
                timestamp: Date.now(),
                page: window.location.pathname,
                device: this.getDeviceType()
            };

            let calls = [];
            try {
                const stored = localStorage.getItem('call_tracking');
                if (stored) {
                    calls = JSON.parse(stored);
                }
            } catch (e) {
                console.error('Error reading call tracking data:', e);
            }

            calls.push(callData);
            
            // Keep only last 50 calls
            if (calls.length > 50) {
                calls = calls.slice(-50);
            }

            try {
                localStorage.setItem('call_tracking', JSON.stringify(calls));
            } catch (e) {
                console.error('Error storing call tracking data:', e);
            }
        }
    };

    // Performance Monitor
    const PerformanceMonitor = {
        init: function() {
            if (!window.performance || !performance.timing) return;

            window.addEventListener('load', () => {
                setTimeout(() => {
                    this.logPerformanceMetrics();
                }, 0);
            });
        },

        logPerformanceMetrics: function() {
            const timing = performance.timing;
            const metrics = {
                domContentLoaded: timing.domContentLoadedEventEnd - timing.domContentLoadedEventStart,
                loadComplete: timing.loadEventEnd - timing.loadEventStart,
                domInteractive: timing.domInteractive - timing.domLoading,
                pageLoadTime: timing.loadEventEnd - timing.navigationStart,
                connectTime: timing.connectEnd - timing.connectStart,
                renderTime: timing.domComplete - timing.domLoading
            };

            console.log('Performance Metrics:', metrics);

            // Log slow resources
            if (performance.getEntriesByType) {
                const resources = performance.getEntriesByType('resource');
                const slowResources = resources.filter(r => r.duration > 500);
                
                if (slowResources.length > 0) {
                    console.warn('Slow resources detected:', slowResources.map(r => ({
                        name: r.name,
                        duration: Math.round(r.duration) + 'ms',
                        type: r.initiatorType
                    })));
                }
            }
        }
    };

    // Gallery Lightbox Module
    const GalleryLightbox = {
        init: function() {
            const galleries = Utils.selectAll('.gallery, [data-gallery]');
            if (galleries.length === 0) return;

            galleries.forEach(gallery => {
                this.setupGallery(gallery);
            });
        },

        setupGallery: function(gallery) {
            const images = Utils.selectAll('img, [data-lightbox]', gallery);
            
            images.forEach((img, index) => {
                img.style.cursor = 'pointer';
                img.addEventListener('click', () => {
                    this.openLightbox(img, images, index);
                });
            });
        },

        openLightbox: function(img, allImages, currentIndex) {
            const lightbox = document.createElement('div');
            lightbox.className = 'lightbox';
            lightbox.innerHTML = `
                <div class="lightbox-content">
                    <button class="lightbox-close">&times;</button>
                    <button class="lightbox-prev">‹</button>
                    <button class="lightbox-next">›</button>
                    <img src="${img.src}" alt="${img.alt || ''}">
                    <div class="lightbox-caption">${img.alt || ''}</div>
                    <div class="lightbox-counter">${currentIndex + 1} / ${allImages.length}</div>
                </div>
            `;

            document.body.appendChild(lightbox);
            setTimeout(() => lightbox.classList.add('active'), 10);

            // Navigation
            const closeBtn = lightbox.querySelector('.lightbox-close');
            const prevBtn = lightbox.querySelector('.lightbox-prev');
            const nextBtn = lightbox.querySelector('.lightbox-next');
            const lightboxImg = lightbox.querySelector('img');
            const caption = lightbox.querySelector('.lightbox-caption');
            const counter = lightbox.querySelector('.lightbox-counter');

            let index = currentIndex;

            const updateImage = (newIndex) => {
                index = newIndex;
                const newImg = allImages[index];
                lightboxImg.src = newImg.src;
                lightboxImg.alt = newImg.alt || '';
                caption.textContent = newImg.alt || '';
                counter.textContent = `${index + 1} / ${allImages.length}`;
            };

            prevBtn.addEventListener('click', () => {
                updateImage((index - 1 + allImages.length) % allImages.length);
            });

            nextBtn.addEventListener('click', () => {
                updateImage((index + 1) % allImages.length);
            });

            closeBtn.addEventListener('click', () => this.closeLightbox(lightbox));
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox) this.closeLightbox(lightbox);
            });

            // Keyboard navigation
            const handleKeyboard = (e) => {
                if (e.key === 'Escape') this.closeLightbox(lightbox);
                if (e.key === 'ArrowLeft') updateImage((index - 1 + allImages.length) % allImages.length);
                if (e.key === 'ArrowRight') updateImage((index + 1) % allImages.length);
            };

            document.addEventListener('keydown', handleKeyboard);
            lightbox.dataset.keyboardHandler = handleKeyboard;
        },

        closeLightbox: function(lightbox) {
            lightbox.classList.remove('active');
            
            // Remove keyboard handler
            if (lightbox.dataset.keyboardHandler) {
                document.removeEventListener('keydown', lightbox.dataset.keyboardHandler);
            }

            setTimeout(() => lightbox.remove(), 300);
        }
    };

    // Back to Top Button Module
    const BackToTop = {
        init: function() {
            this.createButton();
            this.setupScrollListener();
        },

        createButton: function() {
            this.button = document.createElement('button');
            this.button.className = 'back-to-top';
            this.button.innerHTML = '↑';
            this.button.setAttribute('aria-label', 'Back to top');
            this.button.style.display = 'none';
            
            document.body.appendChild(this.button);

            this.button.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        },

        setupScrollListener: function() {
            const toggleButton = Utils.throttle(() => {
                if (window.pageYOffset > 300) {
                    this.button.style.display = 'block';
                    setTimeout(() => this.button.classList.add('visible'), 10);
                } else {
                    this.button.classList.remove('visible');
                    setTimeout(() => {
                        if (!this.button.classList.contains('visible')) {
                            this.button.style.display = 'none';
                        }
                    }, 300);
                }
            }, 200);

            window.addEventListener('scroll', toggleButton);
        }
    };

    // Cookie Consent Module
    const CookieConsent = {
        init: function() {
            if (this.hasConsent()) return;

            this.showBanner();
        },

        hasConsent: function() {
            return localStorage.getItem('cookie_consent') === 'accepted';
        },

        showBanner: function() {
            const banner = document.createElement('div');
            banner.className = 'cookie-banner';
            banner.innerHTML = `
                <div class="cookie-content">
                    <p>We use cookies to enhance your experience. By continuing to visit this site, you agree to our use of cookies.</p>
                    <div class="cookie-actions">
                        <button class="accept-cookies">Accept</button>
                        <button class="decline-cookies">Decline</button>
                        <a href="/privacy-policy" class="cookie-link">Learn More</a>
                    </div>
                </div>
            `;

            document.body.appendChild(banner);
            setTimeout(() => banner.classList.add('visible'), 100);

            const acceptBtn = banner.querySelector('.accept-cookies');
            const declineBtn = banner.querySelector('.decline-cookies');

            acceptBtn.addEventListener('click', () => {
                localStorage.setItem('cookie_consent', 'accepted');
                this.hideBanner(banner);
                this.enableAnalytics();
            });

            declineBtn.addEventListener('click', () => {
                localStorage.setItem('cookie_consent', 'declined');
                this.hideBanner(banner);
            });
        },

        hideBanner: function(banner) {
            banner.classList.remove('visible');
            setTimeout(() => banner.remove(), 300);
        },

        enableAnalytics: function() {
            // Enable analytics tracking
            console.log('Analytics enabled');
        }
    };

    // Accessibility Enhancements
    const Accessibility = {
        init: function() {
            this.setupSkipLinks();
            this.setupFocusIndicators();
            this.setupAriaLabels();
        },

        setupSkipLinks: function() {
            const skipLink = document.createElement('a');
            skipLink.className = 'skip-link';
            skipLink.href = '#main-content';
            skipLink.textContent = 'Skip to main content';
            
            document.body.insertBefore(skipLink, document.body.firstChild);
        },

        setupFocusIndicators: function() {
            // Add focus visible class for keyboard navigation
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    document.body.classList.add('keyboard-nav');
                }
            });

            document.addEventListener('mousedown', () => {
                document.body.classList.remove('keyboard-nav');
            });
        },

        setupAriaLabels: function() {
            // Add ARIA labels to interactive elements without them
            const buttons = Utils.selectAll('button:not([aria-label])');
            buttons.forEach(btn => {
                if (!btn.textContent.trim() && !btn.getAttribute('aria-label')) {
                    // Try to infer label from context
                    const icon = btn.querySelector('i, svg');
                    if (icon && icon.className) {
                        btn.setAttribute('aria-label', icon.className.replace(/[-_]/g, ' '));
                    }
                }
            });
        }
    };

    // Initialize all modules when DOM is ready
    function initApp() {
        try {
            // Core modules
            MobileMenu.init();
            SmoothScroll.init();
            StickyHeader.init();
            FormHandler.init();
            ScrollAnimations.init();
            LazyLoader.init();
            
            // Enhanced modules
            ServiceCards.init();
            TestimonialCarousel.init();
            DynamicTestimonials.init();
            
            // New feature modules
            FAQAccordion.init();
            ServiceArea.init();
            CallTracking.init();
            GalleryLightbox.init();
            BackToTop.init();
            
            // Utility modules
            CookieConsent.init();
            Accessibility.init();
            PerformanceMonitor.init();

            // Log successful initialization
            console.log('%c✓ St Albans Decorators App Initialized', 'color: green; font-weight: bold');
            console.log('Version: 2.0.0');
            console.log('Modules loaded:', {
                core: ['MobileMenu', 'SmoothScroll', 'StickyHeader', 'FormHandler'],
                enhanced: ['ServiceCards', 'Testimonials', 'FAQ', 'ServiceArea'],
                tracking: ['CallTracking', 'PerformanceMonitor'],
                ui: ['GalleryLightbox', 'BackToTop'],
                compliance: ['CookieConsent', 'Accessibility']
            });

        } catch (error) {
            console.error('Error initializing app:', error);
            
            // Fallback for critical features
            document.body.classList.add('js-error');
        }
    }

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }

    // Handle dynamic content loading
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.addedNodes.length) {
                // Re-initialize modules for dynamically added content
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        // Check for specific components and re-initialize
                        if (node.querySelector('.service-card')) {
                            ServiceCards.init();
                        }
                        if (node.querySelector('.faq-item')) {
                            FAQAccordion.init();
                        }
                        if (node.querySelector('form')) {
                            FormHandler.init();
                        }
                    }
                });
            }
        });
    });

    // Observe changes in the body
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Expose API for external use
    window.StAlbansApp = {
        // Utility functions
        Utils,
        
        // Core modules
        MobileMenu,
        SmoothScroll,
        StickyHeader,
        FormHandler,
        
        // Feature modules
        ServiceCards,
        TestimonialCarousel,
        FAQAccordion,
        ServiceArea,
        CallTracking,
        
        // UI modules
        GalleryLightbox,
        BackToTop,
        LazyLoader,
        ScrollAnimations,
        
        // Compliance
        CookieConsent,
        Accessibility,
        
        // Monitoring
        PerformanceMonitor,
        
        // Public methods
        scrollTo: SmoothScroll.scrollToElement,
        validateForm: FormHandler.validateForm,
        trackEvent: (category, action, label) => {
            if (typeof gtag !== 'undefined') {
                gtag('event', action, {
                    'event_category': category,
                    'event_label': label
                });
            }
        }
    };

})();