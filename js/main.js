document.addEventListener('DOMContentLoaded', () => {
    
    // 0. Premium Splash Screen (Plays ONLY once per session)
    const splash = document.getElementById('splash-screen');
    if (splash) {
        if (!sessionStorage.getItem('splashSeen')) {
            // First time visitor: Play animation
            setTimeout(() => {
                splash.classList.add('slide-up');
                sessionStorage.setItem('splashSeen', 'true');
            }, 2200);
        } else {
            // Returning visitor: Hide splash instantly
            splash.style.display = 'none';
        }
    }

    // 1. Language Toggler Logic
    const langSelect = document.getElementById('langSelect');
    const translatableElements = document.querySelectorAll('[data-en]');

    // Check local storage for saved language, default to 'en'
    const currentLang = localStorage.getItem('siteLang') || 'en';
    langSelect.value = currentLang;

    const applyLanguage = (lang) => {
        translatableElements.forEach(el => {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = el.getAttribute(`data-${lang}`);
            } else {
                el.innerHTML = el.getAttribute(`data-${lang}`);
            }
        });
    };

    // Apply language on load
    applyLanguage(currentLang);

    // Change language on dropdown selection
    langSelect.addEventListener('change', (e) => {
        const selectedLang = e.target.value;
        localStorage.setItem('siteLang', selectedLang);
        applyLanguage(selectedLang);
    });

    // 2. Mobile Menu Toggle
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if(menuBtn) {
        menuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // 3. Scroll Animation & True Lazy Load Observer
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // 1. Fade in the element
                entry.target.classList.add('visible');
                
                // 2. True Lazy Load: Grab the image inside the item
                const img = entry.target.querySelector('img');
                
                // If the image exists and hasn't been given its source yet...
                if (img && !img.src) {
                    img.src = img.dataset.src; // This triggers the actual download!
                }
                
                // 3. Stop observing once it is loaded to save memory
                obs.unobserve(entry.target);
            }
        });
    }, { 
        threshold: 0.1, 
        rootMargin: "0px 0px 300px 0px" // Starts downloading slightly before it scrolls into view
    });

    document.querySelectorAll('.fade-element').forEach(el => observer.observe(el));

    // 4. Carousel Scroll Logic (Only run if on index.html)
    const track = document.getElementById('track');
    if(track) {
        const btnPrev = document.getElementById('btnPrev');
        const btnNext = document.getElementById('btnNext');
        const scrollAmount = 320; 

        const updateButtons = () => {
            btnPrev.disabled = track.scrollLeft <= 0;
            btnNext.disabled = track.scrollLeft >= (track.scrollWidth - track.clientWidth - 1);
        };

        btnPrev.addEventListener('click', () => {
            track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });

        btnNext.addEventListener('click', () => {
            track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });

        track.addEventListener('scroll', updateButtons);
        window.addEventListener('resize', updateButtons);
        updateButtons();
    }

    // 5. High-Performance Gallery & Navigable Lightbox
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
        
        const lightboxHTML = `
            <div id="lightbox" class="lightbox">
                <span class="lightbox-close">&times;</span>
                <i class="fas fa-chevron-left lightbox-nav lightbox-prev" id="lbPrev"></i>
                <img class="lightbox-content" id="lightboxImg">
                <i class="fas fa-chevron-right lightbox-nav lightbox-next" id="lbNext"></i>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', lightboxHTML);

        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightboxImg');
        const closeBtn = document.querySelector('.lightbox-close');
        const btnPrev = document.getElementById('lbPrev');
        const btnNext = document.getElementById('lbNext');

        let currentImageIndex = 1;
        const totalImages = 57;

        const openLightbox = (index) => {
            currentImageIndex = index;
            lightboxImg.src = `images/project-${index}.jpeg`;
            lightbox.classList.add('show');
            document.body.style.overflow = 'hidden'; 
        };

        const closeLightbox = () => {
            lightbox.classList.remove('show');
            document.body.style.overflow = 'auto'; 
            setTimeout(() => lightboxImg.src = '', 300); 
        };

        const showNext = (e) => {
            if(e) e.stopPropagation();
            currentImageIndex = currentImageIndex >= totalImages ? 1 : currentImageIndex + 1;
            lightboxImg.src = `images/project-${currentImageIndex}.jpeg`;
        };

        const showPrev = (e) => {
            if(e) e.stopPropagation();
            currentImageIndex = currentImageIndex <= 1 ? totalImages : currentImageIndex - 1;
            lightboxImg.src = `images/project-${currentImageIndex}.jpeg`;
        };

        closeBtn.addEventListener('click', closeLightbox);
        btnNext.addEventListener('click', showNext);
        btnPrev.addEventListener('click', showPrev);
        
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('show')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') showNext();
            if (e.key === 'ArrowLeft') showPrev();
        });

        const fragment = document.createDocumentFragment();

        for (let i = 1; i <= totalImages; i++) {
            const item = document.createElement('div');
            item.className = 'masonry-item fade-element';
            item.style.transitionDelay = `${(i % 3) * 0.05}s`; 
            
            const img = document.createElement('img');
            // CRITICAL CHANGE: We use dataset.src instead of src. 
            // The browser will NOT download this until the observer (above) says so.
            img.dataset.src = `images/project-${i}.jpeg`; 
            img.alt = `DS Construction Project Image ${i}`;
            img.decoding = 'async'; 
            
            img.onload = () => item.classList.add('loaded');
            
            img.addEventListener('click', () => openLightbox(i));
            
            item.appendChild(img);
            fragment.appendChild(item);
        }

        galleryGrid.appendChild(fragment);

        if (typeof observer !== 'undefined') {
            const newItems = galleryGrid.querySelectorAll('.masonry-item');
            newItems.forEach(item => observer.observe(item));
        }
    }
});
