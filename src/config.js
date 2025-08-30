// src/config.js
import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * VERSION
 * - Pulled from app.json/app.config.js "version"
 * - Fallback to a manual string if not found
 */
export const APP_VERSION =
  (Constants?.expoConfig && Constants.expoConfig.version) ||
  (Constants?.manifest && Constants.manifest.version) ||
  "0.9.0";

/**
 * API BASE
 * Priority:
 * 1) EXPO_PUBLIC_API_BASE (set by EAS build profile)
 * 2) Your local LAN IP (works for device + emulator)
 *
 * To set for production:
 *   eas build -p android --profile production
 * with eas.json:
 *   "env": { "EXPO_PUBLIC_API_BASE": "https://api.yourdomain.com" }
 */
const LAN_DEFAULT = Platform.select({
  ios: "http://192.168.0.17:8000",
  android: "http://192.168.0.17:8000",
  default: "http://192.168.0.17:8000",
});

export const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE && process.env.EXPO_PUBLIC_API_BASE.trim().length
    ? process.env.EXPO_PUBLIC_API_BASE.trim()
    : LAN_DEFAULT;

/**
 * GAME DEFAULTS
 */
export const DEFAULT_DURATION = 60; // seconds per row
export const DEFAULT_LEVEL = "medium"; // "easy" | "medium" | "hard"
