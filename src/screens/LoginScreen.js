// src/screens/LoginScreen.js
import React, { useState } from "react";
import { View, Text, TextInput, Alert, TouchableOpacity } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { login } from "../api";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const { loadProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onLogin() {
    try {
      setLoading(true);
      await login({ email, password });
      await loadProfile();
      Alert.alert("Welcome", "Signed in successfully.");
      navigation.goBack();
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        (typeof e?.response?.data === "object" ? JSON.stringify(e.response.data) : e?.message) ||
        "Please check your credentials.";
      Alert.alert("Login failed", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <GradientBackground>
      <TopBar title="Sign in" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18 }}>
        <Card>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>Email / Username</Text>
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

          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            style={{
              marginTop: 8, backgroundColor: colors.inputBg, borderColor: colors.cardBorder,
              borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 12,
              color: colors.text, fontFamily: fonts.regular, fontSize: 16,
            }}
          />

          <PrimaryButton title="Sign in" style={{ marginTop: 18 }} loading={loading} onPress={onLogin} />

          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>Create account</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
              <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate("VerifyEmail")} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.textMuted }}>Didn’t get verification email? Verify account</Text>
          </TouchableOpacity>
        </Card>
      </View>
    </GradientBackground>
  );
}
