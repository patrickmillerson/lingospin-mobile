import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * VERSION
 * - Pulled from app.json/app.config.js "version"
 */
export const APP_VERSION = Constants?.expoConfig?.version ?? "1.0.0";

/**
 * API BASE
 * Priority:
 * 1) EXPO_PUBLIC_API_BASE (set by EAS build profile)
 * 2) Local LAN default (handy for dev on device/emulator)
 */
const LAN_DEFAULT = Platform.select({
  ios: "http://192.168.0.25:8000",
  android: "http://192.168.0.25:8000",
  default: "http://192.168.0.25:8000"
});

export const API_BASE =
  (process.env.EXPO_PUBLIC_API_BASE && process.env.EXPO_PUBLIC_API_BASE.trim()) ||
  LAN_DEFAULT;

/**
 * GAME DEFAULTS
 */
export const DEFAULT_DURATION = 60; // seconds per row
export const DEFAULT_LEVEL = "medium"; // "easy" | "medium" | "hard"
