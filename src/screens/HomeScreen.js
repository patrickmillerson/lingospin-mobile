// src/screens/HomeScreen.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  Pressable,
} from "react-native";
import GradientBackground from "../components/GradientBackground";
import PrimaryButton from "../components/PrimaryButton";
import CoinBadge from "../components/CoinBadge";
import HeroWordArt from "../components/HeroWordArt";
import { colors, fonts, radius, shadow } from "../theme";
import { useAuth } from "../context/AuthContext";

export default function HomeScreen({ navigation }) {
  const { user, coins, coinsLoading, refreshCoins, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerH, setHeaderH] = useState(86);

  // simple open/close animation
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: menuOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [menuOpen, anim]);

  // slide + fade
  const sheetStyle = useMemo(
    () => [
      styles.menuSheet,
      {
        top: headerH, // sits right under the header
        opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
        transform: [
          {
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-8, 0],
            }),
          },
        ],
      },
    ],
    [anim, headerH]
  );

  const closeMenu = () => setMenuOpen(false);

  return (
    <GradientBackground>
      <View style={{ flex: 1, padding: 18, paddingTop: 50 }}>
        {/* Header */}
        <View
          style={styles.header}
          onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
        >
          {/* Left: Menu button */}
          <View style={styles.menuBtnWrap}>
            <TouchableOpacity
              onPress={() => setMenuOpen((v) => !v)}
              style={styles.menuBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.menuIcon}>☰</Text>
            </TouchableOpacity>
          </View>

          {/* Center: title/subtitle */}
          <View style={styles.centerHeader}>
            <Text style={styles.title}>LingoSpin</Text>
            <Text style={styles.subtitle}>
              Spin a letter, fill every category, and beat the AI!
            </Text>
          </View>

          {/* Right: user/coins */}
          <View style={styles.rightHeader}>
            {user ? (
              <>
                <Text style={styles.greeting}>
                  Hi{user?.nickname ? `, ${user.nickname}` : ""}!
                </Text>
                <CoinBadge
                  coins={coins}
                  loading={coinsLoading}
                  onPressRefresh={refreshCoins}
                />
              </>
            ) : null}
          </View>
        </View>

        {/* Full-width menu overlay (edge-to-edge) */}
        {menuOpen && (
          <>
            {/* Backdrop to dismiss */}
            <Pressable style={styles.backdrop} onPress={closeMenu} />

            {/* Slide-down sheet */}
            <Animated.View style={sheetStyle}>
              <View style={styles.menuList}>
                {user && (
                  <MenuRow
                    label="Profile"
                    onPress={() => {
                      closeMenu();
                      navigation.navigate("Profile");
                    }}
                  />
                )}

                <MenuRow
                  label="Leaderboard"
                  onPress={() => {
                    closeMenu();
                    navigation.navigate("Leaderboard");
                  }}
                />

                <MenuRow
                  label="How to play ℹ️"
                  onPress={() => {
                    closeMenu();
                    navigation.navigate("HowToPlay");
                  }}
                />

                <MenuRow
                  label="Settings"
                  onPress={() => {
                    closeMenu();
                    navigation.navigate("Settings");
                  }}
                />

                <MenuRow
                  label="New features ✨"
                  onPress={() => {
                    closeMenu();
                    navigation.navigate("NewFeatures");
                  }}
                />

                <MenuRow
                  label="Privacy Policy"
                  onPress={() => {
                    closeMenu();
                    navigation.navigate("PrivacyPolicy");
                  }}
                />

                {user ? (
                  <MenuRow
                    label="Sign out ⎋"
                    onPress={() => {
                      closeMenu();
                      signOut();
                    }}
                  />
                ) : null}
              </View>
            </Animated.View>
          </>
        )}

        <View style={{ marginTop: 18 }}>
          <HeroWordArt />
        </View>

        <PrimaryButton
          title="🎲 Play vs AI"
          style={{ marginTop: 18 }}
          onPress={() => navigation.navigate("Setup")}
        />

        <PrimaryButton
          title="👥 Multiplayer (Real-time)"
          style={{
            marginTop: 12,
            backgroundColor: "rgba(255,255,255,0.08)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.25)",
          }}
          onPress={() =>
            Alert.alert("Coming soon", "Real-time multiplayer is on the way!")
          }
        />

        <PrimaryButton
          title="🏆 Leaderboard"
          style={{
            marginTop: 12,
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.45)",
          }}
          onPress={() => navigation.navigate("Leaderboard")}
        />

        {!user && (
          <>
            <PrimaryButton
              title="Sign in"
              style={{ marginTop: 20 }}
              onPress={() => navigation.navigate("Login")}
            />
            <PrimaryButton
              title="Create account"
              style={{
                marginTop: 12,
                backgroundColor: "transparent",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.45)",
              }}
              onPress={() => navigation.navigate("Register")}
            />
          </>
        )}
      </View>
    </GradientBackground>
  );
}

function MenuRow({ label, onPress }) {
  return (
    <TouchableOpacity style={styles.menuRow} activeOpacity={0.9} onPress={onPress}>
      <Text style={styles.menuRowText}>{label}</Text>
    </TouchableOpacity>
  );
}

const MENU_HEIGHT = 32;

const styles = StyleSheet.create({
  header: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 86,
  },

  // Menu button (still inside header)
  menuBtnWrap: {
    position: "absolute",
    left: 0,
    top: 0,
    zIndex: 20,
  },
  menuBtn: {
    height: MENU_HEIGHT,
    paddingHorizontal: 10,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    ...shadow.card,
  },
  menuIcon: {
    color: colors.text,
    fontSize: 16,
    includeFontPadding: false,
    textAlignVertical: "center",
  },

  // Full-screen backdrop
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    zIndex: 15,
  },

  // Full-width sheet (edge-to-edge: offset the container's 18px padding)
  menuSheet: {
    position: "absolute",
    left: -18,
    right: -18,
    zIndex: 20,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    backgroundColor: "rgba(21,21,21,0.98)",
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    ...shadow.card,
  },
  menuList: {
    paddingVertical: 6,
  },
  menuRow: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.12)",
  },
  menuRowText: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
  },

  centerHeader: { alignItems: "center", justifyContent: "center" },
  rightHeader: { position: "absolute", right: 0, top: 0, alignItems: "flex-end" },

  title: { fontFamily: fonts.bold, color: colors.text, fontSize: 40, textAlign: "center" },
  subtitle: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
    fontSize: 16,
    marginTop: 6,
    textAlign: "center",
  },
  greeting: { color: colors.text, fontFamily: fonts.semibold, marginBottom: 6 },
});
