import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { colors, fonts } from "../theme";

export default function TopBar({ title, onBack, right }) {
  return (
    <View
      style={{
        paddingTop: 40,
        paddingHorizontal: 16,
        paddingBottom: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.08)",
      }}
    >
      <View style={{ width: 80 }}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={{ paddingVertical: 6, paddingRight: 10 }}>
            <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 16 }}>← Back</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 20 }}>{title}</Text>
      <View style={{ width: 80, alignItems: "flex-end" }}>{right || null}</View>
    </View>
  );
}
