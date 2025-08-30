// src/screens/RegisterScreen.js
import React, { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, Alert, TouchableOpacity } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { register } from "../api";

const HOLD_MS = 1800; // how long to hold to verify

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Human check: press-and-hold + tiny math
  const [humanOK, setHumanOK] = useState(false);
  const holdTimerRef = useRef(null);
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [answer, setAnswer] = useState("");
  const mathOk = Number.parseInt(answer, 10) === a + b;

  useEffect(() => {
    // New math challenge each time screen mounts
    setA(2 + Math.floor(Math.random() * 8)); // 2..9
    setB(2 + Math.floor(Math.random() * 8)); // 2..9
    return () => {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, []);

  function onHoldStart() {
    if (humanOK) return;
    holdTimerRef.current = setTimeout(() => {
      setHumanOK(true);
      holdTimerRef.current = null;
    }, HOLD_MS);
  }

  function onHoldEnd() {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }

  async function onRegister() {
    if (!email || !password || !rePassword) {
      Alert.alert("Missing info", "Email and both password fields are required.");
      return;
    }
    if (password !== rePassword) {
      Alert.alert("Passwords don’t match", "Please retype the same password.");
      return;
    }
    if (!humanOK) {
      Alert.alert("Human check", "Press & hold the verify button until it says Verified.");
      return;
    }
    if (!mathOk) {
      Alert.alert("Human check", "Please solve the tiny math question correctly.");
      return;
    }

    try {
      setLoading(true);
      await register({ email, password, re_password: rePassword });
      Alert.alert(
        "Check your email",
        "We sent you an activation link to verify your account on the website.",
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
        "Could not register.";
      Alert.alert("Register failed", msg);
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = humanOK && mathOk && !loading;

  return (
    <GradientBackground>
      <TopBar title="Create account" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18 }}>
        <Card>
          {/* Email */}
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            Email
          </Text>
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

          {/* Password */}
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>
            Password
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Min 8 characters"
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

          {/* Confirm password */}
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

          {/* Simple human checks */}
          <View style={{ marginTop: 16 }}>
            {/* Tiny math */}
            <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 16 }}>
              Quick check: what is {a} + {b}?
            </Text>
            <TextInput
              value={answer}
              onChangeText={setAnswer}
              placeholder="Type your answer"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              style={{
                marginTop: 8,
                backgroundColor: colors.inputBg,
                borderColor: colors.cardBorder,
                borderWidth: 1,
                borderRadius: radius.lg,
                paddingHorizontal: 14,
                paddingVertical: 10,
                color: colors.text,
                fontFamily: fonts.regular,
                fontSize: 16,
              }}
            />

            {/* Press & hold verify */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPressIn={onHoldStart}
              onPressOut={onHoldEnd}
              style={{
                marginTop: 12,
                borderRadius: radius.xl,
                backgroundColor: humanOK ? "rgba(76,175,80,0.22)" : "rgba(255,255,255,0.08)",
                borderWidth: 1,
                borderColor: humanOK ? "rgba(76,175,80,0.55)" : "rgba(255,255,255,0.25)",
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: humanOK ? "#8EF29B" : colors.text,
                  fontFamily: fonts.semibold,
                  fontSize: 16,
                }}
              >
                {humanOK ? "Verified ✅" : "Press & hold ~2s to verify"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Create account */}
          <PrimaryButton
            title="Create account"
            style={{ marginTop: 18 }}
            loading={loading}
            disabled={!canSubmit}
            onPress={onRegister}
          />
        </Card>
      </View>
    </GradientBackground>
  );
}
