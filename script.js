/* Nishu Didi Birthday Website — interactive features */
document.addEventListener("DOMContentLoaded", () => {
  const birthdayDate = new Date(2026, 11, 11, 0, 0, 0); // 11 December 2026, local time
  const countdown = document.getElementById("countdown");
  const completed = new Set();
  const totalSurprises = 5; // Four surprise boxes plus the personal letter

  const backgroundMusic = document.getElementById("backgroundMusic");
  const musicBtn = document.getElementById("musicBtn");
  const voiceAudio = document.getElementById("voiceAudio");
  const playVoiceBtn = document.getElementById("playVoiceBtn");
  const voiceMessage = document.getElementById("voiceMessage");
  const toast = document.getElementById("toast");
  let toastTimer;

  // Welcome gate: Nishu Didi's birth year PIN (2002).
  const birthdayGate = document.getElementById("birthdayGate");
  const pinDots = document.getElementById("pinDots");
  const gateHint = document.getElementById("gateHint");
  let enteredPin = "";
  function renderPin() { if (pinDots) pinDots.textContent = (enteredPin + "○○○○").slice(0, 4).split("").join("  "); }
  function unlockGate() {
    if (enteredPin !== "2002") {
      const sad = document.getElementById("wrongPinSad");
      if (gateHint) gateHint.textContent = "That wasn't the right birth year. Try once more 💗";
      if (sad) { sad.classList.remove("sad-show"); void sad.offsetWidth; sad.classList.add("sad-show"); sad.setAttribute("aria-hidden", "false"); }
      const card = document.querySelector(".gate-card");
      card?.classList.remove("wrong-shake"); void card?.offsetWidth; card?.classList.add("wrong-shake");
      enteredPin = ""; renderPin(); return;
    }
    birthdayGate?.classList.add("gate-open");
    document.body.classList.remove("gate-locked");
    setTimeout(() => birthdayGate?.remove(), 850);
    const curtains = document.getElementById("curtainReveal");
    if (curtains) { curtains.classList.add("curtain-show"); setTimeout(() => curtains.classList.add("curtain-open"), 650); setTimeout(() => curtains.remove(), 2600); }
    showToast("Yay! Correct password! 😊 Welcome, Nishu Didi! 🎀");
    const centerSmile = curtains?.querySelector(".curtain-smile");
    if (centerSmile) centerSmile.textContent = "😊";
    // The PIN button is a user gesture, so attempt background music as the curtains open.
    startBackgroundMusic();
    updateCountdown();
  }
  document.body.classList.add("gate-locked");
  document.getElementById("pinPad")?.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.digit !== undefined && enteredPin.length < 4) enteredPin += button.dataset.digit;
    if (button.dataset.action === "clear") enteredPin = enteredPin.slice(0, -1);
    if (button.dataset.action === "enter") { unlockGate(); return; }
    renderPin();
    if (enteredPin.length === 4) unlockGate();
  });

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // Voice message appears only after all five surprises are complete AND the birthday arrives.
  function revealVoiceMessage() {
    const secret = document.getElementById("secret");
    if (completed.size !== totalSurprises || Date.now() < birthdayDate.getTime() || !secret) return;
    if (!secret.classList.contains("unlocked")) {
      secret.classList.add("unlocked");
      secret.setAttribute("aria-hidden", "false");
      if (unlockText) unlockText.textContent = "All surprises complete! Your personal voice message is ready ❤️";
      if (playVoiceBtn) playVoiceBtn.hidden = false;
      showToast("All surprises complete! Your voice message is unlocked 🎙️");
      createHearts(24);
      launchConfetti(90);
    }
  }
  const unlockText = document.getElementById("unlockText");

  function updateCountdown() {
    if (!countdown) return;
    const now = new Date();
    const diff = birthdayDate.getTime() - now.getTime();

    if (diff <= 0) {
      countdown.innerHTML = '<div class="birthday-now">Happy Birthday, Nishu Didi! ❤️</div>';
      if (unlockText) unlockText.textContent = "Happy Birthday! Complete all five surprises to unlock your voice message. ❤️";
      revealVoiceMessage();
      return;
    }

    const day = Math.floor(diff / 86400000);
    const hour = Math.floor((diff % 86400000) / 3600000);
    const minute = Math.floor((diff % 3600000) / 60000);
    const second = Math.floor((diff % 60000) / 1000);
    const values = [[day, "Days"], [hour, "Hours"], [minute, "Minutes"], [second, "Seconds"]];
    countdown.innerHTML = values.map(([value, label]) =>
      `<div class="time-unit"><strong>${String(value).padStart(2, "0")}</strong><span>${label}</span></div>`
    ).join("");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Progress is earned only after the matching action/button is completed.
  function updateProgress() {
    const count = completed.size;
    const progressText = document.getElementById("progressText");
    const progressFill = document.getElementById("progressFill");
    const unlockText = document.getElementById("unlockText");
    const secret = document.getElementById("secret");
    const dots = document.querySelectorAll("#progressDots span");

    if (progressText) progressText.textContent = `${count} out of ${totalSurprises} surprises completed`;
    if (progressFill) progressFill.style.width = `${(count / totalSurprises) * 100}%`;
    if (dots) dots.forEach((dot, index) => dot.classList.toggle("done", index < count));

    if (count === totalSurprises) {
      if (unlockText) unlockText.textContent = "All five surprises complete! Your birthday journey is complete 🎉";
      revealVoiceMessage();
    } else if (Date.now() < birthdayDate.getTime()) {
      if (unlockText) unlockText.textContent = `Complete ${totalSurprises - count} more surprise(s). Voice message opens on 11 December 2026!`;
    }
  }

  function completeSurprise(name) {
    if (!["welcome", "gallery", "cake", "food", "letter"].includes(name)) return;
    if (completed.has(name)) {
      showToast("This surprise is already completed 💗");
      return;
    }
    completed.add(name);
    updateProgress();
    createHearts(9);
    showToast("Surprise completed! Well done 💖");
  }

  document.querySelectorAll("[data-complete]").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.complete;
      completeSurprise(name);
      if (name === "welcome") {
        document.getElementById("welcome")?.scrollIntoView({ behavior: "smooth", block: "start" });
        createHearts(22);
      } else {
        button.textContent = name === "gallery" ? "Memory Surprise Completed ✓" :
          name === "food" ? "Treat Promise Accepted ✓" : "Letter Completed ✓";
        button.disabled = true;
      }
    });
  });

  // All four surprise boxes open an animated reveal card with a clear next action.
  function openRevealModal({ eyebrow, title, body, visual, button, target, complete, confetti = 55 }) {
    let modal = document.getElementById("boxRevealModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "boxRevealModal";
      modal.className = "box-reveal-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML = `<div class="box-reveal-card"><button class="box-reveal-close" type="button" aria-label="Close">×</button><div class="reveal-sparkles" aria-hidden="true">✦ ✧ ✦</div><p class="card-eyebrow"></p><h2></h2><div class="reveal-visual"></div><p class="reveal-copy"></p><button class="primary-btn reveal-action" type="button"></button></div>`;
      document.body.appendChild(modal);
      modal.querySelector(".box-reveal-close").addEventListener("click", closeRevealModal);
      modal.addEventListener("click", e => { if (e.target === modal) closeRevealModal(); });
    }
    modal.querySelector(".card-eyebrow").textContent = eyebrow;
    modal.querySelector("h2").textContent = title;
    modal.querySelector(".reveal-visual").innerHTML = visual;
    modal.querySelector(".reveal-copy").textContent = body;
    const action = modal.querySelector(".reveal-action");
    action.textContent = button;
    action.onclick = () => {
      if (complete) completeSurprise(complete);
      closeRevealModal();
      if (target) {
        const targetSection = document.querySelector(target);
        if (target === "#gallery" || target === "#food") {
          targetSection?.classList.add("surprise-visible");
          targetSection?.setAttribute("aria-hidden", "false");
        }
        targetSection?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (target === "#cake") showToast("Make a wish, Didi! Your cake is waiting 🎂");
      if (target === "#gallery") showToast("Your beautiful memories are waiting 📸");
      if (target === "#food") showToast("Treat calendar unlocked! Save your dates 🍔");
    };
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
    launchConfetti(confetti);
    createHearts(20);
    modal.querySelector(".box-reveal-card").classList.remove("reveal-pop");
    void modal.querySelector(".box-reveal-card").offsetWidth;
    modal.querySelector(".box-reveal-card").classList.add("reveal-pop");
  }
  function closeRevealModal() {
    const modal = document.getElementById("boxRevealModal");
    modal?.classList.remove("show");
    document.body.style.overflow = "";
  }

  document.getElementById("openBoxTwo")?.addEventListener("click", () => {
    const photos = [1, 2, 3, 4].map(n => `<img src="assets/photos/photo${n}.jpg" alt="A birthday memory" loading="lazy">`).join("");
    openRevealModal({ eyebrow: "Surprise box 02 · Memory time", title: "A little reel of our memories 📸", body: "Har photo ke saath ek pyaari yaad judi hai. Chaliye, memories gallery dekhte hain!", visual: `<div class="reveal-photo-reel">${photos}</div><div class="reveal-stamp">♡ MADE WITH LOVE ♡</div>`, button: "Open Our Memories 💗", target: "#gallery", complete: "gallery", confetti: 65 });
  });
  document.getElementById("openBoxThree")?.addEventListener("click", () => {
    openRevealModal({ eyebrow: "Surprise box 03 · Make a wish", title: "Your magical cake is ready! 🎂", body: "Pehle candle blow karke wish maangiye, phir cake cut kijiye. Cake ke dono halves alag ho jayenge aur celebration shuru!", visual: `<div class="reveal-cake-scene"><div class="reveal-cake-flame">🕯️</div><div class="reveal-cake">🎂</div><div class="reveal-cake-spark">✨ 💖 ✨</div></div>`, button: "Go to 3D Cake Cutting 🎂", target: "#cake", complete: null, confetti: 80 });
  });
  document.getElementById("openBoxFour")?.addEventListener("click", () => {
    const foods = [{n:"Chaat",d:"25 Dec",i:"chaat"},{n:"Roll",d:"26 Dec",i:"roll"},{n:"Gupchup",d:"27 Dec",i:"gupchup"},{n:"Burger",d:"29 Dec",i:"burger"},{n:"Momos",d:"30 Dec",i:"momos"}];
    const cards = foods.map(f => `<div class="mini-food-card"><img src="assets/food/${f.i}.jpg" alt="${f.n}"><strong>${f.n}</strong><small>${f.d}</small></div>`).join("");
    openRevealModal({ eyebrow: "Surprise box 04 · Food party", title: "Five days, five tasty treats! 🍔", body: "Didi, ye rahi aapki special treat calendar. Dates save kar lijiye — party promise pakka! 😋", visual: `<div class="reveal-food-grid">${cards}</div><div class="party-confetti-line">🎈 🎉 🍟 🥟 🎊</div>`, button: "See My Full Party Calendar 🍕", target: "#food", complete: "food", confetti: 100 });
  });

  // Box 01: cute blue-cat gift delivery with Nishu Didi's hanging portrait.
  const boxOneModal = document.getElementById("boxOneModal");
  const openBoxOne = document.getElementById("openBoxOne");
  const closeBoxOne = document.getElementById("closeBoxOne");
  const boxOneDone = document.getElementById("boxOneDone");
  function showBoxOne() {
    boxOneModal?.classList.add("show");
    document.body.style.overflow = "hidden";
    launchConfetti(55); createHearts(18);
    completeSurprise("welcome");
  }
  function hideBoxOne() { boxOneModal?.classList.remove("show"); document.body.style.overflow = ""; }
  openBoxOne?.addEventListener("click", showBoxOne);
  closeBoxOne?.addEventListener("click", hideBoxOne);
  boxOneDone?.addEventListener("click", hideBoxOne);
  boxOneModal?.addEventListener("click", event => { if (event.target === boxOneModal) hideBoxOne(); });

  // Cake cutting: cake slides apart and counts Surprise 03 as complete.
  const cutCakeBtn = document.getElementById("cutCakeBtn");
  const cakeGraphic = document.getElementById("cakeGraphic");
  const cakeMessage = document.getElementById("cakeMessage");
  const blowCandleBtn = document.getElementById("blowCandleBtn");
  blowCandleBtn?.addEventListener("click", () => {
    cakeGraphic?.classList.add("blown");
    if (cakeMessage) cakeMessage.textContent = "Wish made! Candle blown! Ab cake cut karte hain! ✨";
    blowCandleBtn.textContent = "Wish Made! ✨";
    blowCandleBtn.disabled = true;
    createHearts(14);
    launchConfetti(28);
  });

  cutCakeBtn?.addEventListener("click", () => {
    if (cakeGraphic?.classList.contains("cut")) return;
    cakeGraphic?.classList.add("cut");
    if (cakeMessage) cakeMessage.textContent = "Yayyy! Cake cut ho gaya! Happy Birthday Nishu Didi! 🎂❤️";
    cutCakeBtn.textContent = "Cake Cut! ❤️";
    cutCakeBtn.disabled = true;
    completeSurprise("cake");
    createHearts(25);
    launchConfetti(65);
  });

  // Background music starts when the correct PIN is entered; it loops until paused.
  async function startBackgroundMusic() {
    if (!backgroundMusic) return;
    try {
      await backgroundMusic.play();
      if (musicBtn) { musicBtn.textContent = "⏸ Pause Music 🎵"; musicBtn.setAttribute("aria-label", "Pause background music"); }
    } catch (error) {
      showToast("Music autoplay was blocked. Tap Play Music once to start 🎵");
      console.info("Music autoplay blocked by browser", error);
    }
  }
  musicBtn?.addEventListener("click", async () => {
    try {
      if (backgroundMusic.paused) await startBackgroundMusic();
      else {
        backgroundMusic.pause();
        musicBtn.textContent = "▶ Play Music 🎵";
        musicBtn.setAttribute("aria-label", "Play background music");
      }
    } catch (error) { showToast("Music file nahi chal pa rahi. assets/music folder check karein."); }
  });
  backgroundMusic?.addEventListener("ended", () => {
    musicBtn.textContent = "▶ Play Music 🎵";
  });

  // Voice is deliberately user-triggered after all surprises are complete.
  playVoiceBtn?.addEventListener("click", async () => {
    if (completed.size !== totalSurprises || Date.now() < birthdayDate.getTime()) {
      if (voiceMessage) voiceMessage.textContent = "Pehle saare surprises complete karein; voice birthday par unlock hogi. ❤️";
      return;
    }
    try {
      if (voiceAudio.paused) {
        backgroundMusic.pause();
        if (musicBtn) musicBtn.textContent = "▶ Play Music 🎵";
        await voiceAudio.play();
        playVoiceBtn.textContent = "⏸ Pause Voice Message";
        if (voiceMessage) voiceMessage.textContent = "A special message, just for you! ❤️";
      } else {
        voiceAudio.pause();
        playVoiceBtn.textContent = "Play My Voice Message 🎙️";
      }
    } catch (error) {
      if (voiceMessage) voiceMessage.textContent = "Voice file nahi chal rahi. assets/audio folder check karein.";
      console.error("Voice message error:", error);
    }
  });
  voiceAudio?.addEventListener("ended", () => {
    if (playVoiceBtn) playVoiceBtn.textContent = "Play My Voice Message 🎙️";
    if (voiceMessage) voiceMessage.textContent = "Lots of love, Didi! ❤️";
  });

  // Keep memories and food hidden until their corresponding surprise box is opened.
  ["gallery", "food"].forEach(id => {
    const section = document.getElementById(id);
    if (section) { section.classList.remove("surprise-visible"); section.setAttribute("aria-hidden", "true"); }
  });

  // Gallery: clone the original eight images once for a seamless loop.
  const galleryTrack = document.getElementById("galleryTrack");
  const galleryWindow = document.querySelector(".gallery-window");
  if (galleryTrack) {
    const originals = Array.from(galleryTrack.children);
    originals.forEach(img => {
      const clone = img.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.alt = "";
      galleryTrack.appendChild(clone);
    });
  }

  // Pause gallery on touch/drag; tap a photo to open it in the lightbox.
  const imageModal = document.getElementById("imageModal");
  const modalImage = document.getElementById("modalImage");
  const closeModal = document.getElementById("closeModal");
  galleryTrack?.addEventListener("click", event => {
    if (event.target?.tagName === "IMG") {
      modalImage.src = event.target.src;
      imageModal.classList.add("show");
      document.body.style.overflow = "hidden";
    }
  });
  galleryWindow?.addEventListener("pointerdown", () => galleryWindow.classList.add("paused"));
  ["pointerup", "pointercancel", "pointerleave"].forEach(type => {
    galleryWindow?.addEventListener(type, () => galleryWindow.classList.remove("paused"));
  });
  function closeImageModal() {
    imageModal?.classList.remove("show");
    document.body.style.overflow = "";
  }
  closeModal?.addEventListener("click", closeImageModal);
  imageModal?.addEventListener("click", event => {
    if (event.target === imageModal) closeImageModal();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeImageModal();
  });

  // Floating hearts
  function createHearts(amount = 5) {
    const container = document.getElementById("hearts");
    if (!container) return;
    for (let i = 0; i < amount; i++) {
      const heart = document.createElement("span");
      heart.className = "heart";
      heart.textContent = Math.random() > .5 ? "♥" : "♡";
      heart.style.left = `${Math.random() * 100}%`;
      heart.style.fontSize = `${14 + Math.random() * 22}px`;
      heart.style.animationDuration = `${5 + Math.random() * 4}s`;
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 9500);
    }
  }

  // Lightweight confetti celebration, no external library required.
  function launchConfetti(amount = 45) {
    const colors = ["#f47d9d", "#f7c76b", "#a98bd1", "#f8a8bc", "#fff"];
    for (let i = 0; i < amount; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.position = "fixed";
      piece.style.zIndex = "25";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = "-15px";
      piece.style.width = `${5 + Math.random() * 6}px`;
      piece.style.height = `${8 + Math.random() * 8}px`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.borderRadius = "2px";
      piece.style.pointerEvents = "none";
      piece.style.transition = `transform ${2 + Math.random() * 2}s linear, opacity 3.5s`;
      document.body.appendChild(piece);
      requestAnimationFrame(() => {
        piece.style.transform = `translate(${Math.random() * 160 - 80}px, ${window.innerHeight + 40}px) rotate(${Math.random() * 900}deg)`;
        piece.style.opacity = "0";
      });
      setTimeout(() => piece.remove(), 3900);
    }
  }

  setInterval(() => createHearts(2), 4200);
  updateProgress();
});
