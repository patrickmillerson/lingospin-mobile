// src/screens/ResetPasswordScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Alert } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { performPasswordResetConfirm } from "../api";

export default function ResetPasswordScreen({ navigation, route }) {
  const initialUid = route?.params?.uid || "";
  const initialToken = route?.params?.token || "";

  const [uid, setUid] = useState(initialUid);
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route?.params?.uid) setUid(route.params.uid);
    if (route?.params?.token) setToken(route.params.token);
  }, [route?.params?.uid, route?.params?.token]);

  async function onReset() {
    if (!password || !rePassword) {
      Alert.alert("Missing info", "Enter and confirm your new password.");
      return;
    }
    if (password !== rePassword) {
      Alert.alert("Passwords don’t match", "Please retype the same password.");
      return;
    }
    if (!uid || !token) {
      Alert.alert(
        "Link required",
        "This screen must be opened from your email link so we can include the UID and token automatically."
      );
      return;
    }
    try {
      setLoading(true);
      await performPasswordResetConfirm({ uid, token, new_password: password, re_new_password: rePassword });
      Alert.alert("Password updated", "You can sign in with your new password now.");
      navigation.navigate("Login");
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        (typeof e?.response?.data === "object" ? JSON.stringify(e.response.data) : e?.message) ||
        "Could not reset password.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  }

  const hasLinkParams = Boolean(uid && token);

  return (
    <GradientBackground>
      <TopBar title="Reset password" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18 }}>
        <Card>
          {!hasLinkParams && (
            <>
              <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>UID (from email link)</Text>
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

              <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>Token (from email link)</Text>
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
            </>
          )}

          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: hasLinkParams ? 0 : 14 }}>
            New password
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Min 8 characters"
            placeholderTextColor={colors.textMuted}
            style={{
              marginTop: 8, backgroundColor: colors.inputBg, borderColor: colors.cardBorder,
              borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 12,
              color: colors.text, fontFamily: fonts.regular, fontSize: 16,
            }}
          />

          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>
            Confirm password
          </Text>
          <TextInput
            value={rePassword}
            onChangeText={setRePassword}
            secureTextEntry
            placeholder="Retype password"
            placeholderTextColor={colors.textMuted}
            style={{
              marginTop: 8, backgroundColor: colors.inputBg, borderColor: colors.cardBorder,
              borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 12,
              color: colors.text, fontFamily: fonts.regular, fontSize: 16,
            }}
          />

          <PrimaryButton title="Reset password" style={{ marginTop: 18 }} loading={loading} onPress={onReset} />
        </Card>
      </View>
    </GradientBackground>
  );
}
