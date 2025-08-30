import React from "react";
import { View, Text } from "react-native";
import { colors, fonts } from "../theme";

/**
 * Renders one category result:
 * - categoryLabel: human label (e.g., "Country")
 * - entry: { category, expected_gender, raw_value, canonical_value, validity, reason }
 * - letter: round letter
 */
export default function EntryResultRow({ categoryLabel, entry, letter }) {
  const status = entry?.validity; // "valid" | "invalid" | "provisional"
  const icon =
    status === "valid" ? "✅" : status === "provisional" ? "⚠️" : "❌";

  const reasonMap = {
    empty: "Empty",
    wrong_letter: `Must start with "${letter}"`,
    empty_or_wrong_letter: `Empty or wrong letter (${letter})`,
    not_found: "Not found in our list",
    "": "",
  };
  const reason = reasonMap[entry?.reason] ?? entry?.reason ?? "";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.08)",
      }}
    >
      <Text style={{ width: 26, textAlign: "center", fontSize: 16 }}>{icon}</Text>
      <View style={{ flex: 1, marginLeft: 8 }}>
        <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 15 }}>
          {categoryLabel}
          {entry?.expected_gender ? ` (${entry.expected_gender[0].toUpperCase()})` : ""}
        </Text>
        <Text style={{ color: colors.text, fontFamily: fonts.bold, marginTop: 2 }}>
          {entry?.raw_value || "—"}
        </Text>
        {entry?.canonical_value ? (
          <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 12 }}>
            Matched: {entry.canonical_value}
          </Text>
        ) : null}
        {reason ? (
          <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 12 }}>
            {reason}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
