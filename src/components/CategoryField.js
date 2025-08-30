import React from "react";
import { View, Text, TextInput } from "react-native";
import { colors, fonts, radius } from "../theme";

export default function CategoryField({ label, placeholder, value, onChangeText, style }) {
  return (
    <View style={[{ marginTop: 12 }, style]}>
      <Text style={{ fontFamily: fonts.semibold, color: colors.text, fontSize: 16 }}>{label}</Text>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="words"
        style={{
          marginTop: 6,
          backgroundColor: colors.inputBg,
          borderColor: colors.cardBorder,
          borderWidth: 1,
          borderRadius: radius.lg,
          paddingHorizontal: 14,
          paddingVertical: 12,
          color: colors.text,
          fontFamily: fonts.regular,
          fontSize: 16,
        }}
      />
    </View>
  );
}