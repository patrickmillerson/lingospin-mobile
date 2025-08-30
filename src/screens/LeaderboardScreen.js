// src/screens/LeaderboardScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { fetchScoreboard } from "../api";
import { countryCodeToFlagEmoji } from "../utils/flags";

const levels = ["easy", "medium", "hard"];
const rowOptions = [3, 5, 10];

export default function LeaderboardScreen({ navigation }) {
  const [level, setLevel] = useState("medium");
  const [rows, setRows] = useState(5);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const data = await fetchScoreboard({ level, rows, limit: 50 });
      setItems(data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [level, rows]);

  return (
    <GradientBackground>
      <TopBar title="Leaderboard" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18, paddingTop: 8 }}>
        <Card>
          {/* Filters */}
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 16 }}>Difficulty</Text>
          <View style={{ flexDirection: "row", marginTop: 8, marginBottom: 12 }}>
            {levels.map((lv) => (
              <TouchableOpacity
                key={lv}
                onPress={() => setLevel(lv)}
                style={{
                  paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.lg,
                  backgroundColor: level === lv ? colors.accent : "rgba(255,255,255,0.18)",
                  marginRight: 8, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)"
                }}
              >
                <Text style={{ fontFamily: fonts.semibold, color: level === lv ? "#1b1b1b" : colors.text }}>
                  {lv.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 16 }}>Rows</Text>
          <View style={{ flexDirection: "row", marginTop: 8, marginBottom: 8 }}>
            {rowOptions.map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => setRows(n)}
                style={{
                  paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.lg,
                  backgroundColor: rows === n ? colors.accent : "rgba(255,255,255,0.18)",
                  marginRight: 8, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)"
                }}
              >
                <Text style={{ fontFamily: fonts.semibold, color: rows === n ? "#1b1b1b" : colors.text }}>
                  {n}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : items.length === 0 ? (
            <Text style={{ color: colors.textMuted, marginTop: 12 }}>
              No scores yet for {level.toUpperCase()} · {rows} rows.
            </Text>
          ) : (
            <FlatList
              data={items}
              keyExtractor={(item, idx) => String(idx)}
              renderItem={({ item }) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 12,
                    borderBottomColor: "rgba(255,255,255,0.15)",
                    borderBottomWidth: 1
                  }}
                >
                  <Text style={{ width: 36, color: colors.text, fontFamily: fonts.bold, fontSize: 16 }}>
                    {item.rank}
                  </Text>
                  <Text style={{ width: 36, fontSize: 18 }}>
                    {countryCodeToFlagEmoji(item.country)}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>{item.nickname || "—"}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                      {new Date(item.updated_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={{ color: colors.accent, fontFamily: fonts.bold, fontSize: 16 }}>
                      {item.score}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                      {(item.time_ms / 1000).toFixed(1)}s
                    </Text>
                  </View>
                </View>
              )}
            />
          )}

          {/* <PrimaryButton
            title="Play Again"
            style={{ marginTop: 14 }}
            onPress={() => navigation.navigate("Setup")}
          /> */}
        </Card>
      </View>
    </GradientBackground>
  );
}
