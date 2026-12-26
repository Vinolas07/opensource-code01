/**
 * Vaston Secure Ltd - Site Interactions
 * Handles header scroll behavior, mobile navigation,
 * smooth scrolling, contact form feedback, and back-to-top.
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  const backToTop = document.getElementById('back-to-top');
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const yearEl = document.getElementById('current-year');

  // Set current year in footer
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Header scroll state
  function handleHeaderScroll() {
    if (!header) return;
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
  }

  // Back-to-top visibility
  function handleBackToTop() {
    if (!backToTop) return;
    const show = window.scrollY > 600;
    backToTop.classList.toggle('visible', show);
  }

  function onScroll() {
    handleHeaderScroll();
    handleBackToTop();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Run once on load
  onScroll();

  // Mobile navigation toggle
  function openNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.add('open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }

  function closeNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      const isOpen = mainNav && mainNav.classList.contains('open');
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });
  }

  // Close mobile nav when a nav link is clicked
  if (mainNav) {
    mainNav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });
  }

  // Close mobile nav on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeNav();
    }
  });

  // Close mobile nav when clicking outside
  document.addEventListener('click', function (e) {
    if (!mainNav || !navToggle) return;
    const isOpen = mainNav.classList.contains('open');
    if (!isOpen) return;
    const withinNav = mainNav.contains(e.target);
    const withinToggle = navToggle.contains(e.target);
    if (!withinNav && !withinToggle) {
      closeNav();
    }
  });

  // Smooth scroll for in-page anchors (with header offset)
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 80;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth'
      });

      // Update hash without jump
      history.pushState(null, '', targetId);
    });
  });

  // Back to top button
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Contact form handling (mailto fallback)
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = (document.getElementById('fullName').value || '').trim();
      const company = (document.getElementById('company').value || '').trim();
      const email = (document.getElementById('email').value || '').trim();
      const phone = (document.getElementById('phone').value || '').trim();
      const service = (document.getElementById('service').value || '').trim();
      const message = (document.getElementById('message').value || '').trim();

      // Basic validation
      if (!name || !email || !message) {
        showFeedback('Please fill in your name, email address, and message.', 'error');
        return;
      }

      if (!isValidEmail(email)) {
        showFeedback('Please enter a valid email address.', 'error');
        return;
      }

      // Build mailto link as a no-backend fallback
      const recipient = 'vastonsecure@gmail.com';
      const subject = encodeURIComponent('Website Inquiry - ' + (serviceLabel(service) || 'General Inquiry'));
      const bodyLines = [
        'Full Name: ' + name,
        'Company/Organization: ' + (company || 'N/A'),
        'Email: ' + email,
        'Phone: ' + (phone || 'N/A'),
        'Service of Interest: ' + (serviceLabel(service) || 'N/A'),
        '',
        'Message:',
        message
      ];
      const body = encodeURIComponent(bodyLines.join('\n'));
      const mailto = 'mailto:' + recipient + '?subject=' + subject + '&body=' + body;

      showFeedback('Opening your email app to send your message...', 'success');

      // Small delay so the user sees the feedback
      setTimeout(function () {
        window.location.href = mailto;
      }, 400);

      // Optionally reset after triggering mailto
      contactForm.reset();
    });
  }

  function showFeedback(msg, type) {
    if (!formFeedback) return;
    formFeedback.textContent = msg;
    formFeedback.className = 'form-feedback ' + (type || '');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function serviceLabel(value) {
    const map = {
      'cctv': 'CCTV & Surveillance Systems',
      'access-control': 'Access Control Systems',
      'control-room': 'Control Room Setup & Remote Monitoring',
      'risk-assessment': 'Security Risk Assessment',
      'solar': 'Solar Energy System (Sales & Installation)',
      'personnel': 'Trained Security Personnel / Event Security',
      'training': 'Training & Aftersales Support',
      'other': 'Other / General Inquiry'
    };
    return map[value] || '';
  }
})();
