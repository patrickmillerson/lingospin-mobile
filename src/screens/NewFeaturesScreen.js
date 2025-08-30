// src/screens/NewFeaturesScreen.js
import React, { useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";

// You can later fetch this from the backend.
// For now it's static and easy to edit.
const RAW_FEATURES = [
  {
    id: "coins-anim",
    title: "New coin reward animation",
    date: "2025-08-23",
    tag: "New",
    bullets: [
      "Coins fly into your balance with a satisfying sound.",
      "Works on both Android and iOS.",
    ],
  },
  {
    id: "round-voice",
    title: "Round-end voice feedback",
    date: "2025-08-22",
    tag: "New",
    bullets: [
      "Short celebratory voice when you win a row.",
      "Encouraging lines on draws/losses.",
    ],
  },
  {
    id: "scoreboard",
    title: "Scoreboard by level + rows",
    date: "2025-08-21",
    tag: "Improved",
    bullets: [
      "Separate boards for Easy / Medium / Hard.",
      "Filter by 3, 5, or 10 rows.",
      "Ranking: higher score first, then lower total time.",
    ],
  },
  {
    id: "shop-tuning",
    title: "Hints & Extra Time pricing",
    date: "2025-08-20",
    tag: "Tuned",
    bullets: [
      "Hints and extra seconds cost more to keep rounds exciting.",
      "Balanced with win/draw/loss coin rewards.",
    ],
  },
];

function Tag({ text }) {
  const palette = {
    New: { bg: "rgba(76, 175, 80, 0.18)", fg: "#B8F7C1" },
    Improved: { bg: "rgba(33, 150, 243, 0.18)", fg: "#BBDDFF" },
    Tuned: { bg: "rgba(255, 193, 7, 0.18)", fg: "#FFE8A6" },
    Default: { bg: "rgba(255,255,255,0.1)", fg: "#fff" },
  };
  const { bg, fg } = palette[text] || palette.Default;
  return (
    <View style={{ paddingHorizontal: 10, paddingVertical: 4, backgroundColor: bg, borderRadius: 999 }}>
      <Text style={{ color: fg, fontFamily: fonts.semibold, fontSize: 12 }}>{text}</Text>
    </View>
  );
}

export default function NewFeaturesScreen({ navigation }) {
  // Sort newest first
  const features = useMemo(() => {
    return [...RAW_FEATURES].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, []);

  return (
    <GradientBackground>
      <TopBar title="What's New" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
        {features.map((f) => (
          <Card key={f.id} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
                {f.title}
              </Text>
              <Tag text={f.tag || "New"} />
            </View>

            <Text style={{ marginTop: 4, color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12 }}>
              {new Date(f.date).toLocaleDateString()}
            </Text>

            <View style={{ marginTop: 10 }}>
              {f.bullets.map((b, i) => (
                <View key={i} style={{ flexDirection: "row", marginBottom: 6 }}>
                  <Text style={{ color: colors.text, marginRight: 8 }}>•</Text>
                  <Text style={{ flex: 1, color: colors.text, fontFamily: fonts.regular }}>
                    {b}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        ))}

        <PrimaryButton
          title="Got it"
          style={{ marginTop: 8 }}
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </GradientBackground>
  );
}
