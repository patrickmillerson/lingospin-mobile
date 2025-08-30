// src/utils/voice.js
import * as Speech from "expo-speech";

let cachedVoice = null;

async function pickVoice() {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (!voices || !voices.length) return null;
    const prefOrder = ["en-US", "en-GB", "en"];
    for (const pref of prefOrder) {
      const v = voices.find((vv) => vv.language?.startsWith(pref));
      if (v) return v.identifier || v.name || null;
    }
    const v0 = voices[0];
    return v0?.identifier || v0?.name || null;
  } catch {
    return null;
  }
}

export async function say(text, opts = {}) {
  try {
    await Speech.stop();
    if (!cachedVoice) cachedVoice = await pickVoice();
    const options = {
      language: "en-US",
      pitch: 1.1,
      rate: 1.0,
      ...opts,
    };
    if (cachedVoice) options.voice = cachedVoice;
    Speech.speak(text, options);
  } catch {}
}

export async function sayExcited(text) {
  await say(text, { pitch: 1.3, rate: 1.05 });
}
