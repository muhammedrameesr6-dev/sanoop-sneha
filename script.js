(function () {
  const TOTAL_STEPS = 7;
  const DEFAULT_PHONE = '919496041553';
  const WEDDING_TARGET = new Date('2027-01-14T10:00:00+05:30');

  const STEP_LABELS = {
    1: 'Step 1 of 7 • The Question',
    2: 'Step 2 of 7 • Date, Time & Venue',
    3: 'Step 3 of 7 • Bride & Groom',
    4: 'Step 4 of 7 • Confirmation',
    5: 'Step 5 of 7 • Official Invitation',
    6: 'Step 6 of 7 • Engagement Photos',
    7: 'Step 7 of 7 • Location QR Code'
  };

  const MAYBE_NUDGES = [
    'Alochikkan onnumilla! January 14th block cheytho — ready aayal <strong>Yes</strong> button click cheyyu!',
    'Nalla reception foodum, music-um, happy vibes-um miss aakanda! <strong>Yes</strong> parayu!',
    'Sanoop &amp; Sneha waiting aanu! Click <strong>Yes! Urappayittum varum</strong> to unlock the official card.'
  ];

  const INVITE_ITEMS = [
    { src: 'assets/invitation-cover.jpg', caption: 'Wedding Invitation Cover — Sanoop & Sneha (Page 1 of 2)' },
    { src: 'assets/invitation.jpg', caption: 'Official Wedding Invitation — Sanoop Sabu & Sneha Varghese (Page 2 of 2)' }
  ];

  const GALLERY_ITEMS = [
    { src: 'assets/photo1.jpg', caption: 'Garden Walk — Together in love' },
    { src: 'assets/photo2.jpg', caption: 'The Promise — Rings & blessings' },
    { src: 'assets/photo3.jpg', caption: 'Forever Begins — January 14, 2027' }
  ];

  let currentStep = 1;
  let maxReachedStep = 1;
  let maybeClickCount = 0;
  let activeLightboxList = null;
  let activeLightboxIndex = 0;
  let countdownInterval = null;

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const now = new Date();
    const diff = WEDDING_TARGET - now;

    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(mins);
    secsEl.textContent = pad(secs);
  }

  function updateStepperDots() {
    document.querySelectorAll('#step-dots .step-dot').forEach(function (dot) {
      const stepNum = Number(dot.getAttribute('data-step'));
      dot.classList.toggle('is-active', stepNum === currentStep);
      dot.classList.toggle('is-visited', stepNum < maxReachedStep || (stepNum === maxReachedStep && stepNum !== currentStep));
      dot.disabled = stepNum > maxReachedStep;
    });
  }

  function goToStep(step) {
    currentStep = step;
    if (step > maxReachedStep) maxReachedStep = step;

    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const el = document.getElementById('step-' + i);
      if (el) {
        const isTarget = i === step;
        el.classList.toggle('hidden', !isTarget);
        if (isTarget) {
          // Retrigger entrance animation smoothly
          el.classList.remove('step-card');
          void el.offsetWidth;
          el.classList.add('step-card');
        }
      }
    }

    const labelEl = document.getElementById('header-step-label');
    if (labelEl) labelEl.textContent = STEP_LABELS[step] || '';

    const barEl = document.getElementById('progress-bar');
    if (barEl) barEl.style.width = ((step / TOTAL_STEPS) * 100).toFixed(2) + '%';

    const prevBtn = document.getElementById('btn-prev-top');
    const restartBtn = document.getElementById('btn-restart-top');
    if (prevBtn) prevBtn.classList.toggle('hidden', step <= 1);
    if (restartBtn) restartBtn.classList.toggle('hidden', step <= 1);

    updateStepperDots();

    if (step === 7) {
      renderWhatsAppQR();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setupCalendarLinks() {
    const gcal = document.getElementById('gcal-link');
    if (gcal) {
      const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: "Sanoop & Sneha's Wedding",
        dates: '20270114T043000Z/20270114T083000Z',
        details: "Join us to celebrate the wedding of Sanoop Sabu & Sneha Varghese. Ceremony at St Mary's Church followed by reception at St Mary's Indoor Auditorium, Thuruthiply.",
        location: "St Mary's Church, Thuruthiply, Ernakulam, Kerala"
      });
      gcal.href = 'https://calendar.google.com/calendar/render?' + params.toString();
    }

    const icsBtn = document.getElementById('btn-download-ics');
    if (icsBtn) {
      icsBtn.addEventListener('click', function () {
        const icsContent = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Sanoop and Sneha//Wedding Website//EN',
          'BEGIN:VEVENT',
          'UID:sanoop-sneha-20270114@wedding',
          'DTSTAMP:20261213T000000Z',
          'DTSTART:20270114T043000Z',
          'DTEND:20270114T083000Z',
          "SUMMARY:Sanoop & Sneha's Wedding",
          "DESCRIPTION:Wedding ceremony at St Mary's Church, Thuruthiply followed by reception at St Mary's Indoor Auditorium.",
          "LOCATION:St Mary's Church, Thuruthiply, Ernakulam, Kerala",
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Sanoop-Sneha-Wedding.ics';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    }
  }

  function getSavedPhone() {
    try {
      const saved = localStorage.getItem('wedding_wa_phone');
      if (!saved || saved === '919876543210') return DEFAULT_PHONE;
      return saved;
    } catch (e) {
      return DEFAULT_PHONE;
    }
  }

  function savePhone(val) {
    try {
      localStorage.setItem('wedding_wa_phone', val);
    } catch (e) {
      // Ignore storage errors in private mode
    }
  }

  function renderWhatsAppQR() {
    const input = document.getElementById('wa-phone-input');
    const cleanPhone = (input ? input.value : '').replace(/[^\d]/g, '') || DEFAULT_PHONE;
    const message = encodeURIComponent(
      'Requesting for wedding location of our beloved couples (Sanoop and Sneha)'
    );
    const waUrl = 'https://wa.me/' + cleanPhone + '?text=' + message;

    const qrContainer = document.getElementById('qrcode');
    if (qrContainer) {
      qrContainer.innerHTML = '';
      if (typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
          text: waUrl,
          width: 196,
          height: 196,
          colorDark: '#173327',
          colorLight: '#FAF6EE',
          correctLevel: QRCode.CorrectLevel.M
        });
      }
    }

    const directLink = document.getElementById('wa-direct-link');
    if (directLink) {
      directLink.href = waUrl;
    }
  }

  function openLightbox(items, index) {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    const prevBtn = document.getElementById('btn-lb-prev');
    const nextBtn = document.getElementById('btn-lb-next');

    activeLightboxList = Array.isArray(items) && items.length > 0 ? items : null;
    activeLightboxIndex = typeof index === 'number' ? index : 0;

    if (!activeLightboxList) return;
    const entry = activeLightboxList[activeLightboxIndex];
    img.src = entry.src;
    cap.textContent = entry.caption || '';

    const showArrows = activeLightboxList.length > 1;
    prevBtn.classList.toggle('hidden', !showArrows);
    nextBtn.classList.toggle('hidden', !showArrows);

    modal.classList.remove('hidden');
  }

  function stepLightbox(delta) {
    if (!activeLightboxList || activeLightboxList.length <= 1) return;
    activeLightboxIndex = (activeLightboxIndex + delta + activeLightboxList.length) % activeLightboxList.length;
    const item = activeLightboxList[activeLightboxIndex];
    document.getElementById('lightbox-img').src = item.src;
    document.getElementById('lightbox-caption').textContent = item.caption || '';
  }

  function closeLightbox() {
    document.getElementById('lightbox-modal').classList.add('hidden');
    activeLightboxList = null;
  }

  function fireConfetti() {
    if (typeof confetti !== 'function') return;
    confetti({
      particleCount: 75,
      spread: 72,
      origin: { y: 0.6 },
      colors: ['#B68A35', '#173327', '#F3EAD8', '#DFBC72']
    });
    setTimeout(function () {
      confetti({
        particleCount: 40,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.65 },
        colors: ['#B68A35', '#DFBC72', '#23493A']
      });
      confetti({
        particleCount: 40,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.65 },
        colors: ['#B68A35', '#DFBC72', '#23493A']
      });
    }, 180);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
    setupCalendarLinks();

    const phoneInput = document.getElementById('wa-phone-input');
    if (phoneInput) {
      phoneInput.value = getSavedPhone();
    }

    // Header brand & stepper navigation
    document.getElementById('brand-home').addEventListener('click', function () {
      goToStep(1);
    });

    document.querySelectorAll('#step-dots .step-dot').forEach(function (dot) {
      dot.addEventListener('click', function () {
        const targetStep = Number(dot.getAttribute('data-step'));
        if (targetStep <= maxReachedStep) {
          goToStep(targetStep);
        }
      });
    });

    // Step 1 choices
    document.querySelectorAll('.step1-choice').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const choice = btn.getAttribute('data-choice');
        const varunnillaBox = document.getElementById('varunnilla-box');
        const sub = document.getElementById('step2-subtitle');

        if (choice === 'pokam') {
          varunnillaBox.classList.add('hidden');
          sub.textContent = 'Pwoli! Appo calendar-il ee date mark cheytho.';
          goToStep(2);
        } else if (choice === 'varunnilla') {
          varunnillaBox.classList.remove('hidden');
          varunnillaBox.classList.remove('nudge-pop');
          void varunnillaBox.offsetWidth;
          varunnillaBox.classList.add('nudge-pop');
        } else if (choice === 'details') {
          varunnillaBox.classList.add('hidden');
          sub.textContent = 'Smart choice! Ithaa adhyam date-um location-um...';
          goToStep(2);
        }
      });
    });

    document.getElementById('btn-convinced').addEventListener('click', function () {
      document.getElementById('step2-subtitle').textContent = 'Athaanu spirit! Ithaa details...';
      goToStep(2);
    });

    document.getElementById('btn-to-step-3').addEventListener('click', function () {
      goToStep(3);
    });

    document.getElementById('btn-to-step-4').addEventListener('click', function () {
      document.getElementById('maybe-nudge').classList.add('hidden');
      maybeClickCount = 0;
      goToStep(4);
    });

    document.getElementById('btn-confirm-yes').addEventListener('click', function () {
      fireConfetti();
      goToStep(5);
    });

    document.getElementById('btn-confirm-maybe').addEventListener('click', function () {
      const nudge = document.getElementById('maybe-nudge');
      nudge.innerHTML = MAYBE_NUDGES[maybeClickCount % MAYBE_NUDGES.length];
      maybeClickCount += 1;
      nudge.classList.remove('hidden');
      nudge.classList.remove('nudge-pop');
      void nudge.offsetWidth;
      nudge.classList.add('nudge-pop');
    });

    document.getElementById('btn-to-step-6').addEventListener('click', function () {
      goToStep(6);
    });

    document.getElementById('btn-to-step-7').addEventListener('click', function () {
      goToStep(7);
    });

    document.getElementById('btn-prev-top').addEventListener('click', function () {
      if (currentStep > 1) goToStep(currentStep - 1);
    });

    document.getElementById('btn-restart-top').addEventListener('click', function () {
      goToStep(1);
    });

    document.getElementById('btn-start-over').addEventListener('click', function () {
      goToStep(1);
    });

    // Lightbox triggers
    document.querySelectorAll('.invite-zoom-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-invite-index')) || 0;
        openLightbox(INVITE_ITEMS, idx);
      });
    });

    document.querySelectorAll('.gallery-item').forEach(function (item) {
      item.addEventListener('click', function () {
        const idx = Number(item.getAttribute('data-index')) || 0;
        openLightbox(GALLERY_ITEMS, idx);
      });
    });

    document.getElementById('btn-lb-prev').addEventListener('click', function (e) {
      e.stopPropagation();
      stepLightbox(-1);
    });

    document.getElementById('btn-lb-next').addEventListener('click', function (e) {
      e.stopPropagation();
      stepLightbox(1);
    });

    document.getElementById('btn-close-lightbox').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-modal').addEventListener('click', function (e) {
      if (e.target === this) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      const modal = document.getElementById('lightbox-modal');
      if (modal.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });

    // WhatsApp QR updater
    document.getElementById('btn-update-qr').addEventListener('click', function () {
      const raw = document.getElementById('wa-phone-input').value.replace(/[^\d]/g, '');
      const msgEl = document.getElementById('qr-status-msg');
      if (!raw || raw.length < 8) {
        msgEl.textContent = 'Please enter a valid WhatsApp number with country code (e.g. 919496041553).';
        msgEl.className = 'text-[11px] text-red-600 mt-2';
        return;
      }
      savePhone(raw);
      renderWhatsAppQR();
      msgEl.textContent = 'QR code updated for +' + raw + '!';
      msgEl.className = 'text-[11px] text-emerald-800 font-medium mt-2';
    });

    window.addEventListener('beforeunload', function () {
      if (countdownInterval) clearInterval(countdownInterval);
    });
  });
})();
