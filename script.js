document.addEventListener('DOMContentLoaded', () => {
  // Dynamic year in footer
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileNav.hasAttribute('hidden');
      if (isHidden) {
        mobileNav.removeAttribute('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileNav.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Tabs logic
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function activateTab(tabName) {
    tabBtns.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabName}`;
      panel.classList.toggle('active', isMatch);
      if (isMatch) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  // Footer quick links that open specific service tabs
  document.querySelectorAll('[data-open-tab]').forEach((link) => {
    link.addEventListener('click', () => {
      activateTab(link.dataset.openTab);
    });
  });

  // FAQ Accordion
  const accordionTriggers = document.querySelectorAll('.accordion-trigger');
  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const content = trigger.nextElementSibling;
      const icon = trigger.querySelector('.accordion-icon');

      // Close others for a clean experience
      accordionTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          other.nextElementSibling.setAttribute('hidden', '');
          other.querySelector('.accordion-icon').textContent = '+';
        }
      });

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (expanded) {
        content.setAttribute('hidden', '');
        icon.textContent = '+';
      } else {
        content.removeAttribute('hidden');
        icon.textContent = '−';
      }
    });
  });

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.removeAttribute('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.setAttribute('hidden', '');
    }, 4500);
  }

  // Quick Callback / Eligibility Check Form
  const callbackForm = document.getElementById('callbackForm');
  const callbackSuccess = document.getElementById('callbackSuccess');
  const callbackWhatsappLink = document.getElementById('callbackWhatsappLink');

  if (callbackForm && callbackSuccess && callbackWhatsappLink) {
    const submitBtn = callbackForm.querySelector('button[type="submit"]');

    callbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('cbName').value.trim();
      const phone = document.getElementById('cbPhone').value.trim();
      const service = document.getElementById('cbService').value;
      const time = document.getElementById('cbTime').value.trim() || 'Anytime convenient';

      if (!name || !phone || !service) {
        showToast('Please enter your name, phone number, and service type.');
        return;
      }

      const msg = `Hi, I'm ${name}. Phone: ${phone}. I need assistance with: ${service}. Preferred time: ${time}.`;
      callbackWhatsappLink.href = `https://wa.me/918754353485?text=${encodeURIComponent(msg)}`;

      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const response = await fetch('https://formsubmit.co/ajax/jancyrani557@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            _subject: `New Callback Request: ${service} (${name})`,
            _captcha: 'false',
            Name: name,
            Phone: phone,
            Service: service,
            'Preferred Time': time
          })
        });

        if (response.ok) {
          callbackSuccess.removeAttribute('hidden');
          showToast('Callback request sent! You can also continue on WhatsApp.');
          callbackForm.reset();
        } else {
          callbackSuccess.removeAttribute('hidden');
          showToast('Could not send email right now. Please continue on WhatsApp.');
        }
      } catch (err) {
        callbackSuccess.removeAttribute('hidden');
        showToast('Network error sending email. Please continue on WhatsApp.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }
});
