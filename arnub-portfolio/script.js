(() => {
  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const timers = new Set();

  const registerTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  // 1. Short Optional Loading Intro (non-blocking, skip anytime)
  const introCurtain = document.getElementById("introCurtain");
  const introSkipBtn = document.getElementById("introSkipBtn");
  const dismissIntro = () => {
    if (!introCurtain || introCurtain.classList.contains("is-done")) return;
    introCurtain.classList.add("is-done");
  };

  if (reducedMotionQuery.matches) {
    dismissIntro();
  } else {
    const introTimer = registerTimeout(dismissIntro, 1500);
    introSkipBtn?.addEventListener("click", () => {
      clearTimeout(introTimer);
      dismissIntro();
    });
  }

  // 2. Day / Night Atmosphere Toggle (Night Twilight vs Day Sunset Cream)
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("aks-twilight-theme");
  if (savedTheme === "twilight" || savedTheme === "sunset") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "twilight" ? "sunset" : "twilight";
    root.setAttribute("data-theme", next);
    localStorage.setItem("aks-twilight-theme", next);
  });

  // Subtle ambient twilight atmosphere progression
  const atmoClasses = ["", "atmo-golden", "atmo-night"];
  let atmoIndex = 0;
  const atmoInterval = setInterval(() => {
    if (reducedMotionQuery.matches || document.hidden) return;
    document.body.classList.remove("atmo-golden", "atmo-night");
    atmoIndex = (atmoIndex + 1) % atmoClasses.length;
    if (atmoClasses[atmoIndex]) document.body.classList.add(atmoClasses[atmoIndex]);
  }, 35000);

  // 3. Mobile Navigation
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  navToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 4. Print / Download CV
  const triggerPrint = () => window.print();
  document.getElementById("printCvBtn")?.addEventListener("click", triggerPrint);
  document.getElementById("heroPrintCvBtn")?.addEventListener("click", triggerPrint);

  // 5. Toast Helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = registerTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // 6. Live Local Time (Asia/Dhaka)
  const dhakaTimeEl = document.getElementById("dhakaTime");
  const dhakaFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  function updateDhakaClock() {
    if (dhakaTimeEl) {
      dhakaTimeEl.textContent = dhakaFormatter.format(new Date());
    }
  }
  updateDhakaClock();
  const clockInterval = setInterval(updateDhakaClock, 1000);

  // 7. Hero Image Sequence (ANIME FIRST -> PERSONAL PHOTO -> SCENE III -> LOOP)
  const portraitStage = document.getElementById("portraitStage");
  const portraitFlare = document.getElementById("portraitFlare");
  const slides = Array.from(document.querySelectorAll(".portrait-slide"));
  const sceneSwitchBtn = document.getElementById("sceneSwitchBtn");
  const sceneLabel = document.getElementById("sceneLabel");
  const sceneDots = Array.from(document.querySelectorAll(".scene-dot"));

  // Preload all sequence images
  ["assets/profile-alt.jpg", "assets/profile.png", "assets/p2.jpg"].forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const transitionModes = ["iris", "diagonal", "mist"];
  let currentSlideIdx = 0; // MUST start at 0 (uploaded twilight anime image)
  let transitionCounter = 0;
  let swapInterval = null;
  const HOLD_MS = 7000; // 7 seconds visible per scene

  function goToSlide(nextIdx) {
    if (!slides.length || nextIdx === currentSlideIdx) return;
    const prevSlide = slides[currentSlideIdx];
    const nextSlide = slides[nextIdx];

    if (portraitStage) {
      const mode = transitionModes[transitionCounter % transitionModes.length];
      portraitStage.setAttribute("data-transition", mode);
      transitionCounter++;
    }

    if (portraitFlare && !reducedMotionQuery.matches) {
      portraitFlare.classList.add("is-flaring");
      registerTimeout(() => portraitFlare.classList.remove("is-flaring"), 1300);
    }

    prevSlide?.classList.remove("is-active");
    prevSlide?.classList.add("is-exiting");
    registerTimeout(() => prevSlide?.classList.remove("is-exiting"), 1500);

    nextSlide?.classList.add("is-active");
    currentSlideIdx = nextIdx;

    sceneDots.forEach((dot, idx) => dot.classList.toggle("is-active", idx === nextIdx));
    if (sceneLabel && nextSlide) {
      sceneLabel.textContent = nextSlide.dataset.label || `Scene ${nextIdx + 1}`;
    }
  }

  function startSequence() {
    clearInterval(swapInterval);
    if (reducedMotionQuery.matches || slides.length < 2) return;
    swapInterval = setInterval(() => {
      if (document.hidden) return;
      goToSlide((currentSlideIdx + 1) % slides.length);
    }, HOLD_MS);
  }

  sceneSwitchBtn?.addEventListener("click", () => {
    goToSlide((currentSlideIdx + 1) % slides.length);
    startSequence();
  });

  // Always enforce anime scene first on load
  slides.forEach((s, i) => s.classList.toggle("is-active", i === 0));
  startSequence();

  // 8. Role Typing Effect
  const roleTarget = document.getElementById("typedRole");
  const roles = [
    "Python, Java & Intelligent Systems",
    "GUI Applications & OOP Design",
    "AI / ML & Competitive Programming",
  ];
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = true;

  function tickRole() {
    if (!roleTarget || reducedMotionQuery.matches) return;
    const current = roles[roleIdx];
    if (deleting) {
      charIdx--;
      roleTarget.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        registerTimeout(tickRole, 340);
        return;
      }
      registerTimeout(tickRole, 28);
    } else {
      charIdx++;
      roleTarget.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        registerTimeout(tickRole, 2400);
        return;
      }
      registerTimeout(tickRole, 48);
    }
  }
  if (!reducedMotionQuery.matches) registerTimeout(tickRole, 2400);

  // 9. Delicate Drifting Sakura Petals + Easter Egg Gust
  const sakuraCanvas = document.getElementById("sakuraCanvas");
  let triggerPetalBurst = () => {};

  if (sakuraCanvas && !reducedMotionQuery.matches) {
    const ctx = sakuraCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let petals = [];
    let rafId = null;

    function createPetal(randomY = false, burst = false) {
      const colors = [
        "rgba(244, 114, 182, 0.44)",
        "rgba(251, 207, 232, 0.36)",
        "rgba(196, 181, 253, 0.32)",
      ];
      return {
        x: Math.random() * (width || window.innerWidth),
        y: randomY ? Math.random() * (height || window.innerHeight) : -20,
        size: 4.5 + Math.random() * 5.5,
        speedY: (burst ? 1.4 : 0.45) + Math.random() * 0.7,
        speedX: (burst ? 1.1 : 0.25) + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.015,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        color: colors[Math.floor(Math.random() * colors.length)],
        ephemeral: burst,
      };
    }

    function resizeCanvas() {
      width = sakuraCanvas.width = window.innerWidth;
      height = sakuraCanvas.height = window.innerHeight;
      const baseCount = width < 768 ? 10 : 18;
      if (!petals.length) {
        petals = Array.from({ length: baseCount }, () => createPetal(true));
      }
    }

    triggerPetalBurst = () => {
      for (let i = 0; i < 16; i++) {
        petals.push(createPetal(false, true));
      }
    };

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.55);
      ctx.bezierCurveTo(p.size * 0.75, -p.size * 0.45, p.size * 0.85, p.size * 0.5, 0, p.size * 0.75);
      ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.5, -p.size * 0.75, -p.size * 0.45, 0, -p.size * 0.55);
      ctx.fill();
      ctx.restore();
    }

    function animatePetals() {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.speedX + Math.sin(p.swayPhase) * 0.38;
        p.y += p.speedY;
        p.angle += p.spin;
        drawPetal(p);
        if (p.y > height + 24 || p.x > width + 32) {
          if (p.ephemeral) {
            petals.splice(i, 1);
          } else {
            petals[i] = createPetal(false);
          }
        }
      }
      rafId = requestAnimationFrame(animatePetals);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    const onVisibility = () => {
      if (!document.hidden && !rafId && !reducedMotionQuery.matches) {
        rafId = requestAnimationFrame(animatePetals);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(animatePetals);
  }

  // Secret Star & Keyboard Easter Egg (Shift+S for Sakura Gust)
  document.getElementById("secretStarBtn")?.addEventListener("click", () => {
    triggerPetalBurst();
    showToast("Twilight wish granted: Keep building with curiosity.");
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (e.shiftKey && e.key.toLowerCase() === "s" && tag !== "INPUT" && tag !== "TEXTAREA") {
      triggerPetalBurst();
      showToast("Sakura breeze unlocked.");
    }
  });

  // 10. Scroll Reveal & Active Nav
  const revealNodes = document.querySelectorAll(".reveal");
  let revealObserver = null;
  if (reducedMotionQuery.matches) {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  } else {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach((el) => revealObserver.observe(el));
  }

  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a");
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navAnchors.forEach((a) => {
          a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((sec) => navObserver.observe(sec));

  // 11. Skill Constellation Interactive Star Map
  const skillData = {
    python: {
      cat: "Programming Language",
      title: "Python",
      desc: "Primary language for GUI development with Tkinter and exploring scientific computing & machine learning workflows.",
      context: "Used in the Note Saver desktop application and paired with NumPy, Scikit-learn, and Scikit-image.",
    },
    java: {
      cat: "Programming Language",
      title: "Java",
      desc: "Object-oriented language used for modular desktop software architecture, File I/O persistence, and game logic.",
      context: "Built the Metro Rail Ticket Management System and Tic Tac Toe Game in Java.",
    },
    c: {
      cat: "Programming Language",
      title: "C",
      desc: "Foundational systems language supporting low-level memory understanding, structured logic, and competitive programming.",
      context: "Core undergraduate CSE programming & algorithmic problem-solving language.",
    },
    numpy: {
      cat: "AI & Scientific Computing",
      title: "NumPy",
      desc: "Vectorized array manipulation and numerical foundation for Python machine learning and data pipelines.",
      context: "Part of Arnub's Python AI/ML and scientific computing toolkit.",
    },
    sklearn: {
      cat: "Machine Learning",
      title: "Scikit-learn",
      desc: "Classical machine learning algorithms, preprocessing, and model evaluation in Python.",
      context: "Used while studying supervised/unsupervised learning concepts and AI foundations.",
    },
    skimage: {
      cat: "Image Processing",
      title: "Scikit-image",
      desc: "Python library for image filtering, transformation, and computer-vision feature exploration.",
      context: "Supports foundational study in image analysis and visual computing.",
    },
    swing: {
      cat: "Desktop GUI & OOP",
      title: "Java Swing",
      desc: "Event-driven Java GUI toolkit for creating multi-screen desktop interfaces and interactive game boards.",
      context: "Powers the UI of Metro Rail Ticket Management System and Tic Tac Toe Game.",
    },
    tkinter: {
      cat: "Desktop GUI",
      title: "Tkinter",
      desc: "Lightweight standard Python GUI toolkit focused on clean layouts and quick user interaction.",
      context: "Used to craft the Note Saver desktop note-taking interface.",
    },
    linux: {
      cat: "Systems & Environment",
      title: "Linux",
      desc: "Command-line environment for software development, scripting, and CS workflows.",
      context: "Regular operating system environment listed in core technical tools.",
    },
    git: {
      cat: "Development Tools",
      title: "Git & GitHub",
      desc: "Version control, branching, and collaborative code hosting for software projects.",
      context: "Used to track iterations across coursework and personal coding builds.",
    },
  };

  const starNodes = Array.from(document.querySelectorAll(".star-node"));
  const constCatBtns = Array.from(document.querySelectorAll(".const-cat-btn"));
  const skillCatLabel = document.getElementById("skillCatLabel");
  const skillTitle = document.getElementById("skillTitle");
  const skillDesc = document.getElementById("skillDesc");
  const skillContext = document.getElementById("skillContext");

  starNodes.forEach((node) => {
    node.addEventListener("click", () => {
      const info = skillData[node.dataset.skill];
      if (!info) return;
      starNodes.forEach((n) => n.classList.toggle("is-selected", n === node));
      if (skillCatLabel) skillCatLabel.textContent = info.cat;
      if (skillTitle) skillTitle.textContent = info.title;
      if (skillDesc) skillDesc.textContent = info.desc;
      if (skillContext) skillContext.textContent = info.context;
    });
  });

  constCatBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat;
      constCatBtns.forEach((b) => b.classList.toggle("active", b === btn));
      starNodes.forEach((n) => {
        n.classList.toggle("is-dimmed", cat !== "all" && n.dataset.cat !== cat);
      });
    });
  });

  // 12. Project Filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      projectCards.forEach((card) => {
        const tags = card.dataset.tags || "";
        card.classList.toggle("is-hidden", filter !== "all" && !tags.includes(filter));
      });
    });
  });

  // 13. Interactive Twilight Terminal
  const terminalForm = document.getElementById("terminalForm");
  const terminalInput = document.getElementById("terminalInput");
  const terminalOutput = document.getElementById("terminalOutput");
  const termHistory = [];
  let termHistIdx = -1;

  const terminalCommands = {
    help: () =>
      "Available commands: help, about, skills, projects, research, contact, clear",
    about: () =>
      "Arnub Kumar Sarker — B.Sc. CSE student at Southeast University (Dhaka, 2023–Ongoing). Views coding as both science and art.",
    skills: () =>
      "Languages: Python, Java, C | Libraries/GUI: Java Swing, Tkinter, NumPy, Scikit-learn, Scikit-image | Tools: Git & GitHub, Linux, MS Office.",
    projects: () =>
      "1) Note Saver (Python, Tkinter)\n2) Metro Rail Ticket Management System (Java, Swing, OOP, File I/O)\n3) Tic Tac Toe Game (Java, Swing, Minimax, Insertion Sort)",
    research: () =>
      "Exploring AI, Machine Learning, and Image Processing using NumPy, Scikit-learn, Scikit-image, and Minimax adversarial search.",
    contact: () =>
      "Email: arnubkumar61@gmail.com | Phone: +880 1533-306671 | Location: Motijheel, Dhaka-1000",
  };

  function appendTermLine(text, className = "") {
    if (!terminalOutput) return;
    const p = document.createElement("p");
    p.className = `term-line ${className}`.trim();
    p.textContent = text;
    terminalOutput.appendChild(p);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function runTerminalCmd(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    termHistory.unshift(cmd);
    termHistIdx = -1;
    appendTermLine(`arnub@seu:~$ ${cmd}`, "cmd");

    if (cmd === "clear") {
      if (terminalOutput) terminalOutput.innerHTML = "";
      return;
    }
    const handler = terminalCommands[cmd];
    if (handler) {
      appendTermLine(handler(), "muted");
    } else {
      appendTermLine(`Command not found: '${cmd}'. Type 'help' for supported commands.`);
    }
  }

  terminalForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!terminalInput) return;
    runTerminalCmd(terminalInput.value);
    terminalInput.value = "";
  });

  terminalInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && termHistory.length) {
      e.preventDefault();
      termHistIdx = Math.min(termHistory.length - 1, termHistIdx + 1);
      terminalInput.value = termHistory[termHistIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      termHistIdx = Math.max(-1, termHistIdx - 1);
      terminalInput.value = termHistIdx === -1 ? "" : termHistory[termHistIdx];
    }
  });

  document.querySelectorAll(".term-chip").forEach((chip) => {
    chip.addEventListener("click", () => runTerminalCmd(chip.dataset.cmd || ""));
  });

  // 14. Copy Buttons & Honest Mailto Contact Form
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Copy: ${value}`);
      }
    });
  });

  document.getElementById("contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const subject = document.getElementById("messageSubject").value.trim();
    const body = document.getElementById("messageBody").value.trim();
    if (!name || !email || !subject || !body) {
      showToast("Please complete all form fields.");
      return;
    }
    const mailtoUrl = `mailto:arnubkumar61@gmail.com?subject=${encodeURIComponent(
      `[Portfolio] ${subject} — ${name}`
    )}&body=${encodeURIComponent(`From: ${name} <${email}>\n\n${body}`)}`;
    window.location.href = mailtoUrl;
    showToast("Opening your default email app with your message...");
  });

  // 15. Optional Floating Lo-Fi Cassette Player (Original Web Audio Synth, Never Autoplays)
  const lofiPlayer = document.getElementById("lofiPlayer");
  const lofiExpandBtn = document.getElementById("lofiExpandBtn");
  const lofiCollapseBtn = document.getElementById("lofiCollapseBtn");
  const lofiDeck = document.getElementById("lofiDeck");
  const lofiPlayBtn = document.getElementById("lofiPlayBtn");
  const lofiNextBtn = document.getElementById("lofiNextBtn");
  const lofiMuteBtn = document.getElementById("lofiMuteBtn");
  const lofiVolume = document.getElementById("lofiVolume");
  const lofiTrackTitle = document.getElementById("lofiTrackTitle");
  const lofiMiniLabel = document.getElementById("lofiMiniLabel");
  const lofiProgressFill = document.getElementById("lofiProgressFill");

  const lofiTracks = [
    {
      name: "Twilight over Motijheel",
      chords: [
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 349.23], // G6
        [164.81, 196.0, 246.94, 293.66], // Em7
      ],
    },
    {
      name: "Rain on Tejgaon Rooftops",
      chords: [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 293.66, 392.0],  // Gsus
      ],
    },
  ];

  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let isMuted = false;
  let trackIdx = 0;
  let chordStep = 0;
  let synthTimer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1100;
      masterGain.gain.value = isMuted ? 0 : Number(lofiVolume?.value || 0.35) * 0.22;
      masterGain.connect(filter);
      filter.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return true;
  }

  function playChordStep() {
    if (!isPlaying || !audioCtx || !masterGain) return;
    const track = lofiTracks[trackIdx];
    const freqs = track.chords[chordStep % track.chords.length];
    const now = audioCtx.currentTime;

    freqs.forEach((freq) => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.22, now + 0.16);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.35);
    });

    chordStep = (chordStep + 1) % track.chords.length;
    if (lofiProgressFill) {
      lofiProgressFill.style.width = `${((chordStep || track.chords.length) / track.chords.length) * 100}%`;
    }
  }

  function updateLofiUI() {
    const trackName = lofiTracks[trackIdx].name;
    if (lofiTrackTitle) lofiTrackTitle.textContent = trackName;
    if (lofiPlayBtn) lofiPlayBtn.textContent = isPlaying ? "Pause" : "Play";
    if (lofiMuteBtn) lofiMuteBtn.textContent = isMuted ? "Unmute" : "Mute";
    if (lofiMiniLabel) lofiMiniLabel.textContent = isPlaying ? `Playing · ${trackName}` : "Lo-Fi Radio · Off";
    lofiPlayer?.classList.toggle("is-playing", isPlaying);
  }

  function stopLofi() {
    isPlaying = false;
    clearInterval(synthTimer);
    synthTimer = null;
    updateLofiUI();
  }

  lofiExpandBtn?.addEventListener("click", () => {
    const isHidden = lofiDeck.hidden;
    lofiDeck.hidden = !isHidden;
    lofiExpandBtn.setAttribute("aria-expanded", String(isHidden));
  });

  lofiCollapseBtn?.addEventListener("click", () => {
    lofiDeck.hidden = true;
    lofiExpandBtn?.setAttribute("aria-expanded", "false");
  });

  lofiPlayBtn?.addEventListener("click", () => {
    if (isPlaying) {
      stopLofi();
      return;
    }
    if (!ensureAudio()) {
      showToast("Web Audio is unavailable in this browser.");
      return;
    }
    isPlaying = true;
    playChordStep();
    synthTimer = setInterval(playChordStep, 2400);
    updateLofiUI();
  });

  lofiNextBtn?.addEventListener("click", () => {
    trackIdx = (trackIdx + 1) % lofiTracks.length;
    chordStep = 0;
    if (isPlaying) playChordStep();
    updateLofiUI();
  });

  lofiMuteBtn?.addEventListener("click", () => {
    isMuted = !isMuted;
    if (masterGain && audioCtx) {
      masterGain.gain.setValueAtTime(
        isMuted ? 0 : Number(lofiVolume?.value || 0.35) * 0.22,
        audioCtx.currentTime
      );
    }
    updateLofiUI();
  });

  lofiVolume?.addEventListener("input", () => {
    isMuted = Number(lofiVolume.value) === 0;
    if (masterGain && audioCtx) {
      masterGain.gain.setValueAtTime(
        isMuted ? 0 : Number(lofiVolume.value) * 0.22,
        audioCtx.currentTime
      );
    }
    updateLofiUI();
  });

  // 16. Project Details Modal + Playable Minimax Demo
  const projectDetails = {
    "note-saver": {
      category: "Python · Desktop GUI",
      title: "Note Saver",
      summary:
        "Developed an intuitive note-taking desktop application using Python and Tkinter so users can quickly create, organize, and reliably store notes.",
      highlights: [
        "Problem: Needed a fast, uncluttered offline utility to capture and organize everyday notes.",
        "Solution: Built a clean Tkinter GUI focused on low-friction navigation and dependable local persistence.",
        "Implementation: Python GUI event loops paired with structured file saving.",
      ],
      tags: ["Python", "Tkinter", "GUI"],
      hasDemo: false,
    },
    "metro-rail": {
      category: "Java · Systems & OOP",
      title: "Metro Rail Ticket Management System",
      summary:
        "Desktop simulation of a complete metro rail ticketing workflow featuring ticket booking, fare calculation, and persistent File I/O storage.",
      highlights: [
        "Problem: Simulating multi-station metro fare computation and ticket record persistence cleanly.",
        "Solution: Modular Object-Oriented Java Swing classes managing routes, fares, and ticket bookings.",
        "Implementation: Java Swing interface backed by structured File I/O persistence.",
      ],
      tags: ["Java", "Java Swing", "OOP", "File I/O"],
      hasDemo: false,
    },
    "tic-tac-toe": {
      category: "Java · AI & Game Logic",
      title: "Tic Tac Toe Game",
      summary:
        "Two-player & AI-strategy Tic Tac Toe game in Java Swing implementing Minimax decision logic, Insertion Sort for data handling, and OOP modularity.",
      highlights: [
        "Problem: Exploring optimal game-tree decision making and structured sorting/searching in an interactive UI.",
        "Solution: Built a clean Java Swing board paired with Minimax evaluation and Insertion Sort routines.",
        "Implementation: Loops, conditionals, modular OOP classes, searching & sorting algorithms.",
      ],
      tags: ["Java", "Java Swing", "Minimax Algorithm", "Insertion Sort", "Searching", "OOP"],
      hasDemo: true,
    },
  };

  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalTags = document.getElementById("modalTags");
  const tttDemoWrap = document.getElementById("tttDemoWrap");
  const tttBoardEl = document.getElementById("tttBoard");
  const tttStatusEl = document.getElementById("tttStatus");

  let board = Array(9).fill("");
  let gameOver = false;
  const winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  function checkWinner(b) {
    for (const [a, c, d] of winLines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return b.includes("") ? null : "draw";
  }

  function minimax(b, depth, isMax) {
    const res = checkWinner(b);
    if (res === "O") return 10 - depth;
    if (res === "X") return depth - 10;
    if (res === "draw") return 0;
    let best = isMax ? -Infinity : Infinity;
    for (let i = 0; i < 9; i++) {
      if (b[i] === "") {
        b[i] = isMax ? "O" : "X";
        const score = minimax(b, depth + 1, !isMax);
        b[i] = "";
        best = isMax ? Math.max(best, score) : Math.min(best, score);
      }
    }
    return best;
  }

  function bestAiMove() {
    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = "O";
        const score = minimax(board, 0, false);
        board[i] = "";
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function renderBoard() {
    if (!tttBoardEl) return;
    tttBoardEl.innerHTML = "";
    board.forEach((val, idx) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = `ttt-cell ${val === "X" ? "is-x" : val === "O" ? "is-o" : ""}`;
      cell.textContent = val;
      cell.disabled = Boolean(val) || gameOver;
      cell.setAttribute("aria-label", `Cell ${idx + 1} ${val || "empty"}`);
      cell.addEventListener("click", () => {
        if (board[idx] || gameOver) return;
        board[idx] = "X";
        let res = checkWinner(board);
        if (!res) {
          const aiIdx = bestAiMove();
          if (aiIdx !== -1) board[aiIdx] = "O";
          res = checkWinner(board);
        }
        if (res === "X") {
          gameOver = true;
          tttStatusEl.textContent = "You win!";
        } else if (res === "O") {
          gameOver = true;
          tttStatusEl.textContent = "Minimax AI (O) wins!";
        } else if (res === "draw") {
          gameOver = true;
          tttStatusEl.textContent = "Draw — optimal play!";
        } else {
          tttStatusEl.textContent = "Your turn (X) vs Minimax AI (O)";
        }
        renderBoard();
      });
      tttBoardEl.appendChild(cell);
    });
  }

  function resetTtt() {
    board = Array(9).fill("");
    gameOver = false;
    if (tttStatusEl) tttStatusEl.textContent = "Your turn (X) vs Minimax AI (O)";
    renderBoard();
  }

  document.getElementById("tttReset")?.addEventListener("click", resetTtt);

  function openProjectModal(key) {
    const data = projectDetails[key];
    if (!data || !modal) return;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalHighlights.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join("");
    modalTags.innerHTML = data.tags.map((tag) => `<span class="skill-chip accent">${tag}</span>`).join("");
    tttDemoWrap.hidden = !data.hasDemo;
    if (data.hasDemo) resetTtt();
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".open-project-btn").forEach((btn) => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
  });
  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  // 17. Cleanup timers & observers on page exit
  window.addEventListener("pagehide", () => {
    clearInterval(swapInterval);
    clearInterval(clockInterval);
    clearInterval(atmoInterval);
    clearInterval(synthTimer);
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    revealObserver?.disconnect();
    navObserver.disconnect();
    if (audioCtx && audioCtx.state !== "closed") {
      audioCtx.close().catch(() => {});
    }
  });
})();
