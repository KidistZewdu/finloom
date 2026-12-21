// Finloom sound effects. Each note stops itself, including the sonar echoes.
(() => {
  'use strict';

  let context, master;
  let muted = false;
  const catchScale = [493.88, 554.37, 659.25, 739.99, 830.61, 987.77, 1108.73, 1318.51];
  let lastCatch = -Infinity, step = 0;

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (muted || !Audio) return;
    try {
      if (!context || context.state === 'closed') {
        context = new Audio();
        master = context.createGain();
        master.connect(context.destination);
      }
      if (context.state !== 'running') context.resume().catch(() => {});
    } catch {
      // A browser that blocks Web Audio can still play the game.
      context = master = null;
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master) master.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.008);
  }

  function note(t, pitch, duration, level, endPitch = pitch, type = 'sine') {
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(endPitch, t + duration);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + duration);
  }

  function bubble(t, pitch) {
    note(t, pitch, 0.125, 0.13, pitch * 2.8);
    note(t + 0.008, pitch * 2, 0.065, 0.025, pitch * 4.5);
  }

  function sonar(t, pitch) {
    note(t, pitch, 0.75, 0.105);
    note(t, pitch * 1.008, 0.32, 0.05);
    note(t + 0.18, pitch, 0.42, 0.036);
    note(t + 0.36, pitch, 0.29, 0.015);
  }

  function chime(t, pitch) {
    note(t, pitch, 0.39, 0.088);
    note(t, pitch * 2.01, 0.19, 0.024);
    note(t + 0.047, pitch * 1.5, 0.29, 0.055);
  }

  function play(name) {
    if (muted || !master || context.state === 'closed') return;
    const t = context.currentTime + 0.005;
    switch (name) {
      case 'select':
        bubble(t, 430);
        break;
      case 'start':
        lastCatch = -Infinity;
        bubble(t, 247);
        bubble(t + 0.075, 370);
        sonar(t + 0.15, 740);
        break;
      case 'open':
        // Two soft tones diverge as the fish swim apart.
        note(t, 440, 0.37, 0.045, 329.63);
        note(t, 440, 0.37, 0.045, 659.25);
        break;
      case 'catch':
        step = t - lastCatch < 1 ? Math.min(step + 1, catchScale.length - 1) : 0;
        lastCatch = t;
        chime(t, catchScale[step]);
        break;
      case 'seal':
        lastCatch = -Infinity;
        note(t, 164.81, 0.86, 0.09);
        [329.63, 415.3, 493.88, 739.99].forEach((hz, i) => chime(t + i * 0.068, hz));
        note(t + 0.28, 987.77, 0.72, 0.06);
        break;
      case 'hit':
        note(t, 235, 0.27, 0.21, 46, 'triangle');
        note(t, 405, 0.12, 0.085, 73);
        bubble(t + 0.075, 139);
        break;
      case 'finish':
        [493.88, 659.25, 739.99, 987.77].forEach((hz, i) => chime(t + 0.105 * i, hz));
        sonar(t + 0.42, 1318.51);
        break;
      case 'lose':
        note(t, 330, 0.44, 0.105, 247);
        note(t + 0.2, 247, 0.48, 0.105, 165);
        sonar(t + 0.4, 164.81);
        break;
      case 'pause':
        note(t, 659.25, 0.16, 0.075);
        note(t + 0.075, 493.88, 0.23, 0.07);
        break;
    }
  }

  window.audioFx = { unlock, setMuted, play };
})();
