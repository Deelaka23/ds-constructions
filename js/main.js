document.addEventListener('DOMContentLoaded', () => {
    
    // 0. Splash Screen Reveal
    const splash = document.getElementById('splash-screen');
    if (splash) {
        // Wait 1.2 seconds for the logo pulse, then slide up
        setTimeout(() => {
            splash.classList.add('slide-up');
        }, 1800);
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

    // 3. Scroll Animation Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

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

    // 5. Generate 57 Images & Lightbox for Gallery Page (Optimized for Performance)
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
        
        // A. Automatically inject the Lightbox HTML into the page
        const lightboxHTML = `
            <div id="lightbox" class="lightbox">
                <span class="lightbox-close">&times;</span>
                <img class="lightbox-content" id="lightboxImg">
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', lightboxHTML);

        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightboxImg');
        const closeBtn = document.querySelector('.lightbox-close');

        const closeLightbox = () => {
            lightbox.classList.remove('show');
            document.body.style.overflow = 'auto'; 
            setTimeout(() => lightboxImg.src = '', 300); 
        };

        closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('show')) closeLightbox();
        });

        // B. High-Performance DOM Injection using DocumentFragment
        const fragment = document.createDocumentFragment();

        for (let i = 1; i <= 57; i++) {
            const item = document.createElement('div');
            item.className = 'masonry-item fade-element';
            // Reduce transition delay slightly so they don't take too long to appear
            item.style.transitionDelay = `${(i % 3) * 0.05}s`; 
            
            const img = document.createElement('img');
            img.src = `images/project-${i}.jpeg`; // Change to .webp here if you convert them
            img.alt = `DS Constructions Project Image ${i}`;
            img.loading = 'lazy'; // Tells browser to only download images when scrolling near them
            img.decoding = 'async'; // Prevents image decoding from freezing the page scrolling
            
            img.addEventListener('click', () => {
                lightboxImg.src = img.src;
                lightbox.classList.add('show');
                document.body.style.overflow = 'hidden'; 
            });
            
            item.appendChild(img);
            fragment.appendChild(item);
        }

        // Drop all 57 items into the page instantly in one single render
        galleryGrid.appendChild(fragment);

        // Observe the newly added items for the scroll animation
        if (typeof observer !== 'undefined') {
            const newItems = galleryGrid.querySelectorAll('.masonry-item');
            newItems.forEach(item => observer.observe(item));
        }
    }
});