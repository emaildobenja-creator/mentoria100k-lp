document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       SCROLL REVEAL ANIMATIONS
       ========================================================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        // Fallback for older browsers
        revealElements.forEach(el => el.classList.add('revealed'));
    }

    /* ==========================================================================
       TESTIMONIALS CAROUSEL
       ========================================================================== */
    const track = document.querySelector('.carousel-track');
    const slides = Array.from(track.children);
    const nextBtn = document.querySelector('.next-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const dotsContainer = document.querySelector('.carousel-dots');
    
    let currentIndex = 0;
    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let animationID;
    
    // Set slides display count based on window size
    function getVisibleSlidesCount() {
        return window.innerWidth >= 768 ? 2 : 1;
    }
    
    function getSlideWidth() {
        return track.parentElement.clientWidth / getVisibleSlidesCount();
    }
    
    // Create Indicator Dots
    function createDots() {
        dotsContainer.innerHTML = '';
        const visibleSlides = getVisibleSlidesCount();
        const dotsCount = slides.length - visibleSlides + 1;
        
        if (slides.length <= visibleSlides) {
            nextBtn.style.display = 'none';
            prevBtn.style.display = 'none';
            dotsContainer.style.display = 'none';
            return;
        } else {
            nextBtn.style.display = 'flex';
            prevBtn.style.display = 'flex';
            dotsContainer.style.display = 'flex';
        }
        
        for (let i = 0; i < dotsCount; i++) {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => moveToSlide(i));
            dotsContainer.appendChild(dot);
        }
    }
    
    function updateDots() {
        const dots = Array.from(dotsContainer.children);
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function layoutSlides() {
        const slideWidth = getSlideWidth();
        slides.forEach(slide => {
            slide.style.width = `${slideWidth}px`;
        });
        moveToSlide(currentIndex, false);
        createDots();
    }

    function moveToSlide(index, withTransition = true) {
        const maxIndex = slides.length - getVisibleSlidesCount();
        currentIndex = Math.max(0, Math.min(index, maxIndex));
        
        const slideWidth = getSlideWidth();
        currentTranslate = currentIndex * -slideWidth;
        prevTranslate = currentTranslate;
        
        if (withTransition) {
            track.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
        } else {
            track.style.transition = 'none';
        }
        
        track.style.transform = `translateX(${currentTranslate}px)`;
        updateDots();
    }
    
    // Navigation Buttons
    nextBtn.addEventListener('click', () => {
        const maxIndex = slides.length - getVisibleSlidesCount();
        if (currentIndex < maxIndex) {
            moveToSlide(currentIndex + 1);
        } else {
            moveToSlide(0); // Loop back to start
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            moveToSlide(currentIndex - 1);
        } else {
            moveToSlide(slides.length - getVisibleSlidesCount()); // Loop to end
        }
    });
    
    // Touch & Mouse Drag Interactivity
    track.addEventListener('mousedown', dragStart);
    track.addEventListener('touchstart', dragStart, { passive: true });
    
    track.addEventListener('mousemove', dragMove);
    track.addEventListener('touchmove', dragMove, { passive: true });
    
    track.addEventListener('mouseup', dragEnd);
    track.addEventListener('mouseleave', dragEnd);
    track.addEventListener('touchend', dragEnd);

    function dragStart(e) {
        isDragging = true;
        startPos = getPositionX(e);
        track.style.transition = 'none';
        animationID = requestAnimationFrame(animation);
    }
    
    function dragMove(e) {
        if (!isDragging) return;
        const currentPosition = getPositionX(e);
        const diff = currentPosition - startPos;
        currentTranslate = prevTranslate + diff;
    }
    
    function dragEnd() {
        if (!isDragging) return;
        isDragging = false;
        cancelAnimationFrame(animationID);
        
        const movedBy = currentTranslate - prevTranslate;
        const slideWidth = getSlideWidth();
        
        // Threshold of 20% slide width to change slide
        if (movedBy < -slideWidth * 0.2) {
            moveToSlide(currentIndex + 1);
        } else if (movedBy > slideWidth * 0.2) {
            moveToSlide(currentIndex - 1);
        } else {
            moveToSlide(currentIndex);
        }
    }
    
    function getPositionX(e) {
        return e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
    }
    
    function animation() {
        track.style.transform = `translateX(${currentTranslate}px)`;
        if (isDragging) requestAnimationFrame(animation);
    }
    
    // Resize handler
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(layoutSlides, 100);
    });

    // Initialize Layout
    layoutSlides();


    /* ==========================================================================
       MULTI-STEP APPLICATION FORM MODAL
       ========================================================================== */
    const modal = document.getElementById('application-modal');
    const openTriggers = document.querySelectorAll('.open-modal-trigger');
    const closeBtn = document.querySelector('.close-modal-btn');
    const quizForm = document.getElementById('quiz-form');
    const steps = Array.from(document.querySelectorAll('.quiz-step'));
    const progressFill = document.querySelector('.progress-fill');
    
    let activeStepIndex = 0;
    
    // Open Modal
    openTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            resetQuiz();
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock background scroll
        });
    });

    // Close Modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Unlock background scroll
    }
    
    closeBtn.addEventListener('click', closeModal);
    
    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Handle Option Selection Click to Auto-Advance
    const optionLabels = document.querySelectorAll('.quiz-option');
    optionLabels.forEach(label => {
        label.addEventListener('click', (e) => {
            // Auto advance on radio option click after a small delay for active transition to play
            const step = label.closest('.quiz-step');
            const stepNum = parseInt(step.dataset.step);
            if (stepNum < 4) {
                setTimeout(() => {
                    goToStep(activeStepIndex + 1);
                }, 250);
            }
        });
    });

    // Step navigation buttons
    steps.forEach((step, idx) => {
        const nextButton = step.querySelector('.btn-next');
        const prevButton = step.querySelector('.btn-prev');
        
        if (nextButton) {
            nextButton.addEventListener('click', (e) => {
                e.preventDefault();
                if (validateStep(step)) {
                    goToStep(activeStepIndex + 1);
                }
            });
        }
        
        if (prevButton) {
            prevButton.addEventListener('click', (e) => {
                e.preventDefault();
                goToStep(activeStepIndex - 1);
            });
        }
    });

    function validateStep(step) {
        // Find inputs that are required
        const requiredInputs = Array.from(step.querySelectorAll('[required]'));
        if (requiredInputs.length === 0) return true;
        
        // If it's a radio step, verify one radio is checked
        if (requiredInputs[0].type === 'radio') {
            const groupName = requiredInputs[0].name;
            const checkedRadio = step.querySelector(`input[name="${groupName}"]:checked`);
            if (!checkedRadio) {
                // Shake options to draw attention
                const optionsContainer = step.querySelector('.quiz-options');
                optionsContainer.style.animation = 'shake 0.4s ease';
                setTimeout(() => {
                    optionsContainer.style.animation = '';
                }, 400);
                return false;
            }
            return true;
        }
        
        // For text inputs
        let isValid = true;
        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.borderColor = 'red';
                isValid = false;
            } else {
                input.style.borderColor = '';
            }
        });
        return isValid;
    }

    function goToStep(index) {
        // Hide active step
        steps[activeStepIndex].classList.remove('active-step');
        
        // Show new step
        activeStepIndex = index;
        steps[activeStepIndex].classList.add('active-step');
        
        // Update Progress Bar
        const stepNum = parseInt(steps[activeStepIndex].dataset.step || '5'); // 5 means success step
        const progressPercentage = stepNum * 25;
        progressFill.style.width = `${progressPercentage}%`;
    }

    function resetQuiz() {
        activeStepIndex = 0;
        quizForm.reset();
        steps.forEach(s => s.classList.remove('active-step'));
        steps[0].classList.add('active-step');
        progressFill.style.width = '25%';
        document.getElementById('success-step').classList.remove('active-step');
    }

    // Submit Application Form
    quizForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Validate step 4 inputs
        const step4 = steps[3];
        if (!validateStep(step4)) return;

        // Gather form data
        const formData = new FormData(quizForm);
        const data = {};
        formData.forEach((value, key) => { data[key] = value; });
        
        console.log('Mentoria 100K Application Submitted:', data);
        
        // Transition to Success Step
        steps[activeStepIndex].classList.remove('active-step');
        const successStep = document.getElementById('success-step');
        successStep.classList.add('active-step');
        progressFill.style.width = '100%';
    });

    // Close Success Screen Button
    const closeSuccessBtn = document.querySelector('.btn-close-success');
    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            closeModal();
        });
    }

});

// CSS Shake Animation Injector (for form error shakes)
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-6px); }
    40%, 80% { transform: translateX(6px); }
}
`;
document.head.appendChild(styleSheet);
