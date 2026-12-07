/* ===== CURSOR ===== */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');

// shared move function
function moveCursor(x, y) {
    cursor.style.left = x + 'px';
    cursor.style.top  = y + 'px';
    cursorDot.style.left = x + 'px';
    cursorDot.style.top  = y + 'px';
}

// DESKTOP — mouse
document.addEventListener('mousemove', (e) => {
    cursor.style.opacity = '1';
    cursorDot.style.opacity = '1';
    moveCursor(e.clientX, e.clientY);
});

// MOBILE — touch
document.addEventListener('touchstart', (e) => {
    cursor.style.opacity = '1';
    cursorDot.style.opacity = '1';
    cursor.style.transition = 'none';
    cursorDot.style.transition = 'none';
    moveCursor(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

document.addEventListener('touchmove', (e) => {
    moveCursor(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

document.addEventListener('touchend', () => {
    // shrink + fade out after finger lifts
    cursor.style.transition = 'transform 0.3s ease, opacity 0.4s ease';
    cursorDot.style.transition = 'opacity 0.4s ease';
    cursor.style.transform = 'translate(-50%,-50%) scale(0.5)';
    setTimeout(() => {
        cursor.style.opacity = '0';
        cursorDot.style.opacity = '0';
        cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    }, 300);
});

// scale on hover / tap
document.querySelectorAll('a, button, .project-card, .about-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.style.transform = 'translate(-50%,-50%) scale(1.8)');
    el.addEventListener('mouseleave', () => cursor.style.transform = 'translate(-50%,-50%) scale(1)');
});

/* ===== NAV SCROLL ===== */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ===== TIME ===== */
function updateTime() {
    document.getElementById('time').textContent = new Date().toLocaleTimeString();
}
setInterval(updateTime, 1000);
updateTime();

/* ===== LOCATION ===== */
fetch('https://ipapi.co/json/')
    .then(r => r.json())
    .then(d => {
        const loc = document.getElementById('location');
        if (loc) loc.textContent = d.city + ', ' + d.country_name;
    })
    .catch(() => {
        const loc = document.getElementById('location');
        if (loc) loc.textContent = 'India';
    });

/* ===== PROJECT SLIDER ===== */
const currentSlides = [0, 0];
const slideCount = [5, 5];

function initDots() {
    [0, 1].forEach(idx => {
        const container = document.getElementById('dots-' + idx);
        if (!container) return;
        for (let i = 0; i < slideCount[idx]; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot' + (i === 0 ? ' active' : '');
            dot.addEventListener('click', () => goToSlide(i, idx));
            container.appendChild(dot);
        }
    });
}

function updateSlider(idx) {
    const wrapper = document.getElementById('slides-' + idx);
    if (wrapper) {
        wrapper.style.transform = `translateX(-${currentSlides[idx] * 20}%)`;
    }
    const dots = document.querySelectorAll(`#dots-${idx} .dot`);
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlides[idx]));
}

function changeSlide(dir, idx) {
    currentSlides[idx] = (currentSlides[idx] + dir + slideCount[idx]) % slideCount[idx];
    updateSlider(idx);
}

function goToSlide(n, idx) {
    currentSlides[idx] = n;
    updateSlider(idx);
}

function startAutoSlide() {
    setInterval(() => changeSlide(1, 0), 4000);
    setInterval(() => changeSlide(1, 1), 4700);
}

/* ===== SCROLL REVEAL ===== */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.about-card, .project-card, .contact-link, .skill-tag').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
});

/* ===== INIT ===== */
window.onload = () => {
    initDots();
    startAutoSlide();
};
(function () {
  const section = document.getElementById('reels');
  const track   = section.querySelector('.reels-track');

  /* 1. Build the hover controls inside every reel */
  const controlsHTML = `
    <button class="ctrl btn mute" type="button" aria-label="Unmute">
      <svg class="i-off" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7z"/></svg>
      <svg class="i-on" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>
    </button>
    <button class="ctrl btn play" type="button" aria-label="Play or pause">
      <svg class="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      <svg class="i-pause" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
    </button>
    <div class="ctrl bar" role="slider" aria-label="Video progress"><i></i></div>`;

  const originals = [...track.querySelectorAll('.reel')];
  originals.forEach(r => r.insertAdjacentHTML('beforeend', controlsHTML));

  /* 2. Duplicate the set so the slide loops forever */
  originals.forEach(r => {
    const clone = r.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });
  const cards = [...track.querySelectorAll('.reel')];

  /* 3. Helpers */
  let active = null;

  function syncState(card) {
    const v = card.querySelector('video');
    card.classList.toggle('is-playing', !v.paused);
    card.classList.toggle('is-unmuted', !v.muted);
  }

  function activate(card) {
    if (active === card) return;
    deactivate();
    active = card;
    card.classList.add('is-active');
    track.classList.add('paused');          // stop the sliding
    const v = card.querySelector('video');
    v.play().catch(() => {});
    syncState(card);
  }

  function deactivate() {
    if (!active) return;
    const card = active, v = card.querySelector('video');
    card.classList.remove('is-active');
    v.muted = true;                          // back to silent while sliding
    v.play().catch(() => {});
    v.currentTime = v.currentTime;           // keep position
    syncState(card);
    card.querySelector('.bar i').style.width = '0';
    active = null;
    track.classList.remove('paused');        // slide again
  }

  /* 4. Mouse: hover = activate / leave = deactivate */
  cards.forEach(card => {
    card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') activate(card); });
    card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') deactivate(); });

    /* Touch: touching a reel = activate (stays until you touch outside) */
    card.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') activate(card); });

    const v = card.querySelector('video');
    const barFill = card.querySelector('.bar i');

    card.querySelector('.mute').addEventListener('click', e => {
      e.stopPropagation(); v.muted = !v.muted; syncState(card);
    });
    card.querySelector('.play').addEventListener('click', e => {
      e.stopPropagation(); v.paused ? v.play() : v.pause(); syncState(card);
    });
    card.querySelector('.bar').addEventListener('click', e => {
      e.stopPropagation();
      const r = e.currentTarget.getBoundingClientRect();
      if (v.duration) v.currentTime = ((e.clientX - r.left) / r.width) * v.duration;
    });
    v.addEventListener('timeupdate', () => {
      if (v.duration) barFill.style.width = (v.currentTime / v.duration * 100) + '%';
    });
    v.addEventListener('play',  () => syncState(card));
    v.addEventListener('pause', () => syncState(card));
  });

  /* touch: tapping anywhere outside the active reel resumes the slider */
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' && active && !active.contains(e.target)) deactivate();
  });

  /* 5. Only play videos while the section is on screen (saves data/battery) */
  const slidingVideos = () => cards.map(c => c.querySelector('video'));
  new IntersectionObserver(([entry]) => {
    slidingVideos().forEach(v => {
      if (entry.isIntersecting) { if (!v.parentElement.classList.contains('is-active')) v.play().catch(() => {}); }
      else v.pause();
    });
  }, { threshold: 0.15 }).observe(section);
})();