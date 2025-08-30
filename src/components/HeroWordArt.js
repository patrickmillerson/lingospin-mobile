// src/components/HeroWordArt.js
import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, fonts, radius, shadow } from "../theme";

function Tile({ ch, rotate = 0 }) {
  return (
    <View
      style={{
        width: 46,
        height: 46,
        margin: 6,
        borderRadius: 8,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: `${rotate}deg` }],
        ...shadow.card,
      }}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: "#1B1B1B" }}>{ch}</Text>
    </View>
  );
}

export default function HeroWordArt() {
  const tiles = [
    { ch: "L", r: -5 }, { ch: "I", r: 3 }, { ch: "N", r: 6 }, { ch: "G", r: -7 }, { ch: "O", r: 2 }, { ch: "★", r: -2 },
    { ch: "S", r: 5 }, { ch: "P", r: -4 }, { ch: "I", r: 8 }, { ch: "N", r: 0 }, { ch: "!", r: -6 }, { ch: "★", r: 4 },
    { ch: "A", r: -3 }, { ch: "B", r: 5 }, { ch: "C", r: -1 }, { ch: "D", r: 7 }, { ch: "E", r: -5 }, { ch: "F", r: 4 },
  ];
  return (
    <View
      style={{
        borderRadius: radius.xl,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.25)",
      }}
    >
      <LinearGradient
        colors={["rgba(255,255,255,0.06)", "rgba(255,255,255,0.02)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ height: 190, paddingVertical: 12, justifyContent: "center" }}
      >
        <View style={{ alignItems: "center" }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", width: "100%", justifyContent: "center" }}>
            {tiles.map((t, idx) => (
              <Tile key={idx} ch={t.ch} rotate={t.r} />
            ))}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
