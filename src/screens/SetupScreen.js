import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";

const levels = ["easy", "medium", "hard"];
const rowOptions = [3, 5, 10];

export default function SetupScreen({ navigation }) {
  const [level, setLevel] = useState("medium");
  const [rows, setRows] = useState(5);

  return (
    <GradientBackground>
      <TopBar title="Game Setup" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18, paddingTop: 8 }}>
        <Card>
          <Text style={styles.sectionLabel}>Difficulty</Text>
          <View style={styles.rowWrap}>
            {levels.map((lv, idx) => (
              <TouchableOpacity
                key={lv}
                onPress={() => setLevel(lv)}
                style={[
                  styles.pill,
                  { backgroundColor: level === lv ? colors.accent : "rgba(255,255,255,0.25)" },
                  idx !== levels.length - 1 && styles.mr8,
                ]}
              >
                <Text style={{ fontFamily: fonts.semibold, color: level === lv ? "#1b1b1b" : colors.text }}>
                  {lv.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Rows</Text>
          <View style={styles.rowWrap}>
            {rowOptions.map((n, idx) => (
              <TouchableOpacity
                key={n}
                onPress={() => setRows(n)}
                style={[
                  styles.pill,
                  { backgroundColor: rows === n ? colors.accent : "rgba(255,255,255,0.25)" },
                  idx !== rowOptions.length - 1 && styles.mr8,
                ]}
              >
                <Text style={{ fontFamily: fonts.semibold, color: rows === n ? "#1b1b1b" : colors.text }}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <PrimaryButton
          title="Start Game"
          style={{ marginTop: 20 }}
          onPress={() => navigation.replace("Round", { level, rows })}
        />
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { color: colors.text, fontFamily: fonts.semibold, fontSize: 18 },
  rowWrap: { flexDirection: "row", alignItems: "center", marginTop: 10, flexWrap: "wrap" },
  pill: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.lg },
  mr8: { marginRight: 8 },
});
