/* =========================================================
   Portfolio scripts
   - Light / dark theme toggle (remembered between visits)
   - Mobile menu
   - Typing effect on the home page
   - YouTube video previews on the projects page
   - Fade-in on scroll
   ========================================================= */

(function () {
  const root = document.documentElement;

  /* ---------- Theme toggle ---------- */
  // The starting theme is set by the small script in each page's <head>
  // so the page never flashes the wrong colors while loading.
  const themeBtn = document.querySelector(".theme-toggle");

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    if (themeBtn) {
      const next = theme === "dark" ? "light" : "dark";
      themeBtn.setAttribute("aria-label", "Switch to " + next + " mode");
      themeBtn.setAttribute("title", "Switch to " + next + " mode");
    }
  }

  if (themeBtn) {
    setTheme(root.getAttribute("data-theme") || "dark");
    themeBtn.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- Header border on scroll ---------- */
  const header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Typing effect (home page) ---------- */
  // Edit the phrases in the data-words attribute in index.html.
  const typed = document.querySelector("[data-words]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typed) {
    const words = typed.getAttribute("data-words").split("|").map(function (w) { return w.trim(); });
    const target = typed.querySelector(".typed-text");

    if (reduceMotion) {
      target.textContent = words[0];
    } else {
      let wordIndex = 0;
      let charIndex = 0;
      let deleting = false;

      (function tick() {
        const word = words[wordIndex];
        charIndex += deleting ? -1 : 1;
        target.textContent = word.slice(0, charIndex);

        let delay = deleting ? 45 : 90;
        if (!deleting && charIndex === word.length) {
          delay = 1800;
          deleting = true;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          delay = 400;
        }
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- YouTube previews (projects page) ---------- */
  // Each project has <div class="video" data-youtube="...">.
  // Put a YouTube link or just the video ID in data-youtube.
  // The page shows the video's thumbnail and only loads the real
  // player when someone clicks, which keeps the page fast.
  function getYouTubeId(value) {
    if (!value) return "";
    value = value.trim();
    const match = value.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    if (match) return match[1];
    return /^[\w-]{11}$/.test(value) ? value : "";
  }

  const playIcon =
    '<span class="play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg></span>';

  const placeholder =
    '<div class="video-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/></svg><span>Video coming soon</span></div>';

  document.querySelectorAll(".video[data-youtube]").forEach(function (box) {
    const id = getYouTubeId(box.getAttribute("data-youtube"));
    const title = box.getAttribute("data-title") || "Project video";

    if (!id) {
      box.innerHTML = placeholder;
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "video-play";
    button.setAttribute("aria-label", "Play video: " + title);
    button.innerHTML =
      '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy">' + playIcon;

    button.addEventListener("click", function () {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      box.innerHTML = "";
      box.appendChild(iframe);
    });

    box.innerHTML = "";
    box.appendChild(button);

    // Add a "Watch on YouTube" button under the description
    const body = box.parentElement.querySelector(".project-body");
    if (body && !body.querySelector(".yt-link")) {
      const row = document.createElement("div");
      row.className = "btn-row";
      row.innerHTML =
        '<a class="btn btn-outline btn-sm yt-link" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' +
        id + '">Watch on YouTube</a>';
      body.appendChild(row);
    }
  });

  /* ---------- Fade-in on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
