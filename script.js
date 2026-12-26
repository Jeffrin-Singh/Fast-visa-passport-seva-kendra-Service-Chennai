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
    callbackForm.addEventListener('submit', (e) => {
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

      // Show confirmation immediately so the user never waits
      callbackSuccess.removeAttribute('hidden');
      showToast('Request received! You can also continue on WhatsApp.');
      callbackForm.reset();

      // Send email in the background (keepalive ensures it finishes even if user leaves)
      fetch('https://formsubmit.co/ajax/jancyrani557@gmail.com', {
        method: 'POST',
        keepalive: true,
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
      }).catch(() => {
        // Silent fallback — WhatsApp button is already shown
      });
    });
  }

  // Floating AI Chatbot Widget (powered by /api/chat on Vercel)
  const chatToggle = document.getElementById('chatToggle');
  const chatDrawer = document.getElementById('chatDrawer');
  const chatClose = document.getElementById('chatClose');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatChips = document.getElementById('chatChips');
  const chatHistory = [];

  function setChatOpen(open) {
    if (!chatDrawer || !chatToggle) return;
    if (open) {
      chatDrawer.removeAttribute('hidden');
      chatToggle.setAttribute('aria-expanded', 'true');
      if (chatInput) chatInput.focus();
    } else {
      chatDrawer.setAttribute('hidden', '');
      chatToggle.setAttribute('aria-expanded', 'false');
    }
  }

  function appendChatMessage(role, text, extraClass = '') {
    if (!chatMessages) return null;
    const div = document.createElement('div');
    div.className = `chat-msg ${role}${extraClass ? ` ${extraClass}` : ''}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  async function sendChatMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    if (chatChips) chatChips.style.display = 'none';

    appendChatMessage('user', clean);
    chatHistory.push({ role: 'user', text: clean });
    if (chatInput) chatInput.value = '';

    const typingEl = appendChatMessage('bot', 'Thinking...', 'typing');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory })
      });
      const data = await res.json();
      if (typingEl) typingEl.remove();

      if (res.ok && data.reply) {
        appendChatMessage('bot', data.reply);
        chatHistory.push({ role: 'model', text: data.reply });
      } else {
        appendChatMessage(
          'bot',
          'For instant help, please WhatsApp or call us at +91 87543 53485 (Open 24/7).'
        );
      }
    } catch (err) {
      if (typingEl) typingEl.remove();
      appendChatMessage(
        'bot',
        'Could not connect right now. Please WhatsApp or call us at +91 87543 53485 (Open 24/7).'
      );
    }
  }

  if (chatToggle && chatDrawer) {
    chatToggle.addEventListener('click', () => {
      setChatOpen(chatDrawer.hasAttribute('hidden'));
    });
  }
  if (chatClose) {
    chatClose.addEventListener('click', () => setChatOpen(false));
  }
  if (chatChips) {
    chatChips.querySelectorAll('.chat-chip').forEach((chip) => {
      chip.addEventListener('click', () => sendChatMessage(chip.dataset.q || chip.textContent));
    });
  }
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage(chatInput.value);
    });
  }
});
