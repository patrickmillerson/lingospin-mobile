// src/screens/ForgotPasswordScreen.js
import React, { useState } from "react";
import { View, Text, TextInput, Alert } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { requestPasswordReset } from "../api";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSend() {
    if (!email) {
      Alert.alert("Email required", "Please enter your account email.");
      return;
    }
    try {
      setLoading(true);
      await requestPasswordReset(email);
      Alert.alert(
        "Email sent",
        "If an account exists for this email, you'll receive a link to reset your password on the website.",
        [
          {
            text: "OK",
            onPress: () =>
              navigation.reset({
                index: 0,
                routes: [{ name: "Home" }],
              }),
          },
        ]
      );
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        (typeof e?.response?.data === "object" ? JSON.stringify(e.response.data) : e?.message) ||
        "Could not send reset email.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <GradientBackground>
      <TopBar title="Forgot password" onBack={() => navigation.goBack()} />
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
              marginTop: 8,
              backgroundColor: colors.inputBg,
              borderColor: colors.cardBorder,
              borderWidth: 1,
              borderRadius: radius.lg,
              paddingHorizontal: 14,
              paddingVertical: 12,
              color: colors.text,
              fontFamily: fonts.regular,
              fontSize: 16,
            }}
          />

          <PrimaryButton title="Send reset email" style={{ marginTop: 18 }} loading={loading} onPress={onSend} />
        </Card>
      </View>
    </GradientBackground>
  );
}
