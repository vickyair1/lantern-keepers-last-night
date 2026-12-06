// Sound, made from nothing but oscillators and filtered noise: sea wash
// under everything, soft clicks, a pickup chime, Miso's opinion, the pour,
// the strike, and the lamp's low hum once she burns. No audio files, no
// network, and M silences the whole rock.

export function createSound() {
  let context = null;
  let master = null;
  let muted = false;
  let wavesStarted = false;
  let humStarted = false;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(context.destination);
    return true;
  }

  function tone(frequency, duration, type, gainValue, slideTo) {
    if (!ensureContext()) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, context.currentTime + duration);
    gain.gain.setValueAtTime(gainValue, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }

  function noiseBurst(duration, gainValue, filterFrequency) {
    if (!ensureContext()) return;
    const length = Math.floor(context.sampleRate * duration);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFrequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(gainValue, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
  }

  function startWaves() {
    if (wavesStarted || !ensureContext()) return;
    wavesStarted = true;
    const length = context.sampleRate * 3;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      last = last * 0.97 + (Math.random() * 2 - 1) * 0.08;
      data[i] = last * 2.4;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = context.createGain();
    gain.gain.value = 0.16;
    const swell = context.createOscillator();
    swell.frequency.value = 0.09;
    const swellGain = context.createGain();
    swellGain.gain.value = 0.07;
    swell.connect(swellGain);
    swellGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
    swell.start();
  }

  function startLampHum() {
    if (humStarted || !ensureContext()) return;
    humStarted = true;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = 96;
    const gain = context.createGain();
    gain.gain.value = 0.035;
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
  }

  function play(name) {
    if (muted) return;
    if (name === 'waves') startWaves();
    else if (name === 'click') tone(660, 0.07, 'triangle', 0.12, 520);
    else if (name === 'pickup') {
      tone(784, 0.12, 'sine', 0.16);
      setTimeout(() => tone(1175, 0.16, 'sine', 0.12), 70);
    } else if (name === 'door') {
      noiseBurst(0.22, 0.12, 300);
      tone(180, 0.2, 'sine', 0.1, 120);
    } else if (name === 'unlock') {
      tone(420, 0.08, 'square', 0.06);
      setTimeout(() => tone(840, 0.14, 'triangle', 0.14), 90);
    } else if (name === 'meow') {
      tone(520, 0.32, 'sawtooth', 0.05, 760);
    } else if (name === 'pour') {
      noiseBurst(0.8, 0.1, 900);
    } else if (name === 'strike') {
      noiseBurst(0.12, 0.2, 3200);
      setTimeout(() => tone(220, 0.5, 'sine', 0.14, 330), 110);
    } else if (name === 'lampHum') startLampHum();
    else if (name === 'step') noiseBurst(0.05, 0.03, 500);
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { play, toggleMute, ensureContext };
}
