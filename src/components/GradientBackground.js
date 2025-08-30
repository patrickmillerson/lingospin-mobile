// src/components/GradientBackground.js
import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme";

/**
 * Pure-presentational gradient wrapper.
 * - No hooks or state updates inside render (avoids "useInsertionEffect must not schedule updates").
 * - Replaces web-only styles (e.g., `inset`, `filter`) with RN-safe equivalents.
 * - Decorative "glow" orbs are non-interactive (pointerEvents="none").
 */
export default function GradientBackground({ children, style }) {
  return (
    <View style={[styles.container, style]}>
      {/* Base gradient */}
      <LinearGradient
        colors={[colors.bgTop || "#0E0F21", colors.bgBottom || "#151738"]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Glow orbs */}
      <View pointerEvents="none" style={styles.glowTopRight} />
      <View pointerEvents="none" style={styles.glowBottomLeft} />

      {children}
    </View>
  );
}

const GLOW_A = 320;
const GLOW_B = 260;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Fallback fill so there's no flash before gradient paints
    backgroundColor: colors.bgBottom || "#151738",
  },

  // Top-right purple glow
  glowTopRight: {
    position: "absolute",
    width: GLOW_A,
    height: GLOW_A,
    borderRadius: GLOW_A / 2,
    top: -90,
    right: -90,
    opacity: 0.3,
    backgroundColor: "#7C5CFF",
    // Note: no 'filter: blur(...)' (RN native doesn't support it)
  },

  // Bottom-left teal glow
  glowBottomLeft: {
    position: "absolute",
    width: GLOW_B,
    height: GLOW_B,
    borderRadius: GLOW_B / 2,
    bottom: -80,
    left: -80,
    opacity: 0.22,
    backgroundColor: "#00D1B2",
  },
});
