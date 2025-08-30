// src/screens/SettingsScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, Switch } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts } from "../theme";
import { APP_VERSION, API_BASE } from "../config";
import { setSfxEnabled, isSfxEnabled } from "../utils/sfx";
import { setVoiceEnabled, isVoiceEnabled } from "../utils/voice";

const KEY_SFX = "LS_SFX_ENABLED";
const KEY_VOICE = "LS_VOICE_ENABLED";

export default function SettingsScreen({ navigation }) {
  const [sfxOn, setSfxOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const sfx = await AsyncStorage.getItem(KEY_SFX);
        const voice = await AsyncStorage.getItem(KEY_VOICE);
        const sfxVal = sfx === null ? isSfxEnabled() : sfx === "1";
        const voiceVal = voice === null ? isVoiceEnabled() : voice === "1";
        setSfxOn(sfxVal);
        setVoiceOn(voiceVal);
        setSfxEnabled(sfxVal);
        setVoiceEnabled(voiceVal);
      } catch {}
    })();
  }, []);

  async function toggleSfx(value) {
    setSfxOn(value);
    setSfxEnabled(value);
    await AsyncStorage.setItem(KEY_SFX, value ? "1" : "0");
  }
  async function toggleVoice(value) {
    setVoiceOn(value);
    setVoiceEnabled(value);
    await AsyncStorage.setItem(KEY_VOICE, value ? "1" : "0");
  }

  return (
    <GradientBackground>
      <TopBar title="Settings" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18 }}>
        {/* Audio */}
        <Card>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            Audio
          </Text>

          <View
            style={{
              marginTop: 10,
              paddingVertical: 10,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: colors.text, fontFamily: fonts.regular, fontSize: 16 }}>
              Sound effects (SFX)
            </Text>
            <Switch value={sfxOn} onValueChange={toggleSfx} />
          </View>

          <View
            style={{
              marginTop: 6,
              paddingVertical: 10,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: colors.text, fontFamily: fonts.regular, fontSize: 16 }}>
              Voice announcements
            </Text>
            <Switch value={voiceOn} onValueChange={toggleVoice} />
          </View>
        </Card>

        {/* Legal */}
        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            Legal
          </Text>
          <PrimaryButton
            title="Privacy Policy"
            style={{ marginTop: 12, backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(255,255,255,0.35)" }}
            onPress={() => navigation.navigate("PrivacyPolicy")}
          />
          <PrimaryButton
            title="Terms of Use"
            style={{ marginTop: 10, backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(255,255,255,0.35)" }}
            onPress={() => navigation.navigate("TermsOfUse")}
          />
        </Card>

        {/* Account */}
        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            Account
          </Text>
          <Text style={{ color: colors.textMuted, marginTop: 6 }}>
            Update nickname/country or delete your account from the Profile screen.
          </Text>
          <PrimaryButton
            title="Manage account"
            style={{ marginTop: 12, backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(255,255,255,0.35)" }}
            onPress={() => navigation.navigate("Profile")}
          />
        </Card>

        {/* About */}
        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            About
          </Text>
          <Text style={{ color: colors.textMuted, marginTop: 6 }}>
            Version: {APP_VERSION || "—"}
          </Text>
          <Text style={{ color: colors.textMuted, marginTop: 4 }}>
            API base: {API_BASE}
          </Text>
        </Card>
      </View>
    </GradientBackground>
  );
}
