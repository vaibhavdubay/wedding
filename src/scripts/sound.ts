/**
 * Music made in the browser, so there is no recording to license or download: a tanpura drone,
 * slow flute phrases in raga Bhupali, a bell at each new scene and a dhol during the sangeet and the baraat.
 */

/** The home note, Sa, in hertz. Every other pitch is a ratio of it. */
const SA = 138.6;
const BHUPALI_RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const SA_INDEX = 0;
const UPPER_SA_INDEX = 5;

const VOLUME = 0.55;
const BEAT_SECONDS = 0.16;
const BEATS_PER_PLUCK = 7;
const BEATS_PER_FLUTE_PHRASE = 56;
/** Which of every eight beats the dhol plays, and whether it is the deep or the sharp stroke. */
const DHOL_PATTERN: Record<number, 'deep' | 'sharp'> = { 0: 'deep', 3: 'sharp', 4: 'deep', 6: 'sharp' };
/** A bell's overtones: pitch ratio and loudness. */
const BELL_OVERTONES = [[1, 0.1], [2.76, 0.045], [5.4, 0.02]] as const;

interface Note {
  frequency: number;
  startTime: number;
  duration: number;
  loudness: number;
  /** Seconds to reach full loudness: short for a strike, longer for a breath. */
  attack: number;
  waveform?: OscillatorType;
}

const pickRandom = <T>(options: readonly T[]) => options[Math.floor(Math.random() * options.length)]!;

/**
 * Creates the music, silent until setPlaying(true).
 * Must be called from a tap or key press, or the browser keeps it muted.
 */
export function createSound() {
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0;
  master.connect(audio.createDynamicsCompressor()).connect(audio.destination);

  // A soft echo gives the notes a courtyard to sound in.
  const echo = audio.createDelay(1);
  const echoFeedback = audio.createGain();
  const echoLevel = audio.createGain();
  echo.delayTime.value = 0.37;
  echoFeedback.gain.value = 0.38;
  echoLevel.gain.value = 0.3;
  echo.connect(echoFeedback).connect(echo);
  echo.connect(echoLevel).connect(master);

  /** Renders one plucked tanpura string. Higher harmonics bloom later, which gives the drone its shimmer. */
  function renderTanpuraString(frequency: number) {
    const sampleRate = 22050;
    const buffer = audio.createBuffer(1, sampleRate * 4, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let harmonic = 1; harmonic <= 14; harmonic++) {
      const radiansPerSample = (2 * Math.PI * frequency * harmonic) / sampleRate;
      const bloomTime = 0.02 + harmonic * 0.035;
      const decayTime = 1.7 - harmonic * 0.07;
      const loudness = 0.16 / harmonic ** 0.65;
      for (let i = 0; i < samples.length; i++) {
        const time = i / sampleRate;
        samples[i]! += Math.sin(radiansPerSample * i) * loudness * Math.min(1, time / bloomTime) * Math.exp(-time / decayTime);
      }
    }
    return buffer;
  }
  // Pa, Sa, a second Sa tuned a hair sharp so the two beat gently, and the low Sa.
  const tanpuraStrings = [SA * 0.75, SA, SA * 1.0015, SA / 2].map(renderTanpuraString);

  const noise = audio.createBuffer(1, audio.sampleRate / 10, audio.sampleRate);
  noise.getChannelData(0).forEach((_, i, samples) => { samples[i] = Math.random() * 2 - 1; });

  /** Plays one note that swells, then fades, and returns its oscillator for further shaping. */
  function playNote({ frequency, startTime, duration, loudness, attack, waveform = 'sine' }: Note) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = waveform;
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(loudness, startTime + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    envelope.connect(echo);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.05);
    return oscillator;
  }

  function pluckTanpura(stringIndex: number, startTime: number) {
    const string = audio.createBufferSource();
    const level = audio.createGain();
    string.buffer = tanpuraStrings[stringIndex]!;
    level.gain.value = 0.5;
    string.connect(level).connect(master);
    string.start(startTime);
  }

  let scalePosition = 4;
  /** Wanders up and down the raga for a few notes and settles on Sa. */
  function playFlutePhrase(startTime: number) {
    const noteCount = pickRandom([3, 4, 5, 6]);
    for (let i = 1; i <= noteCount; i++) {
      const isFinalNote = i === noteCount;
      scalePosition = Math.max(0, Math.min(BHUPALI_RATIOS.length - 1, scalePosition + pickRandom([-2, -1, -1, 1, 1, 2])));
      if (isFinalNote) scalePosition = scalePosition > 3 ? UPPER_SA_INDEX : SA_INDEX;
      const frequency = SA * 2 * BHUPALI_RATIOS[scalePosition]!;
      const duration = isFinalNote ? 2.8 : 1.1;
      const flute = playNote({ frequency, startTime, duration, loudness: 0.085, attack: 0.14, waveform: 'triangle' });

      const vibrato = audio.createOscillator();
      const vibratoDepth = audio.createGain();
      vibrato.frequency.value = 5;
      vibratoDepth.gain.setValueAtTime(0, startTime);
      vibratoDepth.gain.linearRampToValueAtTime(frequency * 0.007, startTime + duration * 0.6);
      vibrato.connect(vibratoDepth).connect(flute.frequency);
      vibrato.start(startTime);
      vibrato.stop(startTime + duration);
      startTime += pickRandom([0.55, 0.8, 1.1]);
    }
  }

  function strikeDhol(stroke: 'deep' | 'sharp', startTime: number) {
    const isDeep = stroke === 'deep';
    if (isDeep) {
      const skin = playNote({ frequency: 130, startTime, duration: 0.34, loudness: 0.42, attack: 0.004 });
      skin.frequency.setValueAtTime(130, startTime);
      skin.frequency.exponentialRampToValueAtTime(58, startTime + 0.14);
    }
    const slap = audio.createBufferSource();
    const tone = audio.createBiquadFilter();
    const envelope = audio.createGain();
    slap.buffer = noise;
    tone.type = 'bandpass';
    tone.frequency.value = isDeep ? 420 : 1500;
    envelope.gain.setValueAtTime(isDeep ? 0.16 : 0.22, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.08);
    slap.connect(tone).connect(envelope).connect(master);
    slap.start(startTime);
  }

  let isPlaying = false;
  let hasDhol = false;
  let scheduler = 0;
  let beat = 0;
  let nextBeatTime = 0;

  /** Queues the beats of the next half second. Runs often, so a busy page does not make the music stumble. */
  function scheduleBeats() {
    while (nextBeatTime < audio.currentTime + 0.5) {
      if (beat % BEATS_PER_PLUCK === 0) pluckTanpura((beat / BEATS_PER_PLUCK) % tanpuraStrings.length, nextBeatTime);
      const dholStroke = DHOL_PATTERN[beat % 8];
      if (hasDhol && dholStroke) strikeDhol(dholStroke, nextBeatTime);
      if (!hasDhol && beat % BEATS_PER_FLUTE_PHRASE === 14) playFlutePhrase(nextBeatTime);
      beat++;
      nextBeatTime += BEAT_SECONDS;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (isPlaying) void (document.hidden ? audio.suspend() : audio.resume());
  });

  return {
    /** Fades the music in or out. */
    setPlaying(shouldPlay: boolean) {
      isPlaying = shouldPlay;
      clearInterval(scheduler);
      const now = audio.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(shouldPlay ? VOLUME : 0, now + (shouldPlay ? 1.5 : 0.4));
      if (!shouldPlay) {
        // Sleeps once the fade is over, unless the guest has turned the music back on.
        setTimeout(() => { if (!isPlaying) void audio.suspend(); }, 500);
        return;
      }
      void audio.resume();
      nextBeatTime = Math.max(nextBeatTime, now + 0.1);
      scheduleBeats();
      scheduler = window.setInterval(scheduleBeats, 200);
    },

    /** Marks a new scene: the dhol for the sangeet and the baraat, a single bell for the others. */
    enterScene(sceneId: string) {
      hasDhol = ['sangeet', 'baraat'].includes(sceneId);
      if (!isPlaying || hasDhol) return;
      for (const [ratio, loudness] of BELL_OVERTONES) {
        playNote({ frequency: SA * 6 * ratio, startTime: audio.currentTime + 0.02, duration: 3.2 / Math.sqrt(ratio), loudness, attack: 0.004 });
      }
    },
  };
}
