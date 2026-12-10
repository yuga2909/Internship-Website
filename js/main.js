/* ==========================================================================
   Mudhalvar Marundhagam, Karanthai, Thanjavur
   Client-side Interactivity (Pure Static JS - No Backend)
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '919876543210'; // Replace with official store WhatsApp number
  const ADMIN_PORTAL_URL = 'http://127.0.0.1:3001/admin';

  document.querySelectorAll('[data-admin-link]').forEach(function (el) {
    el.setAttribute('href', ADMIN_PORTAL_URL);
  });

  /* ------------------------------------------------------------------------
     1. Sticky Header & Back-to-Top Button
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const backToTopBtn = document.getElementById('backToTopBtn');

  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', y > 16);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', y > 360);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const navClose = document.getElementById('navClose');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileBackdrop = document.getElementById('mobileBackdrop');

  function openMobileMenu() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.add('open');
    mobileBackdrop.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.remove('open');
    mobileBackdrop.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle) navToggle.addEventListener('click', openMobileMenu);
  if (navClose) navClose.addEventListener('click', closeMobileMenu);
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobileMenu);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  /* ------------------------------------------------------------------------
     3. Live Pharmacy Open/Closed Indicator (IST Timezone)
     ------------------------------------------------------------------------ */
  const statusNodes = document.querySelectorAll('[data-store-status]');
  if (statusNodes.length > 0) {
    try {
      const now = new Date();
      // Compute IST (UTC+5:30)
      const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
      const istTotalMinutes = (utcMinutes + 330) % 1440;
      const dayShift = utcMinutes + 330 >= 1440 ? 1 : 0;
      const istDay = (now.getUTCDay() + dayShift) % 7; // 0 = Sunday

      let isOpen = false;
      if (istDay === 0) {
        // Sunday: 9:00 AM (540) to 2:00 PM (840)
        isOpen = istTotalMinutes >= 540 && istTotalMinutes < 840;
      } else {
        // Mon - Sat: 8:00 AM (480) to 9:30 PM (1290)
        isOpen = istTotalMinutes >= 480 && istTotalMinutes < 1290;
      }

      statusNodes.forEach(function (el) {
        const dot = el.querySelector('.status-dot');
        const label = el.querySelector('.status-label');
        if (dot) dot.classList.toggle('closed', !isOpen);
        if (label) {
          label.textContent = isOpen ? 'Open Now' : 'Closed Now';
        }
      });
    } catch (_) {
      // Fallback leaves default HTML text intact
    }
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length > 0) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px 20px 0px' }
      );
      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add('revealed');
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Toast Helper & Copy-to-Clipboard
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById('siteToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'siteToast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2800);
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('Copied to clipboard: ' + text);
        }).catch(function () {
          showToast('Copy not supported in this browser.');
        });
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Products Catalog Filtering & Search (products.html)
     ------------------------------------------------------------------------ */
  const productGrid = document.getElementById('productGrid');
  if (productGrid) {
    const filterButtons = document.querySelectorAll('[data-category-filter]');
    const searchInput = document.getElementById('productSearch');
    const productCards = Array.from(productGrid.querySelectorAll('[data-category]'));
    const emptyState = document.getElementById('productEmptyState');
    let activeCategory = 'all';

    function filterProducts() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visibleCount = 0;

      productCards.forEach(function (card) {
        const cat = card.getAttribute('data-category');
        const text = card.textContent.toLowerCase();
        const matchesCategory = activeCategory === 'all' || cat === activeCategory;
        const matchesSearch = !query || text.includes(query);

        if (matchesCategory && matchesSearch) {
          card.style.display = '';
          visibleCount += 1;
        } else {
          card.style.display = 'none';
        }
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-category-filter') || 'all';
        filterProducts();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', filterProducts);
    }

    // Wire "Enquire on WhatsApp" per product category
    productGrid.querySelectorAll('[data-whatsapp-product]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const item = link.getAttribute('data-whatsapp-product');
        const msg = 'Hello Mudhalvar Marundhagam (Karanthai, Thanjavur), I would like to enquire about availability for: ' + item + '.';
        window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. FAQ Accordion & Search (faq.html)
     ------------------------------------------------------------------------ */
  const faqList = document.getElementById('faqList');
  if (faqList) {
    const faqItems = Array.from(faqList.querySelectorAll('.faq-item'));
    const faqSearch = document.getElementById('faqSearch');
    const faqTopicBtns = document.querySelectorAll('[data-faq-topic]');
    const faqEmpty = document.getElementById('faqEmptyState');
    let activeTopic = 'all';

    faqItems.forEach(function (item) {
      const btn = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;

      btn.addEventListener('click', function () {
        const isOpen = item.classList.contains('open');

        // Close siblings for clean single-open accordion
        faqItems.forEach(function (other) {
          if (other !== item) {
            other.classList.remove('open');
            const otherBtn = other.querySelector('.faq-question');
            const otherAns = other.querySelector('.faq-answer');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            if (otherAns) otherAns.style.maxHeight = null;
          }
        });

        item.classList.toggle('open', !isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
        answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
      });
    });

    function filterFaqs() {
      const query = faqSearch ? faqSearch.value.trim().toLowerCase() : '';
      let visibleCount = 0;

      faqItems.forEach(function (item) {
        const topic = item.getAttribute('data-topic') || 'general';
        const text = item.textContent.toLowerCase();
        const matchesTopic = activeTopic === 'all' || topic === activeTopic;
        const matchesQuery = !query || text.includes(query);

        if (matchesTopic && matchesQuery) {
          item.style.display = '';
          visibleCount += 1;
        } else {
          item.style.display = 'none';
        }
      });

      if (faqEmpty) {
        faqEmpty.hidden = visibleCount > 0;
      }
    }

    faqTopicBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        faqTopicBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeTopic = btn.getAttribute('data-faq-topic') || 'all';
        filterFaqs();
      });
    });

    if (faqSearch) {
      faqSearch.addEventListener('input', filterFaqs);
    }
  }

  /* ------------------------------------------------------------------------
     8. Contact Page WhatsApp Enquiry Builder (contact.html)
     ------------------------------------------------------------------------ */
  const whatsappForm = document.getElementById('whatsappEnquiryForm');
  if (whatsappForm) {
    whatsappForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (document.getElementById('visitorName').value || '').trim();
      const phone = (document.getElementById('visitorPhone').value || '').trim();
      const topic = (document.getElementById('enquiryTopic').value || '').trim();
      const message = (document.getElementById('enquiryMessage').value || '').trim();

      if (!name || !message) {
        showToast('Please enter your name and enquiry details.');
        return;
      }

      const composed = [
        'Hello Mudhalvar Marundhagam (Karanthai, Thanjavur),',
        'Name: ' + name,
        phone ? 'Phone: ' + phone : null,
        'Enquiry Type: ' + topic,
        'Message: ' + message
      ].filter(Boolean).join('\n');

      const waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(composed);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your enquiry...');
    });
  }
})();
