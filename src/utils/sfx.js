// src/utils/sfx.js
// Minimal, production-safe sound helper (expo-av).
// Uses WAV assets: assets/sfx/spin.wav, choice.wav, coin.wav

import { Audio } from 'expo-av';

import spinWav from '../../assets/sfx/spin.wav';
import choiceWav from '../../assets/sfx/choice.wav';
import coinWav from '../../assets/sfx/coin.wav';

let spinSound = null;
let choiceSound = null;
let coinSound = null;
let ready = false;

export async function initSfx() {
  try {
    // Valid across recent Expo SDKs
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
      staysActiveInBackground: false,
    });

    const [spin, choice, coin] = await Promise.all([
      Audio.Sound.createAsync(spinWav,   { isLooping: true, volume: 0.45 }),
      Audio.Sound.createAsync(choiceWav, { volume: 1.0 }),
      Audio.Sound.createAsync(coinWav,   { volume: 0.9 }),
    ]);

    spinSound = spin.sound;
    choiceSound = choice.sound;
    coinSound = coin.sound;
    ready = true;
  } catch (e) {
    console.warn('SFX init failed:', e);
  }
}

export async function unloadSfx() {
  try {
    await spinSound?.unloadAsync();
    await choiceSound?.unloadAsync();
    await coinSound?.unloadAsync();
  } catch {}
  spinSound = null;
  choiceSound = null;
  coinSound = null;
  ready = false;
}

export async function startSpinSfx() {
  try {
    if (!ready) await initSfx();
    if (spinSound) {
      await spinSound.setPositionAsync(0);
      await spinSound.playAsync();
    }
  } catch (e) {
    console.warn('Spin SFX play failed:', e);
  }
}

export async function stopSpinSfx() {
  try {
    await spinSound?.stopAsync();
  } catch {}
}

export async function playChoiceSfx() {
  try {
    if (!ready) await initSfx();
    await choiceSound?.replayAsync();
  } catch (e) {
    console.warn('Choice SFX play failed:', e);
  }
}

export async function playCoinSfx(times = 1, gapMs = 90) {
  try {
    if (!ready) await initSfx();
    if (!coinSound) return;
    // simple rapid "coin rain"
    for (let i = 0; i < times; i += 1) {
      await coinSound.replayAsync();
      if (i < times - 1) {
        // tiny gap between chimes
        await new Promise(r => setTimeout(r, gapMs));
      }
    }
  } catch (e) {
    console.warn('Coin SFX play failed:', e);
  }
}
