import React from "react";
import { View } from "react-native";
import { colors, radius, shadow } from "../theme";

export default function Card({ children, style }) {
  return (
    <View
      style={[
        {
          backgroundColor: "rgba(28,29,58,0.7)", // glassy
          borderColor: colors.cardBorder,
          borderWidth: 1,
          borderRadius: radius.xl,
          padding: 18,
        },
        shadow.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}
