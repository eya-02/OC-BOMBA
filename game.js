/* ============================================================
   SUPER AIESECer — 2D Super Mario x AIESEC Platformer Engine
   ============================================================ */

(() => {
  "use strict";

  // Canvas roundRect fallback for older WebViews (e.g. legacy Facebook in-app browsers)
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      const r = Array.isArray(radii) ? radii[0] : (radii || 0);
      const radius = Math.min(r, w / 2, h / 2);
      this.moveTo(x + radius, y);
      this.arcTo(x + w, y, x + w, y + h, radius);
      this.arcTo(x + w, y + h, x, y + h, radius);
      this.arcTo(x, y + h, x, y, radius);
      this.arcTo(x, y, x + w, y, radius);
      this.closePath();
      return this;
    };
  }

  // ------------------------------------------------------------
  // CONFIG: Replace with your local AIESEC chapter recruitment link
  // ------------------------------------------------------------
  const RECRUITMENT_FORM_URL = "https://aiesec.org/";

  // ------------------------------------------------------------
  // CORE CONSTANTS & PHYSICS
  // ------------------------------------------------------------
  const GAME_DURATION = 60; // seconds
  const MAX_LIVES = 3;
  const LOGICAL_HEIGHT = 480;
  const GROUND_Y = 408;
  const WORLD_WIDTH = 4650;

  const GRAVITY = 1650;
  const JUMP_VELOCITY = -645;
  const MOVE_SPEED = 278;
  const ACCEL = 2300;
  const DECEL = 2500;
  const COYOTE_TIME = 0.11;
  const JUMP_BUFFER = 0.12;

  const PLAYER_W = 30;
  const PLAYER_H = 44;

  // ------------------------------------------------------------
  // THE 6 AIESEC WAY VALUES (Matching Official Honeycomb Visual)
  // ------------------------------------------------------------
  function hexBadgeSvg(fillColor, innerElements) {
    return `<svg viewBox="0 0 48 44" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="13,2 35,2 46,22 35,42 13,42 2,22" fill="${fillColor}" stroke="#0E1D34" stroke-width="2.6" stroke-linejoin="round"/>${innerElements}</svg>`;
  }

  const AIESEC_VALUES = [
    {
      id: "leadership",
      name: "Activating Leadership",
      shortName: "Leadership",
      color: "#037EF3",
      desc: "We lead by example and inspire leadership through action and responsibility.",
      svg: hexBadgeSvg(
        "#037EF3",
        `<path d="M18 33L20 12" stroke="#2D3748" stroke-width="2.8" stroke-linecap="round"/><path d="M20 12C25 10 30 14 35 12L33 23C28 25 23 21 19 23Z" fill="#F83D2D" stroke="#0E1D34" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 14C17 12 19 14 21 13L20 22C17 23 15 21 13 22Z" fill="#E02E20" stroke="#0E1D34" stroke-width="1.4" stroke-linejoin="round"/>`
      ),
      drawIcon(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        // Pole
        ctx.strokeStyle = "#1E293B";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r * 0.22, r * 0.56);
        ctx.lineTo(-r * 0.08, -r * 0.48);
        ctx.stroke();
        // Back fold flag
        ctx.fillStyle = "#D92B1E";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.52, -r * 0.4);
        ctx.lineTo(-r * 0.08, -r * 0.46);
        ctx.lineTo(-r * 0.14, 0);
        ctx.lineTo(-r * 0.54, -r * 0.02);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Main bright red waving flag
        ctx.fillStyle = "#FF3B2D";
        ctx.beginPath();
        ctx.moveTo(-r * 0.08, -r * 0.5);
        ctx.quadraticCurveTo(r * 0.24, -r * 0.58, r * 0.56, -r * 0.44);
        ctx.lineTo(r * 0.46, r * 0.06);
        ctx.quadraticCurveTo(r * 0.18, -r * 0.04, -r * 0.12, r * 0.04);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "integrity",
      name: "Demonstrating Integrity",
      shortName: "Integrity",
      color: "#FF7A00",
      desc: "We are consistent and transparent in our decisions and actions.",
      svg: hexBadgeSvg(
        "#FF7A00",
        `<polygon points="16,13 32,13 37,20 24,35 11,20" fill="#18D4E6" stroke="#0E1D34" stroke-width="1.6" stroke-linejoin="round"/><polygon points="19,13 29,13 31,20 24,34 17,20" fill="#5FEBF5" opacity="0.65"/><line x1="11" y1="20" x2="37" y2="20" stroke="#0D9AA8" stroke-width="1.4"/><circle cx="14" cy="11" r="1.6" fill="#FFE066"/><circle cx="34" cy="28" r="1.5" fill="#FFE066"/>`
      ),
      drawIcon(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#18D4E6";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.6;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-r * 0.36, -r * 0.42);
        ctx.lineTo(r * 0.36, -r * 0.42);
        ctx.lineTo(r * 0.56, -r * 0.1);
        ctx.lineTo(0, r * 0.56);
        ctx.lineTo(-r * 0.56, -r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Facet shine
        ctx.fillStyle = "#76F3FC";
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, -r * 0.42);
        ctx.lineTo(r * 0.2, -r * 0.42);
        ctx.lineTo(r * 0.24, -r * 0.1);
        ctx.lineTo(0, r * 0.52);
        ctx.lineTo(-r * 0.24, -r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#0D9AA8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.54, -r * 0.1);
        ctx.lineTo(r * 0.54, -r * 0.1);
        ctx.stroke();
        // Gold sparkles
        ctx.fillStyle = "#FFE566";
        ctx.beginPath();
        ctx.arc(-r * 0.44, -r * 0.46, 2.2, 0, Math.PI * 2);
        ctx.arc(r * 0.46, r * 0.28, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      id: "participation",
      name: "Enjoying Participation",
      shortName: "Participation",
      color: "#FFC82C",
      desc: "We create a dynamic, welcoming environment through active participation.",
      svg: hexBadgeSvg(
        "#FFC82C",
        `<path d="M16 25V16a1.5 1.5 0 0 1 3 0v6V12a1.5 1.5 0 0 1 3 0v9V11.5a1.5 1.5 0 0 1 3 0V21V13.5a1.5 1.5 0 0 1 3 0V23l2.5-2.5a1.6 1.6 0 0 1 2.2 2.2L28 31c-1.5 2-4 3-7 3-4 0-6-2.5-6-6v-3z" fill="#6D28D9" stroke="#0E1D34" stroke-width="1.4"/><path d="M18.5 25.5v-4.2a.9.9 0 0 1 1.8 0v3.2v-5a.9.9 0 0 1 1.8 0v4.8v-4.4a.9.9 0 0 1 1.8 0v4.5l1.2-1.2a1 1 0 0 1 1.4 1.4L24.2 29c-.8 1-2 1.5-3.4 1.5-2 0-3-1.2-3-3v-2z" fill="#FFE066" stroke="#0E1D34" stroke-width="1"/>`
      ),
      drawIcon(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        // Purple outer hand
        ctx.fillStyle = "#6D28D9";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-r * 0.36, -r * 0.1, r * 0.68, r * 0.62, 6);
        ctx.fill();
        ctx.stroke();
        // Fingers
        [
          [-0.32, -0.44, 0.13, 0.42],
          [-0.14, -0.56, 0.13, 0.52],
          [0.04, -0.52, 0.13, 0.48],
          [0.21, -0.38, 0.13, 0.36],
        ].forEach(([fx, fy, fw, fh]) => {
          ctx.beginPath();
          ctx.roundRect(r * fx, r * fy, r * fw, r * fh, 3);
          ctx.fill();
          ctx.stroke();
        });
        // Yellow inner high-five hand
        ctx.fillStyle = "#FFE066";
        ctx.beginPath();
        ctx.roundRect(-r * 0.22, r * 0.04, r * 0.42, r * 0.38, 4);
        ctx.fill();
        ctx.stroke();
        [-0.2, -0.07, 0.06].forEach((fx) => {
          ctx.beginPath();
          ctx.roundRect(r * fx, -r * 0.2, r * 0.09, r * 0.28, 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      },
    },
    {
      id: "diversity",
      name: "Living Diversity",
      shortName: "Diversity",
      color: "#00B8C9",
      desc: "We learn from different ways of life and celebrate every culture.",
      svg: hexBadgeSvg(
        "#00B8C9",
        `<path d="M24 34c-5.5-3.8-11-8.2-11-13.5 0-3.4 2.7-6 6-6 2.1 0 4 1.1 5 2.8 1-1.7 2.9-2.8 5-2.8 3.3 0 6 2.6 6 6 0 5.3-5.5 9.7-11 13.5z" fill="#FF7A00" stroke="#0E1D34" stroke-width="1.5"/><path d="M24 17.3c1-1.7 2.9-2.8 5-2.8 3.3 0 6 2.6 6 6 0 2.6-1.3 5-3.3 7.2L22 19.5Z" fill="#7552CC"/><path d="M18.5 22.5l6.5 6.5 5.5-5.5-6.5-6.5z" fill="#FFC82C" stroke="#0E1D34" stroke-width="1.1"/>`
      ),
      drawIcon(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        // Heart silhouette split into colorful diverse hand-tones
        ctx.beginPath();
        ctx.moveTo(0, r * 0.54);
        ctx.bezierCurveTo(-r * 0.68, r * 0.14, -r * 0.64, -r * 0.48, -r * 0.24, -r * 0.48);
        ctx.bezierCurveTo(-r * 0.06, -r * 0.48, 0, -r * 0.28, 0, -r * 0.28);
        ctx.bezierCurveTo(0, -r * 0.28, r * 0.06, -r * 0.48, r * 0.24, -r * 0.48);
        ctx.bezierCurveTo(r * 0.64, -r * 0.48, r * 0.68, r * 0.14, 0, r * 0.54);
        ctx.closePath();
        ctx.fillStyle = "#FF8C1A";
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#7552CC";
        ctx.fillRect(0, -r * 0.6, r * 0.7, r * 0.8);
        ctx.fillStyle = "#F85A40";
        ctx.fillRect(r * 0.15, -r * 0.5, r * 0.55, r * 0.45);
        ctx.fillStyle = "#FFC82C";
        ctx.beginPath();
        ctx.arc(-r * 0.05, r * 0.05, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "sustainability",
      name: "Acting Sustainably",
      shortName: "Sustainability",
      color: "#00C16E",
      desc: "We act in a way that is sustainable for our organization and society.",
      svg: hexBadgeSvg(
        "#00C16E",
        `<circle cx="25" cy="14" r="6.5" fill="#FFFFFF" stroke="#037EF3" stroke-width="2.2"/><path d="M25 11v3.2l2.2 1.2" stroke="#0E1D34" stroke-width="1.6" stroke-linecap="round"/><circle cx="17.5" cy="24.5" r="6.5" fill="#FFD028" stroke="#0E1D34" stroke-width="1.5"/><text x="17.5" y="27.5" text-anchor="middle" fill="#9A6B00" font-size="9" font-weight="900" font-family="Arial">$</text><path d="M35 19c-6 0-10 3.5-10 9.5 0 1 .2 1.8.5 2.4.6.4 1.5.6 2.5.6 5 0 8.5-4 8.5-10 0-.7-.2-1.5-1.5-2.5z" fill="#008C45" stroke="#0E1D34" stroke-width="1.4"/><path d="M25 31c2.5-2.8 5-5.2 8.5-7" stroke="#6BFF9B" stroke-width="1.3" stroke-linecap="round"/>`
      ),
      drawIcon(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        // Blue Clock (top)
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#037EF3";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(r * 0.05, -r * 0.34, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(r * 0.05, -r * 0.48);
        ctx.lineTo(r * 0.05, -r * 0.34);
        ctx.lineTo(r * 0.17, -r * 0.34);
        ctx.stroke();

        // Gold Coin (left-bottom)
        ctx.fillStyle = "#FFD028";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-r * 0.28, r * 0.14, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#9A6B00";
        ctx.font = "900 10px 'Lato', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", -r * 0.28, r * 0.16);

        // Eco Leaf (right-bottom)
        ctx.fillStyle = "#008744";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.56, -r * 0.04);
        ctx.quadraticCurveTo(r * 0.02, -r * 0.02, r * 0.06, r * 0.48);
        ctx.quadraticCurveTo(r * 0.54, r * 0.5, r * 0.56, -r * 0.04);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "excellence",
      name: "Striving for Excellence",
      shortName: "Excellence",
      color: "#464E54",
      desc: "We continuously improve through creativity and high-quality execution.",
      svg: hexBadgeSvg(
        "#464E54",
        `<path d="M16 12h16v6c0 4.8-3.4 8.5-8 8.5S16 22.8 16 18v-6z" fill="#FFD028" stroke="#0E1D34" stroke-width="1.5"/><path d="M16 14h-3.5c0 4 1.5 6.5 3.5 7M32 14h3.5c0 4-1.5 6.5-3.5 7" stroke="#FFD028" stroke-width="2" stroke-linecap="round"/><path d="M24 26.5v4.5M18 33h12l-1.5-2h-9z" fill="#FFD028" stroke="#0E1D34" stroke-width="1.4" stroke-linejoin="round"/>`
      ),
      drawIcon(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#FFD028";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 1.5;
        ctx.lineJoin = "round";
        // Trophy handles
        ctx.beginPath();
        ctx.arc(-r * 0.36, -r * 0.14, r * 0.18, Math.PI * 0.5, Math.PI * 1.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.36, -r * 0.14, r * 0.18, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        // Trophy cup
        ctx.beginPath();
        ctx.moveTo(-r * 0.36, -r * 0.42);
        ctx.lineTo(r * 0.36, -r * 0.42);
        ctx.lineTo(r * 0.28, r * 0.04);
        ctx.quadraticCurveTo(0, r * 0.26, -r * 0.28, r * 0.04);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Stem & base
        ctx.fillRect(-r * 0.08, r * 0.14, r * 0.16, r * 0.22);
        ctx.strokeRect(-r * 0.08, r * 0.14, r * 0.16, r * 0.22);
        ctx.fillRect(-r * 0.28, r * 0.36, r * 0.56, r * 0.14);
        ctx.strokeRect(-r * 0.28, r * 0.36, r * 0.56, r * 0.14);
        ctx.restore();
      },
    },
  ];

  // ------------------------------------------------------------
  // RETRO CHIPTUNE AUDIO SYNTHESIZER (Web Audio API)
  // ------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume();
        }
      } catch (_) {
        // Ignore audio context restrictions
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    tone(freqStart, freqEnd, duration, type = "square", gainVal = 0.08, delay = 0) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
        }
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {
        // Safe fallback
      }
    }

    playClick() {
      this.unlock();
      this.tone(520, 660, 0.055, "triangle", 0.07);
    }

    playJump() {
      this.unlock();
      this.tone(240, 590, 0.14, "square", 0.06);
    }

    playCoin() {
      this.unlock();
      this.tone(987.77, 987.77, 0.07, "square", 0.06, 0);
      this.tone(1318.51, 1318.51, 0.18, "square", 0.06, 0.07);
    }

    playBump() {
      this.unlock();
      this.tone(170, 95, 0.08, "triangle", 0.09);
    }

    playStomp() {
      this.unlock();
      this.tone(360, 120, 0.1, "square", 0.08);
      this.tone(520, 640, 0.08, "triangle", 0.06, 0.05);
    }

    playValue() {
      this.unlock();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.tone(n, n, 0.12, "square", 0.07, idx * 0.07);
      });
    }

    playHurt() {
      this.unlock();
      this.tone(280, 105, 0.22, "sawtooth", 0.08);
    }

    playWin() {
      this.unlock();
      const melody = [
        [523.25, 0.1, 0],
        [659.25, 0.1, 0.1],
        [783.99, 0.1, 0.2],
        [1046.5, 0.16, 0.3],
        [783.99, 0.1, 0.48],
        [1046.5, 0.38, 0.6],
      ];
      melody.forEach(([f, d, t]) => this.tone(f, f, d, "square", 0.07, t));
    }

    playLose() {
      this.unlock();
      const notes = [392.0, 369.99, 349.23, 293.66];
      notes.forEach((n, idx) => {
        this.tone(n, n * 0.96, 0.18, "sawtooth", 0.06, idx * 0.16);
      });
    }
  }

  const sfx = new SoundEngine();

  // ------------------------------------------------------------
  // DOM REFERENCES
  // ------------------------------------------------------------
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const hudEl = document.getElementById("hud");
  const heartsEl = document.getElementById("hearts-container");
  const timerPillEl = document.getElementById("timer-pill");
  const timerValEl = document.getElementById("timer-value");
  const valuesHudEl = document.getElementById("values-hud");
  const valuesCountEl = document.getElementById("values-count");
  const mobileControlsEl = document.getElementById("mobile-controls");

  const startScreenEl = document.getElementById("start-screen");
  const winScreenEl = document.getElementById("win-screen");
  const gameoverScreenEl = document.getElementById("gameover-screen");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  const collectToastEl = document.getElementById("collect-toast");
  const toastIconEl = document.getElementById("toast-icon");
  const toastNameEl = document.getElementById("toast-name");

  const btnPlay = document.getElementById("btn-play");
  const btnHowToPlay = document.getElementById("btn-how-to-play");
  const btnAiesecWay = document.getElementById("btn-aiesec-way");
  const btnOcBomba = document.getElementById("btn-oc-bomba");
  const btnSound = document.getElementById("btn-sound");
  const soundIconEl = document.getElementById("sound-icon");
  const btnHome = document.getElementById("btn-home");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnTryAgain = document.getElementById("btn-try-again");
  const btnApplyNow = document.getElementById("btn-apply-now");

  const winValuesShowcaseEl = document.getElementById("win-values-showcase");
  const loseValuesShowcaseEl = document.getElementById("lose-values-showcase");
  const winTimeLeftEl = document.getElementById("win-time-left");
  const winHeartsLeftEl = document.getElementById("win-hearts-left");
  const loseReasonEl = document.getElementById("lose-reason");
  const aiesecWayListEl = document.getElementById("aiesec-way-list");

  const ctrlLeft = document.getElementById("ctrl-left");
  const ctrlRight = document.getElementById("ctrl-right");
  const ctrlJump = document.getElementById("ctrl-jump");

  if (btnApplyNow) {
    btnApplyNow.href = RECRUITMENT_FORM_URL;
  }

  // ------------------------------------------------------------
  // BUILD STATIC HUD & MODAL ELEMENTS
  // ------------------------------------------------------------
  function buildHeartsDOM() {
    heartsEl.innerHTML = "";
    for (let i = 0; i < MAX_LIVES; i++) {
      const span = document.createElement("span");
      span.className = "heart-svg";
      span.innerHTML = `<svg viewBox="0 0 24 24" fill="#FF4B5C" stroke="#16243D" stroke-width="1.8"><path d="M12 21s-7.5-4.7-9.6-9.2C.9 8.6 2.7 4.8 6.4 4.5c2-.2 3.8.8 5.6 2.8 1.8-2 3.6-3 5.6-2.8 3.7.3 5.5 4.1 4 7.3C19.5 16.3 12 21 12 21z"/></svg>`;
      heartsEl.appendChild(span);
    }
  }

  function buildValuesHudDOM() {
    valuesHudEl.innerHTML = "";
    AIESEC_VALUES.forEach((val) => {
      const slot = document.createElement("div");
      slot.className = "hud-val-slot";
      slot.dataset.valueId = val.id;
      slot.title = val.name;
      slot.style.setProperty("--slot-color", val.color);
      slot.innerHTML = val.svg;
      valuesHudEl.appendChild(slot);
    });
  }

  function buildAiesecWayModalDOM() {
    aiesecWayListEl.innerHTML = "";
    AIESEC_VALUES.forEach((val) => {
      const item = document.createElement("div");
      item.className = "way-item";
      item.innerHTML = `
        <div class="way-icon-badge">${val.svg}</div>
        <div class="way-info">
          <h4>${val.name}</h4>
          <p>${val.desc}</p>
        </div>
      `;
      aiesecWayListEl.appendChild(item);
    });
  }

  buildHeartsDOM();
  buildValuesHudDOM();
  buildAiesecWayModalDOM();

  // ------------------------------------------------------------
  // LEVEL DEFINITION (One cohesive, well-paced Mario x AIESEC level)
  // ------------------------------------------------------------
  function createLevelData() {
    // Solid ground chunks (y = GROUND_Y, h = 72)
    const groundSegments = [
      { x: 0, w: 960 },
      { x: 1050, w: 670 },
      { x: 1815, w: 920 },
      { x: 2840, w: 270 },
      { x: 3210, w: 130 },
      { x: 3435, w: 1215 },
    ];

    const solids = groundSegments.map((g) => ({
      x: g.x,
      y: GROUND_Y,
      w: g.w,
      h: LOGICAL_HEIGHT - GROUND_Y + 40,
      kind: "ground",
    }));

    // Platforms, brick rows, mystery blocks, pipes, and finale staircase
    const structures = [
      // Zone 1: Activating Leadership
      { x: 270, y: 294, w: 34, h: 34, kind: "question", hit: false },
      { x: 304, y: 294, w: 34, h: 34, kind: "brick" },
      { x: 430, y: 328, w: 96, h: 28, kind: "brick" },
      { x: 528, y: 276, w: 112, h: 28, kind: "brick" },

      // Zone 2: Demonstrating Integrity
      { x: 830, y: GROUND_Y - 66, w: 56, h: 66, kind: "pipe" },
      { x: 1110, y: GROUND_Y - 76, w: 56, h: 76, kind: "pipe" },
      { x: 1190, y: 326, w: 64, h: 26, kind: "brick" },
      { x: 1225, y: 254, w: 128, h: 28, kind: "brick" },
      { x: 1392, y: 232, w: 34, h: 34, kind: "question", hit: false }, // bonus beside bridge

      // Zone 3: Enjoying Participation
      { x: 1530, y: 294, w: 34, h: 34, kind: "question", hit: false },
      { x: 1564, y: 294, w: 34, h: 34, kind: "brick" },
      { x: 1598, y: 294, w: 34, h: 34, kind: "question", hit: false },
      { x: 1845, y: 320, w: 112, h: 26, kind: "cloudPlatform" },
      { x: 1920, y: 242, w: 128, h: 26, kind: "cloudPlatform" },
      { x: 2070, y: 294, w: 34, h: 34, kind: "question", hit: false },

      // Zone 4: Living Diversity
      { x: 2210, y: 326, w: 96, h: 26, kind: "brick" },
      { x: 2335, y: 266, w: 128, h: 26, kind: "cloudPlatform" },
      { x: 2450, y: 324, w: 68, h: 26, kind: "brick" },
      { x: 2500, y: 244, w: 132, h: 28, kind: "brick" },
      { x: 2755, y: 315, w: 64, h: 24, kind: "cloudPlatform" },

      // Zone 5: Acting Sustainably
      { x: 2980, y: GROUND_Y - 72, w: 56, h: 72, kind: "pipe" },
      { x: 3112, y: 300, w: 96, h: 24, kind: "cloudPlatform" },
      { x: 3245, y: GROUND_Y - 86, w: 56, h: 86, kind: "pipe" },

      // Zone 6: Striving for Excellence
      { x: 3648, y: 322, w: 96, h: 28, kind: "brick" },
      { x: 3679, y: 214, w: 34, h: 34, kind: "question", hit: false },
      { x: 3765, y: 246, w: 116, h: 28, kind: "brick" },

      // Classic Mario Staircase to the AIESEC Flagpole
      { x: 3980, y: GROUND_Y - 34, w: 36, h: 34, kind: "stone" },
      { x: 4016, y: GROUND_Y - 68, w: 36, h: 68, kind: "stone" },
      { x: 4052, y: GROUND_Y - 102, w: 36, h: 102, kind: "stone" },
      { x: 4088, y: GROUND_Y - 136, w: 36, h: 136, kind: "stone" },
    ];

    structures.forEach((s) => solids.push({ ...s, bounceY: 0 }));

    // The 6 AIESEC Way Collectible Values (one in each zone, all clearly visible!)
    const values = [
      { valueIndex: 0, x: 584, y: 230, collected: false }, // Activating Leadership
      { valueIndex: 1, x: 1289, y: 212, collected: false }, // Demonstrating Integrity
      { valueIndex: 2, x: 1984, y: 196, collected: false }, // Enjoying Participation
      { valueIndex: 3, x: 2566, y: 198, collected: false }, // Living Diversity
      { valueIndex: 4, x: 3273, y: 254, collected: false }, // Acting Sustainably
      { valueIndex: 5, x: 3823, y: 204, collected: false }, // Striving for Excellence
    ];

    // Bonus AIESEC coins / stars (for extra Mario joy & path guidance!)
    const coins = [
      { x: 287, y: 250 },
      { x: 321, y: 250 },
      { x: 985, y: 315 },
      { x: 1018, y: 315 },
      { x: 1745, y: 315 },
      { x: 1782, y: 315 },
      { x: 2380, y: 224 },
      { x: 2418, y: 224 },
      { x: 3145, y: 258 },
      { x: 3178, y: 258 },
      { x: 3998, y: 330 },
      { x: 4034, y: 296 },
      { x: 4070, y: 262 },
      { x: 4106, y: 228 },
    ].map((c) => ({ ...c, collected: false }));

    // Enemies ("Doubt Critters" = stompable; "Spike Shells" = jump over!)
    const enemies = [
      { x: 690, y: GROUND_Y - 30, w: 32, h: 30, vx: -62, minX: 620, maxX: 815, kind: "blob", alive: true, squashTimer: 0 },
      { x: 1320, y: GROUND_Y - 30, w: 32, h: 30, vx: -72, minX: 1180, maxX: 1450, kind: "blob", alive: true, squashTimer: 0 },
      { x: 1550, y: GROUND_Y - 30, w: 32, h: 30, vx: 68, minX: 1460, maxX: 1700, kind: "blob", alive: true, squashTimer: 0 },
      { x: 1960, y: GROUND_Y - 30, w: 32, h: 30, vx: -78, minX: 1840, maxX: 2120, kind: "spiky", alive: true, squashTimer: 0 },
      { x: 2310, y: GROUND_Y - 30, w: 32, h: 30, vx: 72, minX: 2200, maxX: 2440, kind: "blob", alive: true, squashTimer: 0 },
      { x: 2560, y: GROUND_Y - 30, w: 32, h: 30, vx: -75, minX: 2480, maxX: 2715, kind: "blob", alive: true, squashTimer: 0 },
      { x: 2900, y: GROUND_Y - 30, w: 32, h: 30, vx: -60, minX: 2850, maxX: 2968, kind: "blob", alive: true, squashTimer: 0 },
      { x: 3810, y: GROUND_Y - 30, w: 32, h: 30, vx: -84, minX: 3670, maxX: 3960, kind: "spiky", alive: true, squashTimer: 0 },
    ];

    // Static ground spikes
    const spikes = [
      { x: 3545, y: GROUND_Y - 18, w: 48, h: 18 },
    ];

    // Decorative clouds (s7ab)
    const clouds = [];
    for (let x = 70; x < WORLD_WIDTH; x += 250) {
      clouds.push({
        x: x + ((x * 17) % 60),
        y: 44 + ((x * 29) % 105),
        scale: 0.8 + ((x * 7) % 5) * 0.11,
        speed: 8 + ((x * 3) % 10),
      });
    }

    // Distant hills
    const hills = [];
    for (let x = 40; x < WORLD_WIDTH; x += 390) {
      hills.push({
        x,
        w: 190 + ((x * 13) % 90),
        h: 70 + ((x * 7) % 45),
      });
    }

    return {
      solids,
      groundSegments,
      values,
      coins,
      enemies,
      spikes,
      clouds,
      hills,
      flagpole: { x: 4235, baseY: GROUND_Y, height: 270, flagProgress: 0 },
      castle: { x: 4345, y: GROUND_Y - 178, w: 174, h: 178 },
    };
  }

  // ------------------------------------------------------------
  // GAME STATE
  // ------------------------------------------------------------
  let gameState = "START"; // START | PLAYING | VICTORY_ANIM | WIN | GAMEOVER
  let level = createLevelData();
  let timeLeft = GAME_DURATION;
  let lives = MAX_LIVES;
  let collectedValues = new Set();
  let particles = [];
  let floatingTexts = [];
  let confettiPieces = [];
  let toastTimeout = null;
  let victoryTimer = 0;

  // Player state
  const player = {
    x: 90,
    y: GROUND_Y - PLAYER_H,
    vx: 0,
    vy: 0,
    w: PLAYER_W,
    h: PLAYER_H,
    facing: 1,
    onGround: true,
    coyoteTimer: 0,
    jumpBuffer: 0,
    invulnTimer: 0,
    walkCycle: 0,
    safeX: 90,
    safeY: GROUND_Y - PLAYER_H,
  };

  let cameraX = 0;
  let viewWidth = 800;
  let viewHeight = LOGICAL_HEIGHT;
  let renderScale = 1;
  let worldOffsetY = 0;
  let dpr = 1;
  let worldTime = 0;

  // Input state
  const input = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpJustPressed: false,
  };
  const keyDownSet = new Set();

  // ------------------------------------------------------------
  // CANVAS RESIZE & RESPONSIVE CAMERA SCALING
  // ------------------------------------------------------------
  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(300, rect.width);
    const cssH = Math.max(260, rect.height);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    // Ensure portrait mobile phones still see >= 470 logical units horizontally
    renderScale = Math.min(cssH / LOGICAL_HEIGHT, cssW / 470);
    viewWidth = cssW / renderScale;
    viewHeight = cssH / renderScale;
    worldOffsetY = Math.max(0, viewHeight - LOGICAL_HEIGHT);

    confettiCanvas.width = Math.round(cssW * dpr);
    confettiCanvas.height = Math.round(cssH * dpr);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // ------------------------------------------------------------
  // UI UPDATES (HUD & SCREENS)
  // ------------------------------------------------------------
  function syncHeartsHUD() {
    const nodes = heartsEl.children;
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle("lost", i >= lives);
    }
  }

  function syncValuesHUD(newlyCollectedId = null) {
    const slots = valuesHudEl.children;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const id = slot.dataset.valueId;
      const isCollected = collectedValues.has(id);
      slot.classList.toggle("collected", isCollected);
      if (id === newlyCollectedId) {
        slot.style.animation = "none";
        void slot.offsetWidth;
        slot.style.animation = "";
      }
    }
    valuesCountEl.textContent = `${collectedValues.size}/6`;
  }

  function syncTimerHUD() {
    const secs = Math.max(0, Math.ceil(timeLeft));
    timerValEl.textContent = String(secs);
    timerPillEl.classList.toggle("urgent", secs <= 10 && gameState === "PLAYING");
  }

  function showValueToast(val) {
    toastIconEl.innerHTML = val.svg;
    toastNameEl.textContent = val.name;
    collectToastEl.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      collectToastEl.classList.add("hidden");
    }, 1900);
  }

  function renderEndValuesShowcase(container) {
    container.innerHTML = "";
    AIESEC_VALUES.forEach((val) => {
      const pill = document.createElement("div");
      const hasIt = collectedValues.has(val.id);
      pill.className = `end-val-pill${hasIt ? "" : " missing"}`;
      pill.title = val.name + (hasIt ? " (Collected)" : " (Missed)");
      pill.innerHTML = val.svg;
      container.appendChild(pill);
    });
  }

  function setScreenMode(mode) {
    gameState = mode;
    const isPlayingOrAnim = mode === "PLAYING" || mode === "VICTORY_ANIM";
    hudEl.classList.toggle("hidden", !isPlayingOrAnim);
    mobileControlsEl.classList.toggle("hidden", !isPlayingOrAnim);
    startScreenEl.classList.toggle("hidden", mode !== "START");
    winScreenEl.classList.toggle("hidden", mode !== "WIN");
    gameoverScreenEl.classList.toggle("hidden", mode !== "GAMEOVER");

    if (mode !== "PLAYING") {
      clearInputs();
    }
  }

  // ------------------------------------------------------------
  // START / RESET / END FLOWS
  // ------------------------------------------------------------
  function startNewRun() {
    sfx.unlock();
    level = createLevelData();
    timeLeft = GAME_DURATION;
    lives = MAX_LIVES;
    collectedValues.clear();
    particles = [];
    floatingTexts = [];
    confettiPieces = [];
    victoryTimer = 0;

    player.x = 90;
    player.y = GROUND_Y - PLAYER_H;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
    player.invulnTimer = 0;
    player.walkCycle = 0;
    player.safeX = 90;
    player.safeY = GROUND_Y - PLAYER_H;

    cameraX = 0;
    collectToastEl.classList.add("hidden");

    syncHeartsHUD();
    syncValuesHUD();
    syncTimerHUD();
    closeAllModals();
    setScreenMode("PLAYING");
  }

  function triggerWinScreen() {
    setScreenMode("WIN");
    winTimeLeftEl.textContent = `${Math.max(0, Math.ceil(timeLeft))}s`;
    winHeartsLeftEl.textContent = `${lives} / ${MAX_LIVES}`;
    renderEndValuesShowcase(winValuesShowcaseEl);
    spawnConfettiBurst();
  }

  function triggerGameOver(reasonText) {
    sfx.playLose();
    loseReasonEl.textContent = reasonText;
    renderEndValuesShowcase(loseValuesShowcaseEl);
    setScreenMode("GAMEOVER");
  }

  function returnToHome() {
    sfx.playClick();
    collectToastEl.classList.add("hidden");
    closeAllModals();
    setScreenMode("START");
  }

  // ------------------------------------------------------------
  // MODALS & BUTTON WIRING
  // ------------------------------------------------------------
  function openModal(id) {
    sfx.playClick();
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    sfx.playClick();
    document.getElementById(id).classList.add("hidden");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.add("hidden"));
  }

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  btnPlay.addEventListener("click", () => {
    sfx.playClick();
    startNewRun();
  });
  btnHowToPlay.addEventListener("click", () => openModal("modal-how-to-play"));
  btnAiesecWay.addEventListener("click", () => openModal("modal-aiesec-way"));
  btnOcBomba.addEventListener("click", () => openModal("modal-oc-bomba"));
  btnHome.addEventListener("click", returnToHome);
  btnPlayAgain.addEventListener("click", () => {
    sfx.playClick();
    startNewRun();
  });
  btnTryAgain.addEventListener("click", () => {
    sfx.playClick();
    startNewRun();
  });
  btnSound.addEventListener("click", () => {
    sfx.unlock();
    const muted = sfx.toggleMute();
    soundIconEl.textContent = muted ? "🔇" : "🔊";
    if (!muted) sfx.playClick();
  });

  // ------------------------------------------------------------
  // KEYBOARD & MULTI-TOUCH MOBILE CONTROLS
  // ------------------------------------------------------------
  function clearInputs() {
    keyDownSet.clear();
    input.left = false;
    input.right = false;
    input.jumpHeld = false;
    input.jumpJustPressed = false;
    [ctrlLeft, ctrlRight, ctrlJump].forEach((btn) => btn.classList.remove("pressed"));
  }

  function updateKeyboardFlags() {
    const leftPressed = keyDownSet.has("ArrowLeft") || keyDownSet.has("KeyA");
    const rightPressed = keyDownSet.has("ArrowRight") || keyDownSet.has("KeyD");
    const jumpPressed =
      keyDownSet.has("Space") || keyDownSet.has("ArrowUp") || keyDownSet.has("KeyW");
    input.left = leftPressed || pointerSets.left.size > 0;
    input.right = rightPressed || pointerSets.right.size > 0;
    input.jumpHeld = jumpPressed || pointerSets.jump.size > 0;
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
      if (gameState === "PLAYING") e.preventDefault();
    }
    if (gameState !== "PLAYING") return;

    const wasJump =
      keyDownSet.has("Space") || keyDownSet.has("ArrowUp") || keyDownSet.has("KeyW");
    keyDownSet.add(e.code);

    const isJumpKey = e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW";
    if (isJumpKey && !wasJump) {
      input.jumpJustPressed = true;
    }
    updateKeyboardFlags();
  });

  window.addEventListener("keyup", (e) => {
    keyDownSet.delete(e.code);
    updateKeyboardFlags();
  });

  window.addEventListener("blur", clearInputs);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInputs();
  });

  // Multi-touch pointer bindings for < > JUMP
  const pointerSets = {
    left: new Set(),
    right: new Set(),
    jump: new Set(),
  };

  function bindControlButton(btn, keyName) {
    const release = (e) => {
      pointerSets[keyName].delete(e.pointerId);
      if (pointerSets[keyName].size === 0) {
        btn.classList.remove("pressed");
      }
      updateKeyboardFlags();
    };

    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sfx.unlock();
      if (btn.setPointerCapture) {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      const hadAny = pointerSets[keyName].size > 0;
      pointerSets[keyName].add(e.pointerId);
      btn.classList.add("pressed");
      if (keyName === "jump" && !hadAny) {
        input.jumpJustPressed = true;
      }
      updateKeyboardFlags();
    });

    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", release);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  bindControlButton(ctrlLeft, "left");
  bindControlButton(ctrlRight, "right");
  bindControlButton(ctrlJump, "jump");

  // ------------------------------------------------------------
  // PARTICLES & FLOATING TEXTS
  // ------------------------------------------------------------
  function spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 70 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 4 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  function spawnFloatingText(x, y, text, color = "#FFFFFF") {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.95,
    });
  }

  function spawnConfettiBurst() {
    const colors = [
      "#037EF3",
      "#FFC845",
      "#00C16E",
      "#F85A40",
      "#7552CC",
      "#0CB9C1",
      "#FFFFFF",
    ];
    confettiPieces = [];
    const w = confettiCanvas.width / dpr;
    const h = confettiCanvas.height / dpr;
    for (let i = 0; i < 110; i++) {
      confettiPieces.push({
        x: Math.random() * w,
        y: -Math.random() * h,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 90,
        vy: 110 + Math.random() * 170,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        color: colors[i % colors.length],
      });
    }
  }

  // ------------------------------------------------------------
  // PHYSICS & COLLISIONS
  // ------------------------------------------------------------
  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function hurtPlayer(knockDir = -1) {
    if (player.invulnTimer > 0 || gameState !== "PLAYING") return;
    lives -= 1;
    syncHeartsHUD();
    sfx.playHurt();
    spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#FF4B5C", 14);

    if (lives <= 0) {
      triggerGameOver("You ran out of hearts!");
      return;
    }

    player.invulnTimer = 1.5;
    player.vy = -340;
    player.vx = knockDir * 190;
  }

  function updatePlaying(dt) {
    // 1. Timer countdown
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      syncTimerHUD();
      triggerGameOver("Time's up! The 60s clock hit zero.");
      return;
    }
    syncTimerHUD();

    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    // 2. Horizontal movement
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    if (moveDir !== 0) {
      player.facing = moveDir;
      player.vx += moveDir * ACCEL * dt;
      if (player.vx > MOVE_SPEED) player.vx = MOVE_SPEED;
      if (player.vx < -MOVE_SPEED) player.vx = -MOVE_SPEED;
    } else {
      const decelStep = DECEL * dt;
      if (Math.abs(player.vx) <= decelStep) {
        player.vx = 0;
      } else {
        player.vx -= Math.sign(player.vx) * decelStep;
      }
    }

    // 3. Coyote time & Jump buffer
    if (player.onGround) {
      player.coyoteTimer = COYOTE_TIME;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpJustPressed) {
      player.jumpBuffer = JUMP_BUFFER;
      input.jumpJustPressed = false;
    } else {
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    }

    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.vy = JUMP_VELOCITY;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      sfx.playJump();
      spawnBurst(player.x + player.w / 2, player.y + player.h, "#FFFFFF", 5);
    }

    // Variable jump height (framerate-independent extra gravity when jump released early)
    const extraGravity = !input.jumpHeld && player.vy < 0 ? GRAVITY * 1.15 : 0;

    // Gravity
    player.vy = Math.min(920, player.vy + (GRAVITY + extraGravity) * dt);

    // 4. Move X & resolve solid X collisions
    player.x += player.vx * dt;
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    }
    if (player.x + player.w > WORLD_WIDTH) {
      player.x = WORLD_WIDTH - player.w;
      player.vx = 0;
    }

    for (const s of level.solids) {
      if (rectsOverlap(player, s)) {
        if (player.vx > 0) {
          player.x = s.x - player.w;
          player.vx = 0;
        } else if (player.vx < 0) {
          player.x = s.x + s.w;
          player.vx = 0;
        }
      }
    }

    // 5. Move Y & resolve solid Y collisions
    const prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    player.onGround = false;

    for (const s of level.solids) {
      if (s.bounceY < 0) {
        s.bounceY = Math.min(0, s.bounceY + 95 * dt);
      }
      if (rectsOverlap(player, s)) {
        if (player.vy > 0) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;

          // Record safe respawn spot when on solid ground away from pit edges
          if (s.kind === "ground" && player.x > s.x + 24 && player.x + player.w < s.x + s.w - 24) {
            player.safeX = player.x;
            player.safeY = s.y - PLAYER_H;
          }
        } else if (player.vy < 0) {
          player.y = s.y + s.h;
          player.vy = 40;

          if (s.kind === "question" && !s.hit) {
            s.hit = true;
            s.bounceY = -10;
            sfx.playCoin();
            spawnBurst(s.x + s.w / 2, s.y - 8, "#FFC845", 12);
            spawnFloatingText(s.x + s.w / 2, s.y - 14, "+100", "#FFC845");
          } else if (s.kind === "brick" || s.kind === "question") {
            s.bounceY = -6;
            sfx.playBump();
          }
        }
      }
    }

    if (player.onGround && Math.abs(player.vx) > 20) {
      player.walkCycle += dt * 11;
    } else if (player.onGround) {
      player.walkCycle = 0;
    }

    // 6. Pit fall check
    if (player.y > LOGICAL_HEIGHT + 36) {
      lives -= 1;
      syncHeartsHUD();
      sfx.playHurt();
      if (lives <= 0) {
        triggerGameOver("You fell and lost your last heart!");
        return;
      }
      player.x = player.safeX;
      player.y = player.safeY - 12;
      player.vx = 0;
      player.vy = 0;
      player.invulnTimer = 1.6;
      spawnFloatingText(player.x + player.w / 2, player.y - 10, "-1 HEART", "#FF6B7B");
    }

    // 7. Collect the 6 AIESEC Way Values
    for (const item of level.values) {
      if (item.collected) continue;
      const val = AIESEC_VALUES[item.valueIndex];
      const dx = player.x + player.w / 2 - item.x;
      const dy = player.y + player.h / 2 - item.y;
      if (dx * dx + dy * dy <= 34 * 34) {
        item.collected = true;
        collectedValues.add(val.id);
        sfx.playValue();
        syncValuesHUD(val.id);
        showValueToast(val);
        spawnBurst(item.x, item.y, val.color, 20);
        spawnFloatingText(item.x, item.y - 22, val.shortName.toUpperCase() + "!", val.color);
      }
    }

    // 8. Collect bonus coins
    for (const coin of level.coins) {
      if (coin.collected) continue;
      const dx = player.x + player.w / 2 - coin.x;
      const dy = player.y + player.h / 2 - coin.y;
      if (dx * dx + dy * dy <= 24 * 24) {
        coin.collected = true;
        sfx.playCoin();
        spawnBurst(coin.x, coin.y, "#FFC845", 8);
      }
    }

    // 9. Update & collide enemies
    const playerHitbox = {
      x: player.x + 3,
      y: player.y + 3,
      w: player.w - 6,
      h: player.h - 4,
    };

    for (const enemy of level.enemies) {
      if (!enemy.alive) {
        if (enemy.squashTimer > 0) enemy.squashTimer -= dt;
        continue;
      }

      enemy.x += enemy.vx * dt;
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.vx);
      } else if (enemy.x + enemy.w >= enemy.maxX) {
        enemy.x = enemy.maxX - enemy.w;
        enemy.vx = -Math.abs(enemy.vx);
      }

      const eBox = { x: enemy.x + 2, y: enemy.y + 2, w: enemy.w - 4, h: enemy.h - 2 };
      if (rectsOverlap(playerHitbox, eBox)) {
        const isStomp =
          enemy.kind === "blob" &&
          player.vy > 0 &&
          prevBottom <= enemy.y + enemy.h * 0.52;

        if (isStomp) {
          enemy.alive = false;
          enemy.squashTimer = 0.35;
          player.vy = -425;
          sfx.playStomp();
          spawnBurst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#FFE066", 12);
          spawnFloatingText(enemy.x + enemy.w / 2, enemy.y - 10, "NICE!", "#FFFFFF");
        } else {
          const knock = player.x + player.w / 2 < enemy.x + enemy.w / 2 ? -1 : 1;
          hurtPlayer(knock);
        }
      }
    }

    // 10. Static spikes check
    for (const sp of level.spikes) {
      const spBox = { x: sp.x + 4, y: sp.y + 4, w: sp.w - 8, h: sp.h - 4 };
      if (rectsOverlap(playerHitbox, spBox)) {
        const knock = player.x + player.w / 2 < sp.x + sp.w / 2 ? -1 : 1;
        hurtPlayer(knock);
      }
    }

    // 11. Check Flagpole / Castle Reach (End Condition)
    if (player.x + player.w >= level.flagpole.x - 4) {
      if (collectedValues.size === AIESEC_VALUES.length) {
        // CASE 1: Collected all 6 values + reached the AIESEC Flag/Castle!
        sfx.playWin();
        victoryTimer = 0;
        player.vx = 0;
        player.vy = 0;
        setScreenMode("VICTORY_ANIM");
        spawnBurst(level.flagpole.x, level.flagpole.baseY - 180, "#FFC845", 26);
        spawnBurst(level.flagpole.x + 30, level.flagpole.baseY - 140, "#037EF3", 24);
      } else {
        // CASE 2: Reached the end missing one or more values -> Game Over!
        const missing = AIESEC_VALUES.length - collectedValues.size;
        triggerGameOver(
          `You reached the AIESEC Castle, but missed ${missing} value${missing > 1 ? "s" : ""}!`
        );
      }
    }

    // 12. Smooth camera follow
    const targetCam = player.x - viewWidth * 0.34;
    const clampedTarget = Math.max(0, Math.min(WORLD_WIDTH - viewWidth, targetCam));
    cameraX += (clampedTarget - cameraX) * Math.min(1, dt * 8.5);
  }

  function updateVictoryAnim(dt) {
    victoryTimer += dt;
    level.flagpole.flagProgress = Math.min(1, victoryTimer / 0.75);
    player.facing = 1;

    if (player.y < GROUND_Y - PLAYER_H) {
      player.y = Math.min(GROUND_Y - PLAYER_H, player.y + 360 * dt);
    } else {
      player.x = Math.min(level.castle.x + 68, player.x + 170 * dt);
      player.walkCycle += dt * 12;
    }

    const targetCam = Math.max(0, WORLD_WIDTH - viewWidth);
    cameraX += (targetCam - cameraX) * Math.min(1, dt * 5);

    if (victoryTimer >= 1.35) {
      triggerWinScreen();
    }
  }

  function updateEffects(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 520 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 42 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    for (const c of level.clouds) {
      c.x -= c.speed * dt;
      if (c.x < -140) c.x = WORLD_WIDTH + 90;
    }

    if (gameState === "WIN") {
      const w = confettiCanvas.width / dpr;
      const h = confettiCanvas.height / dpr;
      for (const p of confettiPieces) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        if (p.y > h + 20) {
          p.y = -14;
          p.x = Math.random() * w;
        }
      }
    }
  }

  // ------------------------------------------------------------
  // CANVAS 2D RENDERING (SUPER MARIO x AIESEC STYLE)
  // ------------------------------------------------------------
  function drawSkyAndBackground() {
    const grad = ctx.createLinearGradient(0, -worldOffsetY, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, "#037EF3");
    grad.addColorStop(0.65, "#3FA7FF");
    grad.addColorStop(1, "#8AD0FF");
    ctx.fillStyle = grad;
    ctx.fillRect(0, -worldOffsetY, viewWidth, viewHeight + 40);

    // Subtle decorative sun / AIESEC glow top-right
    ctx.save();
    const sunX = viewWidth - 85;
    const sunY = -worldOffsetY + 72;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 80);
    sunGlow.addColorStop(0, "rgba(255, 232, 130, 0.9)");
    sunGlow.addColorStop(0.45, "rgba(255, 210, 90, 0.3)");
    sunGlow.addColorStop(1, "rgba(255, 210, 90, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant Mario-style rolling hills (parallax 0.35x)
    for (const hill of level.hills) {
      const hx = hill.x - cameraX * 0.35;
      if (hx + hill.w < -40 || hx > viewWidth + 40) continue;
      ctx.save();
      ctx.fillStyle = "#1472C4";
      ctx.beginPath();
      ctx.moveTo(hx, GROUND_Y);
      ctx.quadraticCurveTo(hx + hill.w * 0.5, GROUND_Y - hill.h * 2, hx + hill.w, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Lighter front hill highlight
      ctx.fillStyle = "#00A76D";
      ctx.beginPath();
      ctx.moveTo(hx + 22, GROUND_Y);
      ctx.quadraticCurveTo(hx + hill.w * 0.54, GROUND_Y - hill.h * 1.4, hx + hill.w - 10, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Fluffy Mario clouds (s7ab) (parallax 0.6x)
    for (const c of level.clouds) {
      const cx = c.x - cameraX * 0.6;
      if (cx < -130 || cx > viewWidth + 130) continue;
      const skySpan = worldOffsetY * 0.55;
      const cy = c.y - ((c.x % 2 === 0 ? 0.65 : 0.25) * skySpan);
      drawCloud(cx, cy, c.scale);
    }

    // Eco water shimmer inside gaps
    for (let i = 0; i < level.groundSegments.length - 1; i++) {
      const gapStart = level.groundSegments[i].x + level.groundSegments[i].w;
      const gapEnd = level.groundSegments[i + 1].x;
      const gx = gapStart - cameraX;
      const gw = gapEnd - gapStart;
      if (gx + gw < -10 || gx > viewWidth + 10) continue;

      ctx.fillStyle = "#005AA7";
      ctx.fillRect(gx, GROUND_Y + 26, gw, LOGICAL_HEIGHT - GROUND_Y + 20);
      ctx.fillStyle = "#4ED4FF";
      ctx.fillRect(gx, GROUND_Y + 26, gw, 5);
    }
  }

  function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const puffs = [
      [0, 12, 16],
      [18, 2, 21],
      [42, 4, 18],
      [58, 13, 14],
    ];

    // Stroke outer silhouettes first, then fill solid white so there are zero internal seam lines
    ctx.fillStyle = "#195294";
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr + 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(-1, 10, 60, 20);

    ctx.fillStyle = "#FFFFFF";
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(0, 10, 58, 17);

    // Cute retro Mario cloud eyes
    ctx.fillStyle = "#195294";
    ctx.fillRect(19, 4, 3, 7);
    ctx.fillRect(31, 4, 3, 7);
    ctx.restore();
  }

  function drawWorldSolids() {
    for (const s of level.solids) {
      const sx = s.x - cameraX;
      if (sx + s.w < -20 || sx > viewWidth + 20) continue;
      const sy = s.y + (s.bounceY || 0);

      if (s.kind === "ground") {
        // Warm Mario brick dirt + crisp AIESEC eco-green grass cap
        ctx.fillStyle = "#C9652B";
        ctx.fillRect(sx, sy, s.w, s.h);

        // Brick mortar pattern
        ctx.strokeStyle = "#8C3C12";
        ctx.lineWidth = 2;
        const tileW = 36;
        const tileH = 24;
        for (let ty = sy + 18; ty < LOGICAL_HEIGHT; ty += tileH) {
          ctx.beginPath();
          ctx.moveTo(sx, ty);
          ctx.lineTo(sx + s.w, ty);
          ctx.stroke();
          const rowOffset = Math.floor((ty - sy) / tileH) % 2 === 0 ? 0 : tileW / 2;
          for (let tx = sx + rowOffset; tx < sx + s.w; tx += tileW) {
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx, Math.min(LOGICAL_HEIGHT, ty + tileH));
            ctx.stroke();
          }
        }

        // Lush green top turf
        ctx.fillStyle = "#00C16E";
        ctx.fillRect(sx, sy, s.w, 16);
        ctx.fillStyle = "#36E394";
        ctx.fillRect(sx, sy, s.w, 5);
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx, sy, s.w, s.h);
      } else if (s.kind === "brick") {
        ctx.fillStyle = "#DC6B2E";
        ctx.fillRect(sx, sy, s.w, s.h);
        ctx.fillStyle = "#F08B4D";
        ctx.fillRect(sx + 2, sy + 2, s.w - 4, 5);
        ctx.strokeStyle = "#7D300B";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + s.h / 2);
        ctx.lineTo(sx + s.w, sy + s.h / 2);
        for (let bx = sx + 32; bx < sx + s.w; bx += 32) {
          ctx.moveTo(bx, sy);
          ctx.lineTo(bx, sy + s.h);
        }
        ctx.stroke();
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx, sy, s.w, s.h);
      } else if (s.kind === "question") {
        ctx.fillStyle = s.hit ? "#9A8459" : "#FFC845";
        ctx.fillRect(sx, sy, s.w, s.h);
        if (!s.hit) {
          ctx.fillStyle = "#FFE694";
          ctx.fillRect(sx + 3, sy + 3, s.w - 6, 5);
        }
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx, sy, s.w, s.h);

        ctx.fillStyle = s.hit ? "#544830" : "#0E1D34";
        ctx.font = "900 18px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(s.hit ? "•" : "?", sx + s.w / 2, sy + s.h / 2 + 2);
      } else if (s.kind === "pipe") {
        const rimH = 18;
        // Pipe body
        ctx.fillStyle = "#00B667";
        ctx.fillRect(sx + 4, sy + rimH, s.w - 8, s.h - rimH);
        ctx.fillStyle = "#4EE8A2";
        ctx.fillRect(sx + 10, sy + rimH, 9, s.h - rimH);
        ctx.fillStyle = "#008247";
        ctx.fillRect(sx + s.w - 13, sy + rimH, 9, s.h - rimH);
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx + 4, sy + rimH, s.w - 8, s.h - rimH);

        // Pipe rim collar
        ctx.fillStyle = "#00C872";
        ctx.fillRect(sx, sy, s.w, rimH);
        ctx.fillStyle = "#5CF0AD";
        ctx.fillRect(sx + 6, sy + 2, 11, rimH - 4);
        ctx.strokeRect(sx, sy, s.w, rimH);
      } else if (s.kind === "cloudPlatform") {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#037EF3";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(sx, sy, s.w, s.h, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#D4ECFF";
        ctx.fillRect(sx + 10, sy + s.h - 7, s.w - 20, 4);
      } else if (s.kind === "stone") {
        ctx.fillStyle = "#2A8CE8";
        ctx.fillRect(sx, sy, s.w, s.h);
        ctx.fillStyle = "#70BAFF";
        ctx.fillRect(sx + 2, sy + 2, s.w - 4, 5);
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx, sy, s.w, s.h);
      }
    }
  }

  function drawSignpostAndGoal() {
    // Helpful Mario "GO ->" AIESEC sign at start
    const signX = 165 - cameraX;
    if (signX > -80 && signX < viewWidth + 80) {
      ctx.save();
      ctx.fillStyle = "#8C4A1C";
      ctx.fillRect(signX + 18, GROUND_Y - 46, 8, 46);
      ctx.fillStyle = "#FFC845";
      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(signX, GROUND_Y - 72, 56, 30, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0E1D34";
      ctx.font = "900 10px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("GO →", signX + 28, GROUND_Y - 56);
      ctx.restore();
    }

    // AIESEC Flagpole
    const fp = level.flagpole;
    const fx = fp.x - cameraX;
    if (fx > -80 && fx < viewWidth + 280) {
      const topY = fp.baseY - fp.height;
      // Stone base block
      ctx.fillStyle = "#037EF3";
      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 2.5;
      ctx.fillRect(fx - 14, fp.baseY - 22, 28, 22);
      ctx.strokeRect(fx - 14, fp.baseY - 22, 28, 22);

      // Pole
      ctx.fillStyle = "#E9F2FF";
      ctx.fillRect(fx - 4, topY, 8, fp.height - 22);
      ctx.strokeRect(fx - 4, topY, 8, fp.height - 22);

      // Golden globe finial
      ctx.fillStyle = "#FFC845";
      ctx.beginPath();
      ctx.arc(fx, topY - 4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Waving AIESEC Flag
      const flagY = topY + 14 + fp.flagProgress * 150;
      const wave = Math.sin(worldTime * 5) * 3;
      ctx.fillStyle = "#037EF3";
      ctx.beginPath();
      ctx.moveTo(fx + 4, flagY);
      ctx.lineTo(fx + 74, flagY + 14 + wave);
      ctx.lineTo(fx + 4, flagY + 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 8px 'Lato', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("AIESEC", fx + 10, flagY + 19);
    }

    // AIESEC Castle
    const cas = level.castle;
    const cx = cas.x - cameraX;
    if (cx + cas.w > -40 && cx < viewWidth + 60) {
      ctx.save();
      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 2.5;

      // Side towers
      ctx.fillStyle = "#EBF4FF";
      ctx.fillRect(cx, cas.y + 34, 38, cas.h - 34);
      ctx.strokeRect(cx, cas.y + 34, 38, cas.h - 34);
      ctx.fillRect(cx + cas.w - 38, cas.y + 34, 38, cas.h - 34);
      ctx.strokeRect(cx + cas.w - 38, cas.y + 34, 38, cas.h - 34);

      // Center keep
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(cx + 34, cas.y + 52, cas.w - 68, cas.h - 52);
      ctx.strokeRect(cx + 34, cas.y + 52, cas.w - 68, cas.h - 52);

      // Blue conical tower roofs
      ctx.fillStyle = "#037EF3";
      [cx - 4, cx + cas.w - 42].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx, cas.y + 36);
        ctx.lineTo(tx + 23, cas.y - 4);
        ctx.lineTo(tx + 46, cas.y + 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Battlements
      for (let bx = cx + 38; bx < cx + cas.w - 46; bx += 22) {
        ctx.fillStyle = "#037EF3";
        ctx.fillRect(bx, cas.y + 40, 14, 12);
        ctx.strokeRect(bx, cas.y + 40, 14, 12);
      }

      // Castle AIESEC banner
      ctx.fillStyle = "#037EF3";
      ctx.fillRect(cx + 48, cas.y + 72, cas.w - 96, 26);
      ctx.strokeRect(cx + 48, cas.y + 72, cas.w - 96, 26);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 11px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("AIESEC", cx + cas.w / 2, cas.y + 86);

      // Arched golden doorway
      ctx.fillStyle = "#071E3D";
      ctx.beginPath();
      ctx.moveTo(cx + cas.w / 2 - 22, GROUND_Y);
      ctx.lineTo(cx + cas.w / 2 - 22, GROUND_Y - 38);
      ctx.arc(cx + cas.w / 2, GROUND_Y - 38, 22, Math.PI, 0);
      ctx.lineTo(cx + cas.w / 2 + 22, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCoinsAndValues() {
    // Bonus coins
    for (const coin of level.coins) {
      if (coin.collected) continue;
      const cx = coin.x - cameraX;
      if (cx < -30 || cx > viewWidth + 30) continue;
      const bob = Math.sin(worldTime * 4 + coin.x * 0.05) * 4;
      const cy = coin.y + bob;

      ctx.save();
      ctx.fillStyle = "#FFC845";
      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF1A8";
      ctx.fillRect(cx - 2, cy - 6, 3, 12);
      ctx.restore();
    }

    // The 6 AIESEC Way Values
    for (const item of level.values) {
      if (item.collected) continue;
      const vx = item.x - cameraX;
      if (vx < -90 || vx > viewWidth + 90) continue;

      const val = AIESEC_VALUES[item.valueIndex];
      const bob = Math.sin(worldTime * 3.2 + item.valueIndex) * 5;
      const vy = item.y + bob;
      const radius = 20;

      ctx.save();

      // Shimmering outer halo
      const glow = ctx.createRadialGradient(vx, vy, 8, vx, vy, 34);
      glow.addColorStop(0, val.color + "AA");
      glow.addColorStop(1, val.color + "00");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(vx, vy, 34, 0, Math.PI * 2);
      ctx.fill();

      // Hexagon medallion matching the official AIESEC Way honeycomb
      ctx.fillStyle = val.color;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i;
        const hx = vx + Math.cos(ang) * (radius + 2);
        const hy = vy + Math.sin(ang) * (radius + 1);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Value custom icon inside hexagon
      val.drawIcon(ctx, vx, vy, radius * 0.92);

      // Clear readable floating label tag above medallion
      ctx.font = "900 10px 'Lato', sans-serif";
      const label = val.name;
      const padX = 8;
      const labelW = ctx.measureText(label).width + padX * 2;
      const labelY = vy - 34;

      ctx.fillStyle = "rgba(7, 30, 61, 0.9)";
      ctx.strokeStyle = val.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(vx - labelW / 2, labelY - 10, labelW, 19, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, vx, labelY);

      ctx.restore();
    }
  }

  function drawEnemiesAndSpikes() {
    // Spikes
    for (const sp of level.spikes) {
      const sx = sp.x - cameraX;
      if (sx + sp.w < -20 || sx > viewWidth + 20) continue;
      ctx.save();
      ctx.fillStyle = "#E8EEF7";
      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 2;
      const teeth = 3;
      const tw = sp.w / teeth;
      for (let i = 0; i < teeth; i++) {
        ctx.beginPath();
        ctx.moveTo(sx + i * tw, sp.y + sp.h);
        ctx.lineTo(sx + i * tw + tw / 2, sp.y);
        ctx.lineTo(sx + (i + 1) * tw, sp.y + sp.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Walking enemies
    for (const e of level.enemies) {
      if (!e.alive && e.squashTimer <= 0) continue;
      const ex = e.x - cameraX;
      if (ex + e.w < -30 || ex > viewWidth + 30) continue;

      ctx.save();
      if (!e.alive) {
        // Squashed flat Goomba-style pop
        ctx.fillStyle = "#6B428A";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ex - 2, e.y + e.h - 10, e.w + 4, 10, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }

      const step = Math.sin(worldTime * 12 + e.x * 0.1) * 2.5;
      if (e.kind === "blob") {
        // Cute grumpy purple Goomba-inspired "Doubt Critter"
        ctx.fillStyle = "#7D48A8";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(ex, e.y + 4, e.w, e.h - 10, [14, 14, 6, 6]);
        ctx.fill();
        ctx.stroke();

        // Feet
        ctx.fillStyle = "#39224D";
        ctx.fillRect(ex + 3, e.y + e.h - 8 + (step > 0 ? -2 : 0), 10, 8);
        ctx.fillRect(ex + e.w - 13, e.y + e.h - 8 + (step < 0 ? -2 : 0), 10, 8);

        // Angry eyes
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(ex + 6, e.y + 11, 7, 7);
        ctx.fillRect(ex + 19, e.y + 11, 7, 7);
        ctx.fillStyle = "#0E1D34";
        ctx.fillRect(ex + 9, e.y + 14, 3, 4);
        ctx.fillRect(ex + 20, e.y + 14, 3, 4);

        // Furrowed brows
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ex + 5, e.y + 9);
        ctx.lineTo(ex + 14, e.y + 12);
        ctx.moveTo(ex + 27, e.y + 9);
        ctx.lineTo(ex + 18, e.y + 12);
        ctx.stroke();
      } else {
        // Red spiky shell (cannot be stomped — clear visual warning!)
        ctx.fillStyle = "#F85A40";
        ctx.strokeStyle = "#0E1D34";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ex + e.w / 2, e.y + e.h - 7, 14, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Spikes on top
        ctx.fillStyle = "#FFE57F";
        [-8, 0, 8].forEach((offset) => {
          ctx.beginPath();
          ctx.moveTo(ex + e.w / 2 + offset - 4, e.y + 10);
          ctx.lineTo(ex + e.w / 2 + offset, e.y);
          ctx.lineTo(ex + e.w / 2 + offset + 4, e.y + 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Little feet
        ctx.fillStyle = "#0E1D34";
        ctx.fillRect(ex + 4, e.y + e.h - 7 + (step > 0 ? -2 : 0), 9, 7);
        ctx.fillRect(ex + e.w - 13, e.y + e.h - 7 + (step < 0 ? -2 : 0), 9, 7);
      }
      ctx.restore();
    }
  }

  function drawPlayer() {
    // Blink during invulnerability frames
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 16) % 2 === 0) {
      return;
    }

    const px = player.x - cameraX;
    const py = player.y;
    const cx = px + player.w / 2;
    const cy = py + player.h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(player.facing, 1);

    const isAirborne = !player.onGround;
    const stride = isAirborne ? 1 : Math.sin(player.walkCycle);
    const idleBob = gameState === "START" ? Math.sin(worldTime * 4) * 2 : 0;
    ctx.translate(0, idleBob);

    // Classic Super Mario Blue Denim Pants / Legs
    ctx.fillStyle = "#1952C4";
    ctx.strokeStyle = "#0E1D34";
    ctx.lineWidth = 2;
    ctx.fillRect(-9, 9, 8, 9 + (isAirborne ? -2 : stride * 2));
    ctx.strokeRect(-9, 9, 8, 9 + (isAirborne ? -2 : stride * 2));
    ctx.fillRect(1, 9, 8, 9 + (isAirborne ? 1 : -stride * 2));
    ctx.strokeRect(1, 9, 8, 9 + (isAirborne ? 1 : -stride * 2));

    // Iconic Brown Mario Boots
    ctx.fillStyle = "#7D3E16";
    ctx.fillRect(-10, 16 + (isAirborne ? -3 : stride * 2), 10, 6);
    ctx.strokeRect(-10, 16 + (isAirborne ? -3 : stride * 2), 10, 6);
    ctx.fillRect(0, 16 + (isAirborne ? 1 : -stride * 2), 11, 6);
    ctx.strokeRect(0, 16 + (isAirborne ? 1 : -stride * 2), 11, 6);

    // Back arm & white glove (when running)
    if (!isAirborne) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(-13, -1 - stride * 2, 5, 7);
      ctx.strokeRect(-13, -1 - stride * 2, 5, 7);
    }

    // Crisp White AIESEC T-Shirt Torso + AIESEC Blue Collar & Chest Stripe
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(-11, -5, 22, 16, 4);
    ctx.fill();
    ctx.stroke();

    // AIESEC Blue T-Shirt Chest Banner ("AIESEC")
    ctx.fillStyle = "#037EF3";
    ctx.fillRect(-11, 0, 22, 8);
    ctx.save();
    ctx.translate(0, 4.2);
    ctx.scale(player.facing, 1);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 4.5px 'Lato', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("AIESEC", 0, 0);
    ctx.restore();

    // AIESEC Blue denim waist band & gold overall buttons
    ctx.fillStyle = "#1952C4";
    ctx.fillRect(-10, 8, 20, 4);
    ctx.strokeRect(-10, 8, 20, 4);
    ctx.fillStyle = "#FFC845";
    ctx.fillRect(-6, 9, 2.5, 2.5);
    ctx.fillRect(4, 9, 2.5, 2.5);

    // Short T-Shirt Sleeve + Skin Arm + White Mario Glove
    const armY = isAirborne ? -13 : -2 + stride * 3;
    // White T-shirt sleeve with AIESEC Blue cuff
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(6, -4, 7, 6);
    ctx.strokeRect(6, -4, 7, 6);
    ctx.fillStyle = "#037EF3";
    ctx.fillRect(6, 0, 7, 2);

    // Arm & Iconic White Mario Glove
    ctx.fillStyle = "#FFCC99";
    ctx.fillRect(8, isAirborne ? -10 : 2 + stride * 2, 5, 5);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(11, isAirborne ? -12 : 7 + stride * 2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mario Head
    ctx.fillStyle = "#FFCC99";
    ctx.beginPath();
    ctx.roundRect(-10, -20, 20, 17, 6);
    ctx.fill();
    ctx.stroke();

    // Brown Hair & Sideburn
    ctx.fillStyle = "#5B2D12";
    ctx.fillRect(-10, -18, 4, 8);
    ctx.fillRect(-6, -15, 3, 4);

    // Round Mario Nose
    ctx.fillStyle = "#F4B082";
    ctx.beginPath();
    ctx.arc(9.5, -11, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mario Eye
    ctx.fillStyle = "#0E1D34";
    ctx.fillRect(3, -15, 2.8, 4.2);

    // Iconic Bushy Dark-Brown Mario Mustache
    ctx.fillStyle = "#4A230D";
    ctx.beginPath();
    ctx.roundRect(1, -9, 10, 3.8, 2);
    ctx.fill();

    // Iconic Super Mario Red Cap (#E52521)
    ctx.fillStyle = "#E52521";
    ctx.beginPath();
    ctx.roundRect(-12, -27, 24, 11, [9, 9, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Red Cap Visor
    ctx.fillStyle = "#B71C1C";
    ctx.fillRect(4, -19, 11, 4);
    ctx.strokeRect(4, -19, 11, 4);

    // White Circle Badge + Red "M" on Mario's Cap (always upright!)
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(1, -21.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(1, -21.3);
    ctx.scale(player.facing, 1);
    ctx.fillStyle = "#E52521";
    ctx.font = "900 7px 'Lato', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("M", 0, 0);
    ctx.restore();

    ctx.restore();
  }

  function drawParticlesAndTexts() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - cameraX - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.6);
      ctx.font = "900 12px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#0E1D34";
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x - cameraX, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - cameraX, ft.y);
      ctx.restore();
    }
  }

  function drawConfetti() {
    if (gameState !== "WIN") return;
    const w = confettiCanvas.width / dpr;
    const h = confettiCanvas.height / dpr;
    confettiCtx.save();
    confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    confettiCtx.clearRect(0, 0, w, h);
    for (const p of confettiPieces) {
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    }
    confettiCtx.restore();
  }

  function render() {
    const scale = renderScale * dpr;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, worldOffsetY * scale);

    drawSkyAndBackground();
    if (gameState === "START") {
      // Clean scenic start screen backdrop: ground + cheerful Super AIESECer
      const origSolids = level.solids;
      level.solids = origSolids.filter((s) => s.kind === "ground");
      drawWorldSolids();
      level.solids = origSolids;
      drawPlayer();
    } else {
      drawSignpostAndGoal();
      drawWorldSolids();
      drawCoinsAndValues();
      drawEnemiesAndSpikes();
      drawPlayer();
      drawParticlesAndTexts();
    }

    ctx.restore();
    drawConfetti();
  }

  // ------------------------------------------------------------
  // MAIN GAME LOOP
  // ------------------------------------------------------------
  let lastTimestamp = performance.now();

  function loop(now) {
    const rawDt = (now - lastTimestamp) / 1000;
    lastTimestamp = now;
    const dt = Math.min(0.04, Math.max(0.001, rawDt));
    worldTime += dt;

    if (gameState === "PLAYING") {
      updatePlaying(dt);
    } else if (gameState === "VICTORY_ANIM") {
      updateVictoryAnim(dt);
    } else if (gameState === "START") {
      // Gentle showcase pan on start screen
      cameraX = 0;
    }

    updateEffects(dt);
    render();
    requestAnimationFrame(loop);
  }

  setScreenMode("START");
  requestAnimationFrame(loop);
})();
