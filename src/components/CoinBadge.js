import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { colors, fonts, radius, shadow } from "../theme";

export default function CoinBadge({ coins, loading, onPressRefresh }) {
  return (
    <TouchableOpacity
      onPress={onPressRefresh}
      disabled={loading}
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.15)",
        borderRadius: radius.xl,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.25)",
        ...shadow.card,
      }}
    >
      <Text style={{ fontSize: 16, marginRight: 6 }}>🪙</Text>
      {loading ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <Text style={{ color: colors.text, fontFamily: fonts.bold }}>{coins ?? "—"}</Text>
      )}
    </TouchableOpacity>
  );
}
