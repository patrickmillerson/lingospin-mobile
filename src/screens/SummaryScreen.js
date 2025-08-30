// src/screens/SummaryScreen.js
import React, { useEffect, useMemo, useRef } from "react";
import { View, Text, ScrollView, Animated } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts } from "../theme";
import { sayExcited } from "../utils/voice";

const REWARD_WIN = 15;
const REWARD_DRAW = 5;
const REWARD_LOSS = 2;

const WIN_LINES = ["Great win!", "Awesome game!", "You crushed it!", "What a victory!"];

function ValuePill({ value, valid, added, align = "left" }) {
  let col = colors.textMuted;
  if (valid === true) col = colors.success;
  else if (valid === false) col = colors.danger;

  return (
    <View
      style={{
        alignSelf: align === "left" ? "flex-start" : "flex-end",
        maxWidth: "100%",
        backgroundColor: "rgba(255,255,255,0.08)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.18)",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
      }}
    >
      <Text
        style={{
          color: col,
          fontFamily: fonts.semibold,
          fontSize: 14,
        }}
        numberOfLines={2}
      >
        {value || "—"} {added ? "★" : ""}
      </Text>
    </View>
  );
}

export default function SummaryScreen({ navigation, route }) {
  const userTotal = route?.params?.totals?.userTotal ?? 0;
  const aiTotal = route?.params?.totals?.aiTotal ?? 0;
  const rowsTotal = route?.params?.rowsTotal ?? 0;
  const level = route?.params?.level ?? "medium";
  const results = route?.params?.results ?? [];
  const elapsedMsTotal = route?.params?.elapsedMsTotal ?? 0;

  const userWon = userTotal > aiTotal;
  const isDraw = userTotal === aiTotal;
  const elapsedSec = Math.max(0, Math.round(elapsedMsTotal / 1000));

  const coinsEarned = useMemo(() => {
    let w = 0, d = 0, l = 0;
    (results || []).forEach((r) => {
      if (r?.winner === "user") w += 1;
      else if (r?.winner === "draw") d += 1;
      else l += 1;
    });
    return w * REWARD_WIN + d * REWARD_DRAW + l * REWARD_LOSS;
  }, [results]);

  const scale = useRef(new Animated.Value(0.6)).current;
  const spokenRef = useRef(false);

  useEffect(() => {
    if (userWon) {
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.25, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1.0, useNativeDriver: true }),
      ]).start();
    }
  }, [userWon, scale]);

  useFocusEffect(
    React.useCallback(() => {
      if (userWon && !spokenRef.current) {
        spokenRef.current = true;
        const line = WIN_LINES[Math.floor(Math.random() * WIN_LINES.length)];
        const t = setTimeout(() => { sayExcited(line); }, 350);
        return () => clearTimeout(t);
      }
      return () => {};
    }, [userWon])
  );

  return (
    <GradientBackground>
      <TopBar title="Summary" onBack={() => navigation.replace("Home")} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
        <View style={{ alignItems: "center", marginTop: 6 }}>
          {userWon ? (
            <Animated.Text
              style={{
                transform: [{ scale }],
                fontFamily: fonts.bold,
                fontSize: 38,
                color: colors.text,
                textAlign: "center",
              }}
            >
              🎉 Great win!
            </Animated.Text>
          ) : isDraw ? (
            <Text
              style={{
                fontFamily: fonts.bold,
                fontSize: 32,
                color: colors.text,
                textAlign: "center",
              }}
            >
              It’s a draw!
            </Text>
          ) : (
            <Text
              style={{
                fontFamily: fonts.bold,
                fontSize: 32,
                color: colors.text,
                textAlign: "center",
              }}
            >
              Nice try!
            </Text>
          )}
          <Text
            style={{
              marginTop: 6,
              fontFamily: fonts.regular,
              fontSize: 16,
              color: colors.textMuted,
              textAlign: "center",
            }}
          >
            Difficulty: {level.toUpperCase()} · Rows: {rowsTotal}
          </Text>
        </View>

        {/* Final tallies */}
        <Card style={{ marginTop: 16 }}>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.text }}>
            Final score
          </Text>
          <View style={{ marginTop: 10, flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 20, color: colors.text }}>
              You
            </Text>
            <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.text }}>
              {userTotal}
            </Text>
          </View>
          <View style={{ marginTop: 6, flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 20, color: colors.text }}>
              AI
            </Text>
            <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.text }}>
              {aiTotal}
            </Text>
          </View>

          <View
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTopWidth: 1,
              borderColor: "rgba(255,255,255,0.12)",
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>
                Total time
              </Text>
              <Text style={{ fontFamily: fonts.bold, color: colors.text }}>
                {elapsedSec} s
              </Text>
            </View>

            <View
              style={{
                marginTop: 8,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>
                Coins earned
              </Text>
              <Text style={{ fontFamily: fonts.bold, color: colors.text }}>
                +{coinsEarned} 🪙
              </Text>
            </View>
          </View>
        </Card>

        {/* Round-by-round details */}
        {results.map((r, idx) => (
          <Card key={`${idx}_${r.letter}`} style={{ marginTop: 16 }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.text }}>
              Round {idx + 1} — Letter {r.letter}
            </Text>
            <Text style={{ color: colors.textMuted, marginTop: 6 }}>
              You: {r.user} pts · AI: {r.ai} pts
            </Text>
            <Text
              style={{
                marginTop: 2,
                color:
                  r.winner === "user"
                    ? colors.success
                    : r.winner === "ai"
                    ? colors.danger
                    : colors.text,
              }}
            >
              {r.winner === "draw"
                ? "Draw"
                : r.winner === "user"
                ? "You won this round"
                : "AI won this round"}
            </Text>

            {/* Category rows */}
            <View
              style={{
                marginTop: 12,
                borderTopWidth: 1,
                borderColor: "rgba(255,255,255,0.12)",
                paddingTop: 8,
              }}
            >
              {r.details.map((d) => (
                <View
                  key={d.key}
                  style={{
                    paddingVertical: 10,
                    borderBottomWidth: 1,
                    borderColor: "rgba(255,255,255,0.08)",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        flex: 1,
                        marginRight: 8,
                        color: colors.text,
                        fontFamily: fonts.semibold,
                        fontSize: 15,
                      }}
                      numberOfLines={2}
                    >
                      {d.label}
                    </Text>

                    <View style={{ flex: 1, marginRight: 8 }}>
                      <ValuePill
                        value={d.userValue}
                        valid={d.userValid}
                        added={d.userAdded}
                        align="left"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <ValuePill
                        value={d.aiValue}
                        valid={d.aiValid}
                        added={d.aiAdded}
                        align="right"
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        ))}

        <PrimaryButton
          title="Play again"
          style={{ marginTop: 18 }}
          onPress={() => navigation.replace("Setup")}
        />
        <PrimaryButton
          title="🏆 Leaderboard"
          style={{
            marginTop: 12,
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.45)",
          }}
          onPress={() => navigation.replace("Leaderboard")}
        />
        <PrimaryButton
          title="Home"
          style={{
            marginTop: 12,
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.45)",
          }}
          onPress={() => navigation.replace("Home")}
        />
      </ScrollView>
    </GradientBackground>
  );
}
