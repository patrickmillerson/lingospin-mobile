import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { colors, fonts, radius, shadow } from "../theme";

export default function LetterSpin({ serverLetter, chooser = "comp", onDone, durationMs = 1200 }) {
  const [display, setDisplay] = useState("?");
  const [spinning, setSpinning] = useState(false);
  const timer = useRef(null);

  function start() {
    if (spinning) return;
    setSpinning(true);
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    timer.current = setInterval(() => setDisplay(letters[Math.floor(Math.random() * letters.length)]), 45);
  }

  function stop() {
    if (timer.current) clearInterval(timer.current);
    setDisplay(String(serverLetter || "?").toUpperCase());
    setSpinning(false);
    onDone && onDone();
  }

  useEffect(() => {
    if (!serverLetter) return;
    start();
    if (chooser !== "you") {
      const safety = setTimeout(stop, durationMs);
      return () => {
        clearTimeout(safety);
        if (timer.current) clearInterval(timer.current);
      };
    }
    return () => timer.current && clearInterval(timer.current);
  }, [serverLetter, chooser]);

  return (
    <View style={{ alignItems: "center", marginTop: 14 }}>
      <View
        style={[
          {
            width: 110,
            height: 110,
            borderRadius: 55,
            backgroundColor: colors.inputBg,
            borderWidth: 2,
            borderColor: colors.cardBorder,
            alignItems: "center",
            justifyContent: "center",
          },
          shadow.card,
        ]}
      >
        <Text style={{ fontFamily: fonts.bold, color: colors.text, fontSize: 48, letterSpacing: 2 }}>{display}</Text>
      </View>
      {chooser === "you" && (
        <TouchableOpacity
          onPress={stop}
          style={{
            marginTop: 12,
            backgroundColor: "rgba(255,255,255,0.22)",
            paddingHorizontal: 18,
            paddingVertical: 10,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.cardBorder,
          }}
        >
          <Text style={{ fontFamily: fonts.semibold, color: colors.text, fontSize: 16 }}>Stop</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
