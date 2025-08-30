import React from "react";
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius, fonts, shadow } from "../theme";

export default function PrimaryButton({
  title,
  onPress,
  disabled,
  loading,
  style,
  variant = "primary", // "primary" | "danger" | "outline"
}) {
  const isDisabled = disabled || loading;

  // palette per variant
  const palettes = {
    primary: {
      colors: [colors.accent || "#FDCB6E", colors.accent2 || "#6C5CE7"],
      text: "#1B1B1B",
      border: "transparent",
      useGradient: true,
    },
    danger: {
      colors: ["#EF5350", "#C62828"], // red -> deep red
      text: "#FFFFFF",
      border: "#B71C1C",
      useGradient: true,
    },
    outline: {
      colors: ["transparent", "transparent"],
      text: colors.text || "#FFFFFF",
      border: "rgba(255,255,255,0.35)",
      useGradient: false,
    },
  };

  const p = palettes[variant] || palettes.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        { borderRadius: radius.xl, borderWidth: p.border === "transparent" ? 0 : 1, borderColor: p.border },
        shadow.card,
        style,
        isDisabled && { opacity: 0.75 },
      ]}
    >
      {p.useGradient ? (
        <LinearGradient
          colors={p.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingVertical: 14,
            paddingHorizontal: 18,
            borderRadius: radius.xl,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {loading ? (
            <ActivityIndicator color={variant === "danger" ? "#FFF" : "#1B1B1B"} />
          ) : (
            <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: p.text }}>{title}</Text>
          )}
        </LinearGradient>
      ) : (
        <Text
          style={{
            paddingVertical: 14,
            paddingHorizontal: 18,
            borderRadius: radius.xl,
            textAlign: "center",
            fontFamily: fonts.bold,
            fontSize: 18,
            color: p.text,
          }}
        >
          {loading ? "…" : title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
