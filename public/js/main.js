document.addEventListener('DOMContentLoaded', () => {
    // =========================================
    // Video Background Rotation
    // =========================================
    const videos = ['fog-mountain.mp4', 'plain field mountain.mp4'];
    let currentVideoIndex = 0;
    const videoElement = document.getElementById('bg-video');
    
    if (videoElement) {
        videoElement.addEventListener('ended', () => {
            currentVideoIndex = (currentVideoIndex + 1) % videos.length;
            
            // Create a fade effect
            videoElement.style.opacity = '0';
            
            setTimeout(() => {
                videoElement.src = '/' + videos[currentVideoIndex];
                videoElement.load();
                videoElement.play();
                videoElement.style.opacity = '1';
            }, 500);
        });
        
        // Ensure initial opacity
        videoElement.style.transition = 'opacity 0.5s ease';
        setTimeout(() => videoElement.style.opacity = '1', 100);
    }

    // =========================================
    // Navbar Scroll Effect
    // =========================================
    const nav = document.querySelector('nav');
    if (nav) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        });
    }

    // =========================================
    // Report Page Interactions
    // =========================================
    
    // Auto-open first section
    const firstSection = document.querySelector('.section-content');
    if (firstSection) {
        firstSection.classList.add('active');
        const header = firstSection.previousElementSibling;
        const icon = header.querySelector('.fa-chevron-down');
        if (icon) icon.style.transform = 'rotate(180deg)';
    }

    // Toggle Section Functionality
    window.toggleSection = function(sectionId) {
        const content = document.getElementById(sectionId + '-content');
        if (!content) return;
        
        const header = content.previousElementSibling;
        const icon = header.querySelector('.fa-chevron-down');
        
        if (content.classList.contains('active')) {
            content.classList.remove('active');
            if (icon) icon.style.transform = 'rotate(0deg)';
        } else {
            // Optional: Close others? Uncomment below to act like accordion
            // document.querySelectorAll('.section-content').forEach(el => {
            //     el.classList.remove('active');
            //     if(el.previousElementSibling.querySelector('.fa-chevron-down')) {
            //         el.previousElementSibling.querySelector('.fa-chevron-down').style.transform = 'rotate(0deg)';
            //     }
            // });

            content.classList.add('active');
            if (icon) icon.style.transform = 'rotate(180deg)';
        }
    };

    // Export Section Functionality
    window.exportSection = function(sectionName, sectionContent, userName, format) {
        createAndSubmitForm(
            format === 'pdf' ? '/export-section-pdf' : '/export-section-markdown',
            {
                sectionName: sectionName,
                sectionContent: decodeURIComponent(sectionContent),
                userName: decodeURIComponent(userName)
            }
        );
    };

    // Export All Sections Functionality
    window.exportAllSections = function(format) {
        // Collect all data from hidden inputs or data attributes embedded in the page
        // For this implementation, we rely on the specific call structure from the EJS file
        // which passes these values. However, if we call "exportAllSections" without args
        // inside the click handler context, we need access to the data.
        // The EJS template constructs the function call with the data locally available.
        // So we just need a helper to submit the form.
        
        // This function is actually called directly with data from the EJS onclick handler
        // But for cleaner separation, we'll keep the logic in the EJS for the complex data binding
        // or helper function here.
        
        // NOTE: The actual data collection logic is best kept in the EJS templating 
        // to inject the server-side variables, OR we read from DOM.
        // We will keep the `exportAllSections` logic that grabs from EJS scope in the EJS file 
        // essentially, or better, we create a generic submitter.
    };

    // Helper to create and post forms
    function createAndSubmitForm(action, data) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = action;
        
        for (const [key, value] of Object.entries(data)) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value;
            form.appendChild(input);
        }
        
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
    }

    // =========================================
    // Landing Page Form Validation
    // =========================================
    const predictionForm = document.getElementById('prediction-form');
    if (predictionForm) {
        predictionForm.addEventListener('submit', function(e) {
            const day = parseInt(document.getElementById('day').value);
            const month = parseInt(document.getElementById('month').value);
            const year = parseInt(document.getElementById('year').value);
            
            let isValid = true;
            let errorMessage = '';

            // Basic range checks
            if (isNaN(day) || day < 1 || day > 31) isValid = false;
            if (isNaN(month) || month < 1 || month > 12) isValid = false;
            if (isNaN(year) || year < 1900 || year > 2025) isValid = false;

            // Date validity check
            if (isValid) {
                const date = new Date(year, month - 1, day);
                if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
                    isValid = false;
                    errorMessage = 'Invalid calendar date.';
                }
            } else {
                errorMessage = 'Please enter valid date values.';
            }

            if (!isValid) {
                e.preventDefault();
                alert(errorMessage || 'Please enter a valid date of birth.');
            }
        });
    }

    // Smooth Scrolling for Anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Landing Page specific: Scroll to Form button
    window.scrollToForm = function() {
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
        }
    };
});
