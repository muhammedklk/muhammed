import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useMotion } from './MotionContext.jsx';

const AudioContextReact = createContext({
  playing: false,
  toggleSound: () => {},
  unlockAudio: async () => {},
  playGreeting: async () => {}
});

const CHORDS = [
  [174.61, 261.63, 329.63],
  [196.00, 293.66, 329.63],
  [164.81, 246.94, 392.00],
  [220.00, 261.63, 392.00]
];

const MELODY = [
  523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 0,
  493.88, 0, 587.33, 783.99, 0, 659.25, 587.33, 0,
  392.00, 0, 493.88, 659.25, 0, 587.33, 493.88, 0,
  523.25, 0, 659.25, 880.00, 0, 783.99, 659.25, 0
];

export function AudioProvider({ children }) {
  const { paused } = useMotion();
  const [playing, setPlaying] = useState(false);

  const st = useRef({
    ac: null,
    master: null,
    toneBus: null,
    echoIn: null,
    soundWanted: true,
    userMuted: false,
    forceSound: false,
    timer: 0,
    step: 0,
    nextNote: 0,
    musicActive: false,
    paused: false
  });
  st.current.paused = paused;

  const initAudio = useCallback(() => {
    const s = st.current;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (s.ac || !AC) return !!s.ac;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);

    const toneBus = ac.createBiquadFilter();
    toneBus.type = 'lowpass';
    toneBus.frequency.value = 2100;
    toneBus.Q.value = 0.5;
    toneBus.connect(master);

    const delay = ac.createDelay(1);
    delay.delayTime.value = 0.375;
    const damp = ac.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1250;
    const fb = ac.createGain();
    fb.gain.value = 0.28;
    const wet = ac.createGain();
    wet.gain.value = 0.34;
    delay.connect(damp);
    damp.connect(fb);
    fb.connect(delay);
    damp.connect(wet);
    wet.connect(toneBus);

    s.ac = ac;
    s.master = master;
    s.toneBus = toneBus;
    s.echoIn = delay;
    return true;
  }, []);

  const playTone = useCallback((freq, when, dur, vol, type = 'sine') => {
    const s = st.current;
    if (!s.ac || !s.toneBus) return;
    const osc = s.ac.createOscillator();
    const g = s.ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(s.toneBus);
    if (s.echoIn) g.connect(s.echoIn);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  }, []);

  const playPad = useCallback((notes, when) => {
    const s = st.current;
    if (!s.ac || !s.toneBus) return;
    notes.forEach(f => {
      const osc = s.ac.createOscillator();
      const g = s.ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.016, when + 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 3.7);
      osc.connect(g);
      g.connect(s.toneBus);
      osc.start(when);
      osc.stop(when + 3.75);
    });
  }, []);

  const scheduleRef = useRef(null);
  scheduleRef.current = () => {
    const s = st.current;
    if (!s.musicActive || !s.ac) return;
    while (s.nextNote < s.ac.currentTime + 0.18) {
      const i = s.step % MELODY.length;
      if (i % 8 === 0) playPad(CHORDS[(i / 8) % CHORDS.length], s.nextNote);
      const f = MELODY[i];
      if (f) {
        playTone(f, s.nextNote, 1.6, 0.048, 'sine');
        if (f < 700) playTone(f * 2, s.nextNote, 0.85, 0.008, 'triangle');
      }
      s.nextNote += 0.45;
      s.step++;
    }
    s.timer = setTimeout(() => scheduleRef.current?.(), 90);
  };

  const syncAudio = useCallback(() => {
    const s = st.current;
    // Continues across scrolling and SPA route changes; pauses only on tab hidden, mute, or animation pause unless forced
    const canPlay = !document.hidden && (!s.paused || s.forceSound) && !s.userMuted && s.soundWanted && s.ac && s.ac.state === 'running';
    if (canPlay && !s.musicActive) {
      s.musicActive = true;
      const now = s.ac.currentTime;
      s.master.gain.cancelScheduledValues(now);
      s.master.gain.setValueAtTime(s.master.gain.value, now);
      s.master.gain.linearRampToValueAtTime(0.75, now + 0.65);
      s.nextNote = now + 0.06;
      scheduleRef.current?.();
    } else if (!canPlay && s.musicActive) {
      s.musicActive = false;
      clearTimeout(s.timer);
      s.timer = 0;
      if (s.ac && s.master) {
        const now = s.ac.currentTime;
        s.master.gain.cancelScheduledValues(now);
        s.master.gain.setValueAtTime(s.master.gain.value, now);
        s.master.gain.linearRampToValueAtTime(0, now + 0.35);
      }
    }
    setPlaying(Boolean(s.musicActive && s.ac && s.ac.state === 'running'));
  }, []);

  const unlockAudio = useCallback(async (fromHeroPointer = false) => {
    const s = st.current;
    if (fromHeroPointer && (s.userMuted || s.paused || (s.ac && s.ac.state === 'running'))) return;
    if (!initAudio()) return;
    if (s.ac.state === 'suspended') {
      try { await s.ac.resume(); } catch {}
    }
    syncAudio();
  }, [initAudio, syncAudio]);

  const toggleSound = useCallback(async () => {
    const s = st.current;
    if (s.musicActive) {
      s.userMuted = true;
      s.soundWanted = false;
      s.forceSound = false;
      syncAudio();
    } else {
      s.userMuted = false;
      s.soundWanted = true;
      s.forceSound = true;
      await unlockAudio(false);
    }
  }, [syncAudio, unlockAudio]);

  const playGreeting = useCallback(async v => {
    const s = st.current;
    if (s.userMuted) return;
    await unlockAudio(false);
    if (!s.ac || s.ac.state !== 'running' || s.userMuted) return;
    const pair = [[523.25, 783.99], [659.25, 880], [783.99, 659.25], [587.33, 523.25]][v % 4];
    const now = s.ac.currentTime + 0.01;
    playTone(pair[0], now, 0.45, 0.055, 'sine');
    playTone(pair[1], now + 0.11, 0.65, 0.045, 'sine');
  }, [playTone, unlockAudio]);

  useEffect(() => {
    const s = st.current;
    s.forceSound = false;
    if (!s.paused && !s.userMuted && s.soundWanted && s.ac && s.ac.state === 'suspended') {
      unlockAudio(false);
    } else {
      syncAudio();
    }
  }, [paused, syncAudio, unlockAudio]);

  useEffect(() => {
    const onVis = () => syncAudio();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      clearTimeout(st.current.timer);
      if (st.current.ac) {
        st.current.ac.close().catch(() => {});
        st.current.ac = null;
      }
    };
  }, [syncAudio]);

  return (
    <AudioContextReact.Provider value={{ playing, toggleSound, unlockAudio, playGreeting }}>
      {children}
    </AudioContextReact.Provider>
  );
}

export const useAudio = () => useContext(AudioContextReact);
