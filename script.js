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

// ---------- LIVE CODE (hero decoration) ----------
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
  if (!element) return;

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

// ---------- CONTACT FORM -> WHATSAPP ----------
// Albertech WhatsApp number (Kenya code 254, without the leading 0)
const WHATSAPP_NUMBER = "254795885916";

const form = document.getElementById("contact-form");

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

// ---------- FOOTER YEAR ----------
document.getElementById("year").textContent = new Date().getFullYear();