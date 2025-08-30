// src/screens/HowToPlayScreen.js
import React from "react";
import { View, Text, ScrollView } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";

export default function HowToPlayScreen({ navigation }) {
  return (
    <GradientBackground>
      <TopBar title="How to play" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
        <Card>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 20 }}>
            Goal
          </Text>
          <Text style={{ color: colors.textMuted, marginTop: 6, lineHeight: 22 }}>
            Get more points than the AI by filling in valid words that start with the given
            letter — quicker is better!
          </Text>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 20 }}>
            Basics
          </Text>
          <View style={{ marginTop: 8 }}>
            <Text style={itemText}>🎛️ Choose difficulty and number of rows.</Text>
            <Text style={itemText}>🎡 Spin to reveal a letter.</Text>
            <Text style={itemText}>✍️ Fill every category with a word starting with that letter.</Text>
            <Text style={itemText}>⏱️ Beat the timer to avoid auto-submit.</Text>
            <Text style={itemText}>🤖 The AI plays too — highest row score wins the row.</Text>
          </View>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 20 }}>
            Scoring & rounds
          </Text>
          <View style={{ marginTop: 8 }}>
            <Text style={itemText}>🏁 Each row is scored for you and the AI.</Text>
            <Text style={itemText}>🏆 Win rows to pull ahead — final summary shows total score.</Text>
            <Text style={itemText}>⏳ Summary also shows your total time (in seconds) and coins earned.</Text>
          </View>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 20 }}>
            Power-ups (coins)
          </Text>
          <View style={{ marginTop: 8 }}>
            <Text style={itemText}>⏱️ Extra time: +15s — costs 30 🪙</Text>
            <Text style={itemText}>💡 Hint (names): costs 25 🪙</Text>
            <Text style={itemText}>💡 Hint (other categories): costs 15 🪙</Text>
          </View>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 20 }}>
            Polish & feedback
          </Text>
          <View style={{ marginTop: 8 }}>
            <Text style={itemText}>🔊 Spinner & choice sounds; voice lines after each round and at win.</Text>
            <Text style={itemText}>🎉 Animated win banners and coin fly-in on rewards.</Text>
            <Text style={itemText}>👥 Multiplayer (real-time) — coming soon.</Text>
          </View>
        </Card>

        <PrimaryButton
          title="Start a game"
          style={{ marginTop: 16 }}
          onPress={() => navigation.navigate("Setup")}
        />
      </ScrollView>
    </GradientBackground>
  );
}

const itemText = {
  color: colors.text,
  fontFamily: fonts.regular,
  lineHeight: 22,
  marginTop: 6,
};
