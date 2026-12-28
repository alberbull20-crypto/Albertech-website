// ---------- MOBILE MENU ----------
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
  navLinks.classList.remove("open");
  menuToggle.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

// Close the menu when any link is tapped
navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

// Close the menu if the window is resized to desktop width
window.addEventListener("resize", function () {
  if (window.innerWidth > 800) {
    closeMenu();
  }
});

// ---------- LIVE CODE (hero decoration, Home page only) ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1) Falling code characters on a canvas
const hero = document.querySelector(".hero");
const canvas = document.getElementById("code-rain");

if (canvas && hero && !reduceMotion) {
  const ctx = canvas.getContext("2d");
  const chars = "01{}[]()<>/=+;:#$&*".split("");
  const fontSize = 16;
  let drops = [];
  let heroVisible = true;
  let lastDraw = 0;

  function resizeRain() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const columns = Math.floor(canvas.width / fontSize);
    drops = [];
    for (let i = 0; i < columns; i++) {
      drops.push(Math.random() * -50); // start at random heights above the screen
    }
  }

  function drawRain() {
    // Fade old characters out (keeps the canvas transparent)
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "source-over";

    ctx.font = fontSize + "px Consolas, 'Courier New', monospace";
    ctx.fillStyle = "rgba(201, 169, 97, 0.9)"; // gold

    for (let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      // Restart a column at the top after it passes the bottom
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  function animateRain(time) {
    // Draw about 18 frames per second, and only while the hero is visible
    if (heroVisible && time - lastDraw > 55) {
      drawRain();
      lastDraw = time;
    }
    requestAnimationFrame(animateRain);
  }

  // Pause the animation when the hero is scrolled out of view
  new IntersectionObserver(function (entries) {
    heroVisible = entries[0].isIntersecting;
  }).observe(hero);

  window.addEventListener("resize", resizeRain);
  resizeRain();
  requestAnimationFrame(animateRain);
}

// 2) Live-typing code panels (shown on wide screens)
const codeSnippets = {
  "code-left": [
    "class AlberTech:",
    "    def __init__(self):",
    "        self.vision = \"Tomorrow\"",
    "        self.mission = \"Solve. Build. Lead.\"",
    "",
    "    def innovate(self):",
    "        return \"Building the future\""
  ],
  "code-right": [
    "const AlberTech = {",
    "  vision: \"Engineered for Tomorrow\",",
    "  values: [\"Integrity\",",
    "           \"Innovation\",",
    "           \"Excellence\"],",
    "  build: function() {",
    "    return \"We build solutions\";",
    "  }",
    "};"
  ]
};

function typeCode(element, lines) {
  let lineIndex = 0;
  let charIndex = 0;
  let text = "";

  function tick() {
    // Finished all lines: wait, then clear and start again
    if (lineIndex >= lines.length) {
      setTimeout(function () {
        text = "";
        lineIndex = 0;
        charIndex = 0;
        element.textContent = "";
        tick();
      }, 5000);
      return;
    }

    const line = lines[lineIndex];

    if (charIndex < line.length) {
      // Type the next character
      text += line.charAt(charIndex);
      charIndex++;
      element.textContent = text;
      setTimeout(tick, 40 + Math.random() * 40);
    } else {
      // Move to the next line
      text += "\n";
      lineIndex++;
      charIndex = 0;
      element.textContent = text;
      setTimeout(tick, 300);
    }
  }

  tick();
}

Object.keys(codeSnippets).forEach(function (id, index) {
  const element = document.getElementById(id);
  if (!element) return; // not on this page

  if (reduceMotion) {
    // No animation: just show the full code
    element.textContent = codeSnippets[id].join("\n");
  } else {
    // Start the second panel a little later so they don't type in sync
    setTimeout(function () {
      typeCode(element, codeSnippets[id]);
    }, index * 1500);
  }
});

// ---------- WORK SHOWCASE CAROUSEL (Work page only) ----------
const stage = document.getElementById("showcase");

if (stage) {
  const slides = Array.from(stage.querySelectorAll(".slide"));
  const prevBtn = stage.querySelector(".carousel-btn.prev");
  const nextBtn = stage.querySelector(".carousel-btn.next");
  const phone = document.getElementById("phone");
  const phoneTitle = document.getElementById("phone-title");
  const phoneChips = document.getElementById("phone-chips");
  const phoneMedia = document.getElementById("phone-media");
  const phoneDots = document.getElementById("phone-dots");

  let active = 0;
  let autoplay = null;
  let stageVisible = true;
  let firstRender = true;

  // Create one dot for every slide
  slides.forEach(function (slide, i) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "phone-dot";
    dot.setAttribute("aria-label", "Show project " + (i + 1));
    dot.addEventListener("click", function () {
      goTo(i);
      startAutoplay();
    });
    phoneDots.appendChild(dot);
  });

  const dots = Array.from(phoneDots.children);

  // Put the selected slide's title, tags and picture inside the phone
  function fillPhone() {
    const slide = slides[active];

    phoneTitle.textContent = slide.dataset.title;

    phoneChips.innerHTML = "";
    slide.dataset.tags.split(",").forEach(function (tag) {
      const chip = document.createElement("span");
      chip.className = "phone-chip";
      chip.textContent = tag.trim();
      phoneChips.appendChild(chip);
    });

    phoneMedia.innerHTML = "";
    phoneMedia.appendChild(slide.querySelector(".media").cloneNode(true));

    dots.forEach(function (dot, i) {
      dot.classList.toggle("active", i === active);
    });
  }

  // Place every card around the phone
  function render() {
    const total = slides.length;

    slides.forEach(function (slide, i) {
      // Shortest distance from the selected slide (so the ring loops)
      let offset = i - active;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      const abs = Math.abs(offset);

      slide.style.setProperty("--o", offset);
      slide.style.setProperty("--abs", abs);
      slide.style.setProperty("--blur", (abs >= 2 ? (abs - 1) * 2.5 : 0) + "px");
      slide.style.setProperty("--z", 10 - abs);
      slide.style.setProperty("--op", abs === 0 ? 0 : abs === 1 ? 1 : 0.7);
      slide.classList.toggle("is-active", abs === 0);
    });

    // Fade the phone content out, swap it, fade back in
    if (firstRender || reduceMotion) {
      fillPhone();
      firstRender = false;
    } else {
      phone.classList.add("swap");
      setTimeout(function () {
        fillPhone();
        phone.classList.remove("swap");
      }, 170);
    }
  }

  function goTo(index) {
    active = (index + slides.length) % slides.length;
    render();
  }

  // Auto-advance every 5 seconds (not for visitors who prefer no motion)
  function stopAutoplay() {
    clearInterval(autoplay);
  }

  function startAutoplay() {
    stopAutoplay();
    if (reduceMotion) return;
    autoplay = setInterval(function () {
      if (stageVisible && !document.hidden) {
        goTo(active + 1);
      }
    }, 5000);
  }

  // Arrow buttons
  prevBtn.addEventListener("click", function () {
    goTo(active - 1);
    startAutoplay();
  });

  nextBtn.addEventListener("click", function () {
    goTo(active + 1);
    startAutoplay();
  });

  // Keyboard arrows
  stage.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      goTo(active - 1);
      startAutoplay();
    } else if (event.key === "ArrowRight") {
      goTo(active + 1);
      startAutoplay();
    }
  });

  // Swipe on touch screens (and drag with a mouse)
  let startX = null;
  let moved = false;

  stage.addEventListener("pointerdown", function (event) {
    startX = event.clientX;
    moved = false;
  });

  stage.addEventListener("pointermove", function (event) {
    if (startX !== null && Math.abs(event.clientX - startX) > 10) {
      moved = true;
    }
  });

  stage.addEventListener("pointerup", function (event) {
    if (startX === null) return;
    const distance = event.clientX - startX;
    startX = null;

    if (Math.abs(distance) > 45) {
      goTo(distance < 0 ? active + 1 : active - 1);
      startAutoplay();
    }
  });

  stage.addEventListener("pointercancel", function () {
    startX = null;
  });

  // Click a side card to bring it to the centre
  slides.forEach(function (slide, i) {
    slide.addEventListener("click", function () {
      if (!moved) {
        goTo(i);
        startAutoplay();
      }
    });
  });

  // Pause while the visitor is hovering or using the carousel
  stage.addEventListener("mouseenter", stopAutoplay);
  stage.addEventListener("mouseleave", startAutoplay);
  stage.addEventListener("focusin", stopAutoplay);
  stage.addEventListener("focusout", startAutoplay);

  // Only auto-advance while the carousel is on screen
  new IntersectionObserver(function (entries) {
    stageVisible = entries[0].isIntersecting;
  }).observe(stage);

  render();
  startAutoplay();
}

// ---------- SCROLL REVEAL (fade elements in as they appear) ----------
if (!reduceMotion && "IntersectionObserver" in window) {

  // Everything in this list fades up when it scrolls into view
  const revealSelectors = [
    ".page-header .container > *",
    ".section > .container > .section-tag",
    ".section > .container > .section-title",
    ".section > .container > .section-subtitle",
    ".section > .container > .section-actions",
    ".cta .container > *",
    ".problem-card",
    ".remote-intro",
    ".service-row",
    ".service-feature",
    ".process-step",
    ".work-card",
    ".faq-side",
    ".faq-item",
    ".about-why",
    ".about-card",
    ".info-card",
    ".contact-form",
    ".legal-content",
    ".stage",
    ".footer-grid > *"
  ];

  const revealTargets = new Set();
  revealSelectors.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (element) {
      revealTargets.add(element);
    });
  });

  // Show one element. "instant" is for elements already scrolled past.
  function showElement(element, delay, instant) {
    if (instant) {
      element.style.transition = "none";
    } else {
      element.style.transitionDelay = delay + "ms";
    }

    element.classList.add("in");

    // Afterwards, remove our classes so normal hover effects work again
    setTimeout(function () {
      element.classList.remove("reveal", "in");
      element.style.transition = "";
      element.style.transitionDelay = "";
    }, instant ? 60 : 1000 + delay);
  }

  const revealObserver = new IntersectionObserver(function (entries) {
    let order = 0; // items appearing together arrive one after another

    entries.forEach(function (entry) {
      const element = entry.target;

      if (entry.isIntersecting) {
        showElement(element, order * 90, false);
        order++;
        revealObserver.unobserve(element);
      } else if (entry.boundingClientRect.top < 0) {
        // Already above the screen (for example after jumping to #security)
        showElement(element, 0, true);
        revealObserver.unobserve(element);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  revealTargets.forEach(function (element) {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
}

// ---------- CONTACT FORM -> WHATSAPP (Contact page only) ----------
// Albertech WhatsApp number (Kenya code 254, without the leading 0)
const WHATSAPP_NUMBER = "254795885916";

const form = document.getElementById("contact-form");

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const service = document.getElementById("service").value;
    const message = document.getElementById("message").value.trim();

    const text =
      "Hello Albertech,\n\n" +
      "Name: " + name + "\n" +
      "Phone: " + phone + "\n" +
      "Service: " + service + "\n\n" +
      message;

    const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);

    window.open(url, "_blank");
    form.reset();
  });
}

// Pre-select the service when someone arrives from a "Talk About..." button
const serviceSelect = document.getElementById("service");

if (serviceSelect) {
  const requestedService = new URLSearchParams(window.location.search).get("service");

  const serviceNames = {
    software: "Software Development",
    infrastructure: "IT Infrastructure Solutions",
    networking: "Networking Solutions",
    security: "Cybersecurity & Support"
  };

  if (requestedService && serviceNames[requestedService]) {
    serviceSelect.value = serviceNames[requestedService];
  }
}

// ---------- FOOTER EXTRAS (live Thika time + back to top, every page) ----------
const footerBottom = document.querySelector(".footer-bottom");

if (footerBottom) {
  const meta = document.createElement("div");
  meta.className = "footer-meta";
  meta.innerHTML =
    '<span class="footer-time">Thika, Kenya &middot; <strong id="local-time">--:--:--</strong> (UTC+3)</span>' +
    '<a href="#" class="back-to-top">Back to top &uarr;</a>';
  footerBottom.appendChild(meta);

  // Clock that always shows East Africa Time, wherever the visitor is
  const timeElement = document.getElementById("local-time");
  const timeFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });

  function updateTime() {
    timeElement.textContent = timeFormat.format(new Date());
  }

  updateTime();
  setInterval(updateTime, 1000);

  // Smooth scroll to the top
  meta.querySelector(".back-to-top").addEventListener("click", function (event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

// ---------- BACKGROUND MUSIC (Sound button on every page) ----------
(function () {
  const MUSIC_FILE = "audio/background.mp3"; // your track goes here
  const MUSIC_VOLUME = 0.35;                 // 0 = silent, 1 = full volume
  const STATE_KEY = "albertech-music";       // remembers on/off while browsing
  const TIME_KEY = "albertech-music-time";   // remembers where the song was

  const music = new Audio(MUSIC_FILE);
  music.loop = true;
  music.preload = "none"; // nothing is downloaded until someone taps Sound
  music.volume = 0;

  // Build the button
  const button = document.createElement("button");
  button.type = "button";
  button.className = "sound-toggle";
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", "Turn background music on");
  button.innerHTML =
    '<span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    '<span class="sound-label">Sound off</span>';
  document.body.appendChild(button);

  const label = button.querySelector(".sound-label");
  let fadeTimer = null;
  let pausedByTab = false;

  // Update the look of the button
  function showState(isOn) {
    button.classList.toggle("playing", isOn);
    button.setAttribute("aria-pressed", isOn ? "true" : "false");
    button.setAttribute(
      "aria-label",
      isOn ? "Turn background music off" : "Turn background music on"
    );
    label.textContent = isOn ? "Sound on" : "Sound off";
  }

  // Smoothly change the volume
  function fadeTo(target, duration, done) {
    clearInterval(fadeTimer);
    const steps = 20;
    const start = music.volume;
    let step = 0;

    fadeTimer = setInterval(function () {
      step++;
      const volume = start + (target - start) * (step / steps);
      music.volume = Math.min(1, Math.max(0, volume));

      if (step >= steps) {
        clearInterval(fadeTimer);
        if (done) done();
      }
    }, duration / steps);
  }

  function turnOn() {
    clearInterval(fadeTimer);
    music.volume = 0;

    const attempt = music.play();
    if (attempt !== undefined) {
      attempt
        .then(function () {
          showState(true);
          sessionStorage.setItem(STATE_KEY, "on");
          fadeTo(MUSIC_VOLUME, 1200);
        })
        .catch(function () {
          // The browser blocked it (it needs a tap first) or the file is missing
          showState(false);
        });
    }
  }

  function turnOff() {
    showState(false);
    sessionStorage.setItem(STATE_KEY, "off");
    fadeTo(0, 400, function () {
      music.pause();
    });
  }

  button.addEventListener("click", function () {
    if (button.classList.contains("playing")) {
      turnOff();
    } else {
      turnOn();
    }
  });

  // If the music file is missing, say so instead of failing silently
  music.addEventListener("error", function () {
    button.disabled = true;
    button.classList.remove("playing");
    label.textContent = "No audio";
    console.warn("Background music file not found: " + MUSIC_FILE);
  });

  // Keep the music going when the visitor moves to another page
  if (sessionStorage.getItem(STATE_KEY) === "on") {
    const savedTime = parseFloat(sessionStorage.getItem(TIME_KEY)) || 0;
    music.preload = "auto";

    music.addEventListener("loadedmetadata", function () {
      if (savedTime > 0 && savedTime < music.duration) {
        music.currentTime = savedTime;
      }
    }, { once: true });

    turnOn();
  }

  // Remember where the song was when leaving a page
  window.addEventListener("pagehide", function () {
    if (!music.paused) {
      sessionStorage.setItem(TIME_KEY, String(music.currentTime));
    }
  });

  // Pause while the tab is in the background, resume when it comes back
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (!music.paused) {
        pausedByTab = true;
        music.pause();
      }
    } else if (pausedByTab) {
      pausedByTab = false;
      music.play().catch(function () {});
    }
  });
})();

// ---------- FOOTER YEAR ----------
const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}