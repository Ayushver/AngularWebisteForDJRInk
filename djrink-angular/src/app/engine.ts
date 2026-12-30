// @ts-nocheck
// Original page ka imperative logic (audio, canvas, theme, nav, booking)
import { TRACK_CATALOG } from './data/data';


    const ASSETS = {
      portrait: "assets/img-13.webp",
      flyer:    "assets/img-14.webp",
      vinyl:    "assets/img-15.webp",
      stage:    "assets/img-13.webp"
    };

    export const REDUCED_MOTION = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    export function showToast(message) {
      const el = document.getElementById('toast');
      el.textContent = message;
      el.classList.add('is-visible');
      clearTimeout(window._djToastTimer);
      window._djToastTimer = setTimeout(() => el.classList.remove('is-visible'), 3200);
    }

    function formatTime(sec) {
      if (!isFinite(sec) || sec < 0) return '00:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    export function hydrateAssets() {
      document.getElementById('hero-portrait').src = ASSETS.portrait;
      document.getElementById('vinyl-art').src = ASSETS.vinyl;
      document.getElementById('flyer-img').src = ASSETS.flyer;
      document.getElementById('hero-backdrop').style.backgroundImage = `url("${ASSETS.stage}")`;
    }

    export const ThemeController = {
      key: 'djrink-palette',
      order: ['p1', 'p2', 'p3', 'p4'],
      init() {
        const current = document.documentElement.getAttribute('data-palette') || 'p1';
        this.apply(current, false);
        const dock = document.getElementById('swatch-dock');
        dock.querySelectorAll('.swatch-btn').forEach(btn => {
          btn.addEventListener('click', () => this.apply(btn.dataset.setPalette, true));
          btn.addEventListener('keydown', e => {
            const idx = this.order.indexOf(btn.dataset.setPalette);
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault();
              const next = this.order[(idx + 1) % this.order.length];
              this.apply(next, true);
              dock.querySelector(`[data-set-palette="${next}"]`).focus();
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault();
              const prev = this.order[(idx - 1 + this.order.length) % this.order.length];
              this.apply(prev, true);
              dock.querySelector(`[data-set-palette="${prev}"]`).focus();
            }
          });
        });
      },
      apply(id, persist) {
        if (!this.order.includes(id)) id = 'p1';
        document.documentElement.setAttribute('data-palette', id);
        if (persist) {
          try { localStorage.setItem(this.key, id); } catch (e) {}
        }
        document.querySelectorAll('.swatch-btn').forEach(btn => {
          const active = btn.dataset.setPalette === id;
          btn.setAttribute('aria-checked', String(active));
          btn.setAttribute('aria-pressed', String(active));
        });
        if (window.WaveformRenderer) {
          window.WaveformRenderer.refreshThemeColors();
        }
      }
    };

    export const NavController = {
      init() {
        const toggle = document.getElementById('nav-toggle');
        const drawer = document.getElementById('mobile-drawer');
        const setOpen = open => {
          toggle.setAttribute('aria-expanded', String(open));
          drawer.classList.toggle('is-open', open);
          drawer.setAttribute('aria-hidden', String(!open));
        };
        toggle.addEventListener('click', () => {
          setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });
        drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
        document.addEventListener('keydown', e => {
          if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
          }
        });
        window.addEventListener('resize', () => {
          if (window.innerWidth > 960) setOpen(false);
        });

        const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));
        const sections = navLinks.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
        if ('IntersectionObserver' in window) {
          const obs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
              if (!entry.isIntersecting) return;
              const id = '#' + entry.target.id;
              navLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === id));
            });
          }, { rootMargin: '-40% 0px -50% 0px' });
          sections.forEach(s => obs.observe(s));
        }
      }
    };

    export const VinylController = {
      spinning: false,
      init() {
        const card = document.getElementById('vinyl-card');
        const disc = document.getElementById('vinyl-disc');
        const arm = document.getElementById('tonearm');
        const badge = document.getElementById('vinyl-badge');
        const toggle = () => {
          this.spinning = !this.spinning;
          disc.classList.toggle('is-spinning', this.spinning);
          arm.classList.toggle('is-engaged', this.spinning);
          card.setAttribute('aria-pressed', String(this.spinning));
          badge.textContent = this.spinning ? 'Spinning · Tap to Stop' : 'Tap to Spin';
        };
        card.addEventListener('click', toggle);
        card.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        });
      }
    };

    const STYLE_PATTERNS = {
      bolly:   { bass: [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0], clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], hat: [0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1], chords: [0, 3, 7, 10] },
      afro:    { bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0], clap: [0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0], hat: [1,0,1,1,0,1,1,0,1,0,1,1,0,1,0,1], chords: [0, 3, 7, 12] },
      deep:    { bass: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0], clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], hat: [0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,1], chords: [0, 3, 7, 10] },
      tech:    { bass: [0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1], clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1], hat: [0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], chords: [0, 2, 7, 9]  },
      punjabi: { bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0], clap: [0,0,0,0,1,0,0,1,0,0,0,0,1,0,1,0], hat: [1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,1], chords: [0, 5, 7, 10] },
      retro:   { bass: [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1], clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], hat: [0,0,1,0,0,0,1,0,0,0,1,0,0,1,1,0], chords: [0, 4, 7, 11] }
    };

    export const AudioMixerEngine = {
      ctx: null,
      masterGain: null,
      analyser: null,
      noiseBuffer: null,
      crossfader: 0.5,
      decks: {},
      dataArr: null,
      energy: 0,

      ensureContext() {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) {
            showToast('Web Audio API is not supported in this browser.');
            return null;
          }
          this.ctx = new AC();

          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -10;
          comp.knee.value = 18;
          comp.ratio.value = 6;

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.88;

          this.analyser = this.ctx.createAnalyser();
          this.analyser.fftSize = 256;
          this.analyser.smoothingTimeConstant = 0.78;
          this.dataArr = new Uint8Array(this.analyser.frequencyBinCount);

          comp.connect(this.masterGain);
          this.masterGain.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);

          const len = this.ctx.sampleRate * 0.4;
          this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = this.noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

          [1, 2].forEach(n => {
            const d = this.decks[n];
            d.lowNode = this.ctx.createBiquadFilter();
            d.lowNode.type = 'lowshelf';
            d.lowNode.frequency.value = 180;
            d.lowNode.gain.value = d.eq.low;

            d.midNode = this.ctx.createBiquadFilter();
            d.midNode.type = 'peaking';
            d.midNode.frequency.value = 1100;
            d.midNode.Q.value = 1.0;
            d.midNode.gain.value = d.eq.mid;

            d.hiNode = this.ctx.createBiquadFilter();
            d.hiNode.type = 'highshelf';
            d.hiNode.frequency.value = 5200;
            d.hiNode.gain.value = d.eq.hi;

            d.channelGain = this.ctx.createGain();
            d.channelGain.gain.value = d.volume;

            d.xfadeGain = this.ctx.createGain();

            d.lowNode.connect(d.midNode);
            d.midNode.connect(d.hiNode);
            d.hiNode.connect(d.channelGain);
            d.channelGain.connect(d.xfadeGain);
            d.xfadeGain.connect(comp);
          });

          this.applyCrossfader(this.crossfader);
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      },

      init() {
        this.decks = {
          1: this.createDeckState(1, TRACK_CATALOG[0]),
          2: this.createDeckState(2, TRACK_CATALOG[1])
        };

        [1, 2].forEach(n => {
          const sel = document.getElementById(`d${n}-select`);
          sel.innerHTML = TRACK_CATALOG.map(t => `<option value="${t.id}">${t.title} — ${t.bpm} BPM</option>`).join('');
          sel.value = this.decks[n].track.id;
          sel.addEventListener('change', () => {
            const track = TRACK_CATALOG.find(t => t.id === sel.value);
            if (track) this.loadTrack(n, track, false);
          });

          document.getElementById(`d${n}-file`).addEventListener('change', e => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            this.loadLocalFile(n, file);
            e.target.value = '';
          });

          document.getElementById(`d${n}-play`).addEventListener('click', () => this.togglePlay(n));
          document.getElementById(`d${n}-cue`).addEventListener('click', () => this.cue(n));

          const vol = document.getElementById(`d${n}-vol`);
          vol.addEventListener('input', () => {
            const v = parseFloat(vol.value);
            this.decks[n].volume = v;
            document.getElementById(`d${n}-vol-val`).textContent = `${Math.round(v * 100)}%`;
            if (this.decks[n].channelGain) this.decks[n].channelGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
          });

          ['low', 'mid', 'hi'].forEach(band => {
            const slider = document.getElementById(`d${n}-${band}`);
            const valEl = document.getElementById(`d${n}-${band}-val`);
            const update = () => {
              const db = parseFloat(slider.value);
              this.decks[n].eq[band] = db;
              valEl.textContent = (db > 0 ? '+' : '') + (db % 1 === 0 ? db : db.toFixed(1)) + ' dB';
              const node = this.decks[n][`${band}Node`];
              if (node) node.gain.setTargetAtTime(db, this.ctx.currentTime, 0.02);
            };
            slider.addEventListener('input', update);
            slider.addEventListener('dblclick', () => { slider.value = '0'; update(); });
          });

          this.syncDeckUI(n);
        });

        const xf = document.getElementById('crossfader');
        xf.addEventListener('input', () => this.applyCrossfader(parseFloat(xf.value)));
        xf.addEventListener('dblclick', () => { xf.value = '0.5'; this.applyCrossfader(0.5); });
        this.applyCrossfader(0.5);

        document.getElementById('mixer-stop-all').addEventListener('click', () => this.stopAll());

        ['vu-left', 'vu-right'].forEach(id => {
          const el = document.getElementById(id);
          el.innerHTML = '';
          for (let i = 0; i < 12; i++) {
            const seg = document.createElement('span');
            seg.className = 'vu-led';
            el.appendChild(seg);
          }
        });
      },

      createDeckState(n, track) {
        return {
          id: n,
          track,
          playing: false,
          volume: 0.85,
          eq: { low: 0, mid: 0, hi: 0 },
          step: 0,
          timer: null,
          elapsed: 0,
          angle: 0,
          mode: 'demo',
          audioEl: null,
          mediaSrc: null,
          objectUrl: null,
          lowNode: null,
          midNode: null,
          hiNode: null,
          channelGain: null,
          xfadeGain: null,
          seed: n === 1 ? 1.3 : 2.9
        };
      },

      applyCrossfader(val) {
        this.crossfader = val;

        const g1 = Math.cos(val * Math.PI * 0.5);
        const g2 = Math.sin(val * Math.PI * 0.5);
        document.getElementById('xfade-l').textContent = `${Math.round(g1 * 100)}%`;
        document.getElementById('xfade-r').textContent = `${Math.round(g2 * 100)}%`;
        if (this.ctx) {
          this.decks[1].xfadeGain.gain.setTargetAtTime(g1, this.ctx.currentTime, 0.02);
          this.decks[2].xfadeGain.gain.setTargetAtTime(g2, this.ctx.currentTime, 0.02);
        }
      },

      syncDeckUI(n) {
        const d = this.decks[n];
        const meta = document.getElementById(`d${n}-meta`);
        meta.textContent = d.mode === 'file' ? 'LOCAL AUDIO' : `${d.track.bpm} BPM · ${d.track.key}`;
        document.getElementById(`d${n}-source-label`).textContent = d.mode === 'file' ? `File: ${d.track.title}` : 'Demo Audio (Synth)';
        const playBtn = document.getElementById(`d${n}-play`);
        playBtn.textContent = d.playing ? '❚❚ Pause' : '▶ Play';
        playBtn.classList.toggle('is-playing', d.playing);
        this.updateGlobalStatus();
      },

      updateGlobalStatus() {
        const d1 = this.decks[1].playing;
        const d2 = this.decks[2].playing;
        const any = d1 || d2;
        document.body.classList.toggle('is-playing', any);
        document.getElementById('master-state').textContent = any ? (d1 && d2 ? 'Mixing 1+2' : (d1 ? 'Deck 1 Live' : 'Deck 2 Live')) : 'Idle';
        document.getElementById('nav-audio-label').textContent = any ? 'Live Audio' : 'Decks Ready';
      },

      loadTrack(n, track, autoPlay = false) {
        const d = this.decks[n];
        const wasPlaying = d.playing;
        if (d.playing) this.pauseDeck(n);
        if (d.audioEl) {
          d.audioEl.pause();
          d.audioEl.src = '';
        }
        if (d.objectUrl) {
          URL.revokeObjectURL(d.objectUrl);
          d.objectUrl = null;
        }
        d.track = track;
        d.step = 0;
        d.elapsed = 0;
        d.seed = track.title.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 0.037;
        d.mode = track.audioUrl ? 'file' : 'demo';

        const sel = document.getElementById(`d${n}-select`);
        if (sel.querySelector(`option[value="${track.id}"]`)) sel.value = track.id;

        if (track.audioUrl) {
          this.attachAudioElement(n, track.audioUrl);
        }

        document.getElementById(`d${n}-time`).textContent = '00:00';
        this.syncDeckUI(n);
        if (autoPlay || wasPlaying) this.playDeck(n);
      },

      loadLocalFile(n, file) {
        const ctx = this.ensureContext();
        if (!ctx) return;
        const d = this.decks[n];
        if (d.playing) this.pauseDeck(n);
        if (d.objectUrl) URL.revokeObjectURL(d.objectUrl);
        const url = URL.createObjectURL(file);
        d.objectUrl = url;
        d.mode = 'file';
        d.track = {
          id: 'local-' + n,
          title: file.name.replace(/\.[^/.]+$/, '').slice(0, 32),
          artist: 'Local File',
          bpm: 124,
          key: '—',
          style: 'deep',
          rootHz: 55
        };
        d.elapsed = 0;
        d.step = 0;
        this.attachAudioElement(n, url);
        this.syncDeckUI(n);
        showToast(`Loaded "${d.track.title}" onto Deck ${n}.`);
      },

      attachAudioElement(n, src) {
        const ctx = this.ensureContext();
        const d = this.decks[n];
        if (!d.audioEl) {
          d.audioEl = new Audio();
          d.audioEl.crossOrigin = 'anonymous';
          d.audioEl.loop = true;
          d.mediaSrc = ctx.createMediaElementSource(d.audioEl);
          d.mediaSrc.connect(d.lowNode);
        }
        d.audioEl.src = src;
        d.audioEl.currentTime = 0;
      },

      togglePlay(n) {
        if (this.decks[n].playing) this.pauseDeck(n);
        else this.playDeck(n);
      },

      playDeck(n) {
        const ctx = this.ensureContext();
        if (!ctx) return;
        const d = this.decks[n];
        d.playing = true;
        if (d.mode === 'file' && d.audioEl) {
          d.audioEl.play().catch(() => {
            showToast(`Could not play audio file on Deck ${n}.`);
            d.playing = false;
            this.syncDeckUI(n);
          });
        } else {
          this.startSynthLoop(n);
        }
        this.syncDeckUI(n);
      },

      pauseDeck(n) {
        const d = this.decks[n];
        d.playing = false;
        clearInterval(d.timer);
        d.timer = null;
        if (d.audioEl) d.audioEl.pause();
        this.syncDeckUI(n);
      },

      cue(n) {
        const d = this.decks[n];
        d.step = 0;
        d.elapsed = 0;
        document.getElementById(`d${n}-time`).textContent = '00:00';
        if (d.mode === 'file' && d.audioEl) {
          d.audioEl.currentTime = 0;
        } else if (this.ensureContext()) {

          this.triggerKick(n, this.ctx.currentTime, 0.42);
        }
        showToast(`Deck ${n} cued to 00:00.`);
      },

      stopAll() {
        [1, 2].forEach(n => { if (this.decks[n].playing) this.pauseDeck(n); });
      },

      startSynthLoop(n) {
        const d = this.decks[n];
        clearInterval(d.timer);
        const stepMs = (60 / d.track.bpm / 4) * 1000;
        this.playSynthStep(n);
        d.timer = setInterval(() => this.playSynthStep(n), stepMs);
      },

      playSynthStep(n) {
        const d = this.decks[n];
        if (!d.playing || !this.ctx) return;
        const now = this.ctx.currentTime;
        const step = d.step % 16;
        const bar = Math.floor(d.step / 16) % 4;
        const pat = STYLE_PATTERNS[d.track.style] || STYLE_PATTERNS.deep;
        const root = d.track.rootHz;
        const barSemitones = [0, -2, 3, -4][bar];
        const barRoot = root * Math.pow(2, barSemitones / 12);

        if (step % 4 === 0) this.triggerKick(n, now, 0.62);

        if (pat.clap[step]) this.triggerClap(n, now, 0.24);

        if (pat.hat[step]) this.triggerHat(n, now, step % 4 === 2 ? 0.14 : 0.065);

        if (pat.bass[step]) this.triggerBass(n, now, barRoot, 0.26);

        if (step === 0 || (bar % 2 === 1 && step === 10)) {
          this.triggerChord(n, now, barRoot * 4, pat.chords, 0.055);
        }

        d.step++;
        d.elapsed += (60 / d.track.bpm / 4);
        document.getElementById(`d${n}-time`).textContent = formatTime(d.elapsed);
      },

      triggerKick(n, time, vel) {
        const d = this.decks[n];
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(145, time);
        o.frequency.exponentialRampToValueAtTime(44, time + 0.11);
        g.gain.setValueAtTime(vel, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        o.connect(g); g.connect(d.lowNode);
        o.start(time); o.stop(time + 0.24);
      },

      triggerClap(n, time, vel) {
        const d = this.decks[n];
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vel, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
        src.connect(bp); bp.connect(g); g.connect(d.lowNode);
        src.start(time); src.stop(time + 0.12);
      },

      triggerHat(n, time, vel) {
        const d = this.decks[n];
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 7200;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vel, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.048);
        src.connect(hp); hp.connect(g); g.connect(d.lowNode);
        src.start(time); src.stop(time + 0.055);
      },

      triggerBass(n, time, freq, vel) {
        const d = this.decks[n];
        const o = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freq, time);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(620, time);
        lp.frequency.exponentialRampToValueAtTime(160, time + 0.16);
        g.gain.setValueAtTime(vel, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.19);
        o.connect(lp); lp.connect(g); g.connect(d.lowNode);
        o.start(time); o.stop(time + 0.2);
      },

      triggerChord(n, time, baseFreq, intervals, vel) {
        const d = this.decks[n];
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1750, time);
        lp.frequency.exponentialRampToValueAtTime(520, time + 0.42);
        const master = this.ctx.createGain();
        master.gain.setValueAtTime(vel, time);
        master.gain.exponentialRampToValueAtTime(0.001, time + 0.48);
        lp.connect(master); master.connect(d.lowNode);

        intervals.forEach(st => {
          const o = this.ctx.createOscillator();
          o.type = 'triangle';
          o.frequency.value = baseFreq * Math.pow(2, st / 12);
          o.connect(lp);
          o.start(time);
          o.stop(time + 0.5);
        });
      },

      sampleEnergy() {
        if (!this.analyser || !this.dataArr) return 0;
        const anyPlaying = this.decks[1].playing || this.decks[2].playing;
        if (!anyPlaying) {
          this.energy *= 0.85;
          return this.energy;
        }
        this.analyser.getByteFrequencyData(this.dataArr);
        let sum = 0;
        for (let i = 0; i < 24; i++) sum += this.dataArr[i];
        const target = Math.min(1, sum / (24 * 175));
        this.energy += (target - this.energy) * 0.35;
        return this.energy;
      }
    };

    export const WaveformRenderer = {
      colors: { w1: '#ff578c', w2: '#f5aa33', idle: 'rgba(255,255,255,0.2)', ink: '#fff', low: '#2dd4bf', mid: '#f5aa33', peak: '#ff578c', empty: '#1a1529' },
      canvases: {},
      init() {
        this.refreshThemeColors();
        [1, 2].forEach(n => {
          const c = document.getElementById(`d${n}-wave`);
          this.canvases[n] = c;
        });
        this.resizeAll();
        window.addEventListener('resize', () => this.resizeAll());
        this.loop();
      },
      refreshThemeColors() {
        const cs = getComputedStyle(document.documentElement);
        this.colors = {
          w1: cs.getPropertyValue('--wave-1-active').trim() || '#ff578c',
          w2: cs.getPropertyValue('--wave-2-active').trim() || '#f5aa33',
          idle: cs.getPropertyValue('--wave-idle').trim() || 'rgba(255,255,255,0.22)',
          ink: cs.getPropertyValue('--ink').trim() || '#ffffff',
          low: cs.getPropertyValue('--meter-low').trim() || '#2dd4bf',
          mid: cs.getPropertyValue('--meter-mid').trim() || '#f5aa33',
          peak: cs.getPropertyValue('--meter-peak').trim() || '#ff578c',
          empty: cs.getPropertyValue('--surface-2').trim() || '#191328'
        };
      },
      resizeAll() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        [1, 2].forEach(n => {
          const c = this.canvases[n];
          if (!c) return;
          const rect = c.getBoundingClientRect();
          const w = Math.max(240, Math.round(rect.width));
          const h = 68;
          c.width = w * dpr;
          c.height = h * dpr;
          c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
        });
      },
      drawDeck(n, energy, reduced) {
        const c = this.canvases[n];
        const d = AudioMixerEngine.decks[n];
        if (!c || !d) return;
        const ctx = c.getContext('2d');
        const w = c.width / Math.min(window.devicePixelRatio || 1, 2);
        const h = 68;
        ctx.clearRect(0, 0, w, h);

        const bars = Math.floor(w / 5);
        const playheadX = w * 0.34;
        const offset = d.mode === 'file' && d.audioEl ? d.audioEl.currentTime * 6.5 : d.step * 0.65;
        const activeColor = n === 1 ? this.colors.w1 : this.colors.w2;
        const boost = reduced ? 1 : (d.playing ? 1 + energy * 0.25 : 0.92);

        for (let i = 0; i < bars; i++) {
          const x = i * 5;
          const t = i * 0.24 + offset + d.seed;
          const shape = Math.abs(Math.sin(t) * 0.55 + Math.sin(t * 2.3 + d.seed) * 0.3 + Math.cos(t * 0.5) * 0.15);
          const barH = Math.max(5, Math.min(h - 6, (shape * 0.85 + 0.14) * h * boost));
          ctx.fillStyle = x < playheadX ? activeColor : this.colors.idle;
          ctx.fillRect(x, (h - barH) / 2, 3, barH);
        }

        ctx.fillStyle = this.colors.ink;
        ctx.fillRect(playheadX - 1, 2, 2, h - 4);

        if (d.playing && !reduced) {
          d.angle = (d.angle + 2.4) % 360;
          document.getElementById(`d${n}-platter`).style.transform = `rotate(${d.angle}deg)`;
        }

        if (d.mode === 'file' && d.audioEl && d.playing) {
          document.getElementById(`d${n}-time`).textContent = formatTime(d.audioEl.currentTime);
        }
      },
      drawVU(energy) {
        const lvlL = Math.round(energy * 12);
        const lvlR = Math.round(Math.min(1, energy * 0.94 + (energy > 0.05 ? 0.06 : 0)) * 12);
        [['vu-left', lvlL], ['vu-right', lvlR]].forEach(([id, lvl]) => {
          const leds = document.getElementById(id).children;
          for (let i = 0; i < leds.length; i++) {
            leds[i].style.backgroundColor = i < lvl
              ? (i >= 10 ? this.colors.peak : (i >= 7 ? this.colors.mid : this.colors.low))
              : this.colors.empty;
          }
        });
      },
      loop() {
        const energy = AudioMixerEngine.sampleEnergy();
        const reduced = REDUCED_MOTION();
        document.documentElement.style.setProperty('--audio-energy', reduced ? '0' : energy.toFixed(3));
        this.drawDeck(1, energy, reduced);
        this.drawDeck(2, energy, reduced);
        this.drawVU(energy);
        requestAnimationFrame(() => this.loop());
      }
    };

    export const BookingController = {
      latestBrief: '',
      init() {
        const form = document.getElementById('booking-form');
        const resetBtn = document.getElementById('bk-reset');

        form.addEventListener('submit', e => {
          e.preventDefault();
          if (!this.validate()) {
            showToast('Please fix the highlighted required fields.');
            return;
          }
          const val = id => document.getElementById(id).value.trim();
          this.latestBrief = [
            'BOOKING INQUIRY — DJ RINK (@djrinkindia)',
            '----------------------------------------',
            `Name:       ${val('bk-name')}`,
            `Venue/Org:  ${val('bk-venue')}`,
            `City:       ${val('bk-city')}`,
            `Event Date: ${val('bk-date')}`,
            `Event Type: ${val('bk-type')}`,
            `Set Length: ${val('bk-length')}`,
            `Budget:     ${val('bk-budget') || 'To be discussed'}`,
            `Phone:      ${val('bk-phone')}`,
            `Notes:      ${val('bk-notes') || 'None'}`
          ].join('\n');

          this.copyBrief();
        });

        form.querySelectorAll('input, select, textarea').forEach(el => {
          el.addEventListener('input', () => {
            const field = el.closest('.field');
            if (field) field.classList.remove('is-invalid');
          });
        });

        resetBtn.addEventListener('click', () => {
          this.latestBrief = '';
          form.querySelectorAll('.field').forEach(f => f.classList.remove('is-invalid'));
        });
      },
      validate() {
        const checks = [
          ['field-name',  'bk-name',  v => v.length >= 2],
          ['field-venue', 'bk-venue', v => v.length >= 2],
          ['field-city',  'bk-city',  v => v.length >= 2],
          ['field-date',  'bk-date',  v => Boolean(v)],
          ['field-type',  'bk-type',  v => Boolean(v)],
          ['field-phone', 'bk-phone', v => v.replace(/\D/g, '').length >= 7]
        ];
        let ok = true;
        let firstInvalid = null;
        checks.forEach(([fieldId, inputId, test]) => {
          const valid = test(document.getElementById(inputId).value.trim());
          const field = document.getElementById(fieldId);
          field.classList.toggle('is-invalid', !valid);
          if (!valid) {
            ok = false;
            if (!firstInvalid) firstInvalid = document.getElementById(inputId);
          }
        });
        if (firstInvalid) firstInvalid.focus();
        return ok;
      },
      copyBrief() {
        if (!this.latestBrief) return;
        const done = () => showToast('Booking brief copied to clipboard.');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(this.latestBrief).then(done).catch(() => this.fallbackCopy(done));
        } else {
          this.fallbackCopy(done);
        }
      },
      fallbackCopy(cb) {
        const ta = document.createElement('textarea');
        ta.value = this.latestBrief;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove();
        cb();
      }
    };

    export function initReveals() {
      const els = document.querySelectorAll('.reveal');
      if (REDUCED_MOTION() || !('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('is-visible'));
        return;
      }
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      els.forEach(el => obs.observe(el));
    }

    export function initAchievements1() {

(function () {
  var phone = matchMedia('(max-width: 640px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('#achievements .ach-row').forEach(function (row) {
    var visible = false, holdUntil = 0;
    function hold() { holdUntil = Date.now() + 6000; }
    ['pointerdown', 'touchstart', 'touchmove', 'touchend', 'wheel', 'focusin'].forEach(function (e) {
      row.addEventListener(e, hold, { passive: true });
    });
    new IntersectionObserver(function (x) { visible = x[0].isIntersecting; }, { threshold: 0.5 }).observe(row);
    setInterval(function () {
      if (!phone.matches || still.matches || !visible || document.hidden || Date.now() < holdUntil) return;
      var cards = row.children, step = cards[1].offsetLeft - cards[0].offsetLeft;
      if (row.scrollLeft >= row.scrollWidth - row.clientWidth - 4) row.scrollTo({ left: 0, behavior: 'smooth' });
      else row.scrollBy({ left: step, behavior: 'smooth' });
    }, 3000);
  });
})();

}
export function initAchievements2() {

document.querySelectorAll('#achievements .ach-row').forEach(function (row) {
  var cards = Array.from(row.children), box = document.createElement('div');
  box.className = 'ach-dots';
  function pos(c) { return Math.min(c.offsetLeft - cards[0].offsetLeft, row.scrollWidth - row.clientWidth); }
  var dots = cards.map(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + cards.length);
    b.addEventListener('click', function () {
      row.dispatchEvent(new Event('pointerdown'));
      row.scrollTo({ left: pos(c), behavior: 'smooth' });
    });
    box.appendChild(b);
    return b;
  });
  function update() {
    var x = row.scrollLeft, best = 0;
    cards.forEach(function (c, i) { if (Math.abs(pos(c) - x) < Math.abs(pos(cards[best]) - x)) best = i; });
    if (x > 4 && x >= row.scrollWidth - row.clientWidth - 4) best = cards.length - 1;
    dots.forEach(function (d, i) { d.setAttribute('aria-current', i === best); });
  }
  row.after(box);
  row.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
});

}
