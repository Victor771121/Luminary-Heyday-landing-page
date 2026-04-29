/* =====================================================
   Luminary Scholar Academy — Main JavaScript
   Features:
   - Navbar scroll effect (transparent → solid)
   - Mobile hamburger menu toggle
   - Scroll-triggered fade-in animations
   - Enrollment form validation + success feedback
   - Smooth active nav link highlighting
===================================================== */

/* ---- Navbar: add shadow/bg on scroll ---- */
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

/* Add the scrolled style dynamically */
const scrollStyle = document.createElement('style');
scrollStyle.textContent = `.navbar.scrolled { box-shadow: 0 4px 20px rgba(0,0,0,0.12); }`;
document.head.appendChild(scrollStyle);


/* ---- Mobile hamburger toggle ---- */
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');
const navCta = document.querySelector('.nav-cta');

hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
});

// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
    });
});


/* ---- Scroll-triggered fade-in animations ---- */

// Elements to animate on scroll
const animateTargets = document.querySelectorAll(
    '.about-grid, .faculty-card, .academic-item, .gallery-item, .enroll-inner'
);

// Add base hidden state via JS (so CSS-only users still see content)
animateTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            // Stagger each element slightly
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, i * 80);
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

animateTargets.forEach(el => observer.observe(el));


/* ---- Enrollment form — Formspree submission ---- */
const enrollForm = document.getElementById('enrollForm');
const submitBtn = enrollForm.querySelector('button[type="submit"]');

enrollForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Grab required fields
    const firstName = enrollForm.querySelector('input[name="first_name"]');
    const lastName = enrollForm.querySelector('input[name="last_name"]');
    const email = enrollForm.querySelector('input[type="email"]');
    const grade = enrollForm.querySelector('select');

    let valid = true;

    // Validation helper — highlight invalid fields
    const setError = (el, hasError) => {
        el.style.borderColor = hasError ? '#e74c3c' : '';
        if (hasError) valid = false;
    };

    setError(firstName, !firstName.value.trim());
    setError(lastName, !lastName.value.trim());
    setError(email, !email.value.includes('@'));
    setError(grade, !grade.value);

    if (!valid) return;

    // Loading state
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    try {
        const response = await fetch(enrollForm.action, {
            method: 'POST',
            body: new FormData(enrollForm),
            headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
            // Success — replace form with confirmation
            enrollForm.innerHTML = `
              <div style="text-align:center; padding:32px 0; color:#fff;">
                <div style="font-size:3rem; color:#c9a84c; margin-bottom:16px;">&#10003;</div>
                <h3 style="font-family:'Cormorant Garamond',serif; font-size:1.6rem; margin-bottom:8px;">
                  Application Received
                </h3>
                <p style="color:rgba(255,255,255,0.65); font-size:0.95rem; line-height:1.7;">
                  Thank you for applying to Luminary Scholar Academy.<br/>
                  Our admissions team will be in touch within 2–3 business days.
                </p>
              </div>`;
        } else {
            // Formspree returned an error
            throw new Error('Submission failed');
        }
    } catch (err) {
        // Reset button and show error
        submitBtn.textContent = 'Submit Application';
        submitBtn.disabled = false;
        submitBtn.style.background = '#e74c3c';
        submitBtn.style.borderColor = '#e74c3c';
        submitBtn.textContent = 'Something went wrong — please try again';
        setTimeout(() => {
            submitBtn.style.background = '';
            submitBtn.style.borderColor = '';
            submitBtn.textContent = 'Submit Application';
        }, 3500);
    }
});


/* ---- Active nav link on scroll ---- */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(link => {
        link.style.color = link.getAttribute('href') === `#${current}` ? '#722F37' : '';
    });
});

/* ---- WhatsApp pre-filled message from form fields ---- */
const whatsappLink = document.getElementById('whatsappLink');
const waForm = document.getElementById('enrollForm');

function buildWhatsAppURL() {
    const firstName = waForm.querySelector('input[name="first_name"]').value.trim();
    const lastName = waForm.querySelector('input[name="last_name"]').value.trim();
    const email = waForm.querySelector('input[name="email"]').value.trim();
    const phone = waForm.querySelector('input[name="phone"]').value.trim();
    const grade = waForm.querySelector('select').value;

    // Build a readable message
    const name = [firstName, lastName].filter(Boolean).join(' ') || 'Not provided';

    const message =
        `Hello, I would like to enquire about admission to Luminary Scholar Academy.\n\n` +
        `*Name:* ${name}\n` +
        `*Email:* ${email || 'Not provided'}\n` +
        `*Phone:* ${phone || 'Not provided'}\n` +
        `*Grade Applying For:* ${grade || 'Not selected'}\n\n` +
        `Please get back to me with further details. Thank you.`;

    // Encode and attach to wa.me link
    return `https://wa.me/2348024611722?text=${encodeURIComponent(message)}`;
}

// Update the href every time the user clicks the WhatsApp button
whatsappLink.addEventListener('click', (e) => {
    whatsappLink.href = buildWhatsAppURL();
});

// Also update live as the user types so the link is always fresh
waForm.querySelectorAll('input, select').forEach(field => {
    field.addEventListener('input', () => {
        whatsappLink.href = buildWhatsAppURL();
    });
});
