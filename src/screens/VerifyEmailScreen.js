import React, { useState } from "react";
import { View, Text, TextInput, Alert } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { sendActivation, confirmActivation } from "../api";

export default function VerifyEmailScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [uid, setUid] = useState("");
  const [token, setToken] = useState("");
  const [loadingSend, setLoadingSend] = useState(false);
  const [loadingConfirm, setLoadingConfirm] = useState(false);

  async function onSend() {
    if (!email) return Alert.alert("Email required", "Enter your email first.");
    try {
      setLoadingSend(true);
      await sendActivation(email);
      Alert.alert("Sent", "If the email exists, we sent an activation link.");
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        (typeof e?.response?.data === "object" ? JSON.stringify(e.response.data) : e?.message) ||
        "Could not send activation email.";
      Alert.alert("Error", msg);
    } finally {
      setLoadingSend(false);
    }
  }

  async function onConfirm() {
    if (!uid || !token) return Alert.alert("Missing info", "Enter the uid and token from your email link.");
    try {
      setLoadingConfirm(true);
      await confirmActivation({ uid, token });
      Alert.alert("Verified", "Your email is verified. You can sign in now.");
      navigation.goBack();
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        (typeof e?.response?.data === "object" ? JSON.stringify(e.response.data) : e?.message) ||
        "Verification failed.";
      Alert.alert("Error", msg);
    } finally {
      setLoadingConfirm(false);
    }
  }

  return (
    <GradientBackground>
      <TopBar title="Verify account" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18 }}>
        <Card>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            style={{
              marginTop: 8, backgroundColor: colors.inputBg, borderColor: colors.cardBorder,
              borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 12,
              color: colors.text, fontFamily: fonts.regular, fontSize: 16,
            }}
          />

          <PrimaryButton title="Send verification email" style={{ marginTop: 14 }} loading={loadingSend} onPress={onSend} />

          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 18 }}>UID from link</Text>
          <TextInput
            value={uid}
            onChangeText={setUid}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Paste uid"
            placeholderTextColor={colors.textMuted}
            style={{
              marginTop: 8, backgroundColor: colors.inputBg, borderColor: colors.cardBorder,
              borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 12,
              color: colors.text, fontFamily: fonts.regular, fontSize: 16,
            }}
          />

          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>Token from link</Text>
          <TextInput
            value={token}
            onChangeText={setToken}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Paste token"
            placeholderTextColor={colors.textMuted}
            style={{
              marginTop: 8, backgroundColor: colors.inputBg, borderColor: colors.cardBorder,
              borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 12,
              color: colors.text, fontFamily: fonts.regular, fontSize: 16,
            }}
          />

          <PrimaryButton title="Confirm verification" style={{ marginTop: 14 }} loading={loadingConfirm} onPress={onConfirm} />
        </Card>
      </View>
    </GradientBackground>
  );
}
