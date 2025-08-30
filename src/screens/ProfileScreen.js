// src/screens/ProfileScreen.js
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  Modal,
  TouchableOpacity,
  FlatList,
} from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors, fonts, radius } from "../theme";
import { useAuth } from "../context/AuthContext";
import { getProfile, updateProfile, deleteAccount } from "../api";
import { COUNTRIES } from "../data/countries";

function stripDiacritics(s) {
  return (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function flagEmojiFromCode(code) {
  const cc = (code || "").toUpperCase();
  if (cc.length !== 2) return "🏳️";
  const A = 0x1f1e6; // 'A'
  const chars = [...cc].map((ch) =>
    String.fromCodePoint(A + (ch.charCodeAt(0) - 65))
  );
  return chars.join("");
}

export default function ProfileScreen({ navigation }) {
  const { coins, coinsLoading, refreshCoins, signOut } = useAuth();

  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");

  // We store the code that will be sent to backend
  const [countryCode, setCountryCode] = useState(""); // e.g., "CW"
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Picker modal state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Delete-confirm modal state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const p = await getProfile().catch(() => null);
        if (p) {
          setEmail(p.email || "");
          setNickname(p.nickname || "");
          setCountryCode((p.country || "").toUpperCase());
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectedCountry = useMemo(() => {
    const code = (countryCode || "").toUpperCase();
    return COUNTRIES.find((c) => c.code === code) || null;
  }, [countryCode]);

  const filtered = useMemo(() => {
    const q = stripDiacritics(query).toLowerCase().trim();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => {
      const n = stripDiacritics(c.name).toLowerCase();
      return n.includes(q) || c.code.toLowerCase().includes(q);
    });
  }, [query]);

  async function onSave() {
    try {
      setSaving(true);
      await updateProfile({
        nickname: nickname,
        country: (countryCode || "").toUpperCase().slice(0, 2),
      });
      await refreshCoins();
      Alert.alert("Saved", "Profile updated.");
      navigation.goBack();
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        (typeof e?.response?.data === "object"
          ? JSON.stringify(e.response.data)
          : e?.message) ||
        "Could not save profile.";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  }

  async function onConfirmDelete() {
    if (!currentPassword.trim()) {
      Alert.alert("Password required", "Please enter your current password to confirm.");
      return;
    }
    try {
      setDeleting(true);
      await deleteAccount(currentPassword.trim()); // Djoser expects { current_password }
      await signOut();
      setDeleteOpen(false);
      setCurrentPassword("");
      Alert.alert("Account deleted", "Your account has been removed.");
      navigation.reset({ index: 0, routes: [{ name: "Home" }] });
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        e?.response?.data?.current_password?.[0] ||
        (typeof e?.response?.data === "object"
          ? JSON.stringify(e.response.data)
          : e?.message) ||
        "Could not delete account.";
      Alert.alert("Error", msg);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <GradientBackground>
      <TopBar title="Your Profile" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, padding: 18 }}>
        <Card>
          {/* Email */}
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            Email
          </Text>
          <TextInput
            value={email}
            editable={false}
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
              opacity: 0.7,
            }}
          />

          {/* Nickname */}
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>
            Nickname
          </Text>
          <TextInput
            value={nickname}
            onChangeText={setNickname}
            placeholder="eg. WordMaster"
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

          {/* Country (picker) */}
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18, marginTop: 14 }}>
            Country
          </Text>
          <TouchableOpacity
            onPress={() => setPickerOpen(true)}
            style={{
              marginTop: 8,
              backgroundColor: colors.inputBg,
              borderColor: colors.cardBorder,
              borderWidth: 1,
              borderRadius: radius.lg,
              paddingHorizontal: 14,
              paddingVertical: 12,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 20, marginRight: 8 }}>
              {flagEmojiFromCode(countryCode)}
            </Text>
            <Text
              numberOfLines={1}
              style={{ color: colors.text, fontFamily: fonts.regular, fontSize: 16, flex: 1 }}
            >
              {selectedCountry ? selectedCountry.name : "Select your country"}
            </Text>
            {!!countryCode && (
              <Text style={{ color: colors.textMuted, fontFamily: fonts.semibold, marginLeft: 8 }}>
                {countryCode.toUpperCase()}
              </Text>
            )}
          </TouchableOpacity>

          <Text style={{ color: colors.textMuted, marginTop: 14 }}>
            Coins: {coinsLoading ? "…" : coins ?? "—"}
          </Text>

          <PrimaryButton
            title={loading ? "Loading…" : "Save changes"}
            style={{ marginTop: 18 }}
            loading={saving || loading}
            onPress={onSave}
          />
        </Card>

        {/* Danger Zone */}
        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
            Danger Zone
          </Text>
          <Text style={{ color: colors.textMuted, marginTop: 6 }}>
            Permanently delete your account and all associated data.
          </Text>

          <PrimaryButton
            variant="danger"
            title="Delete my account"
            onPress={() => setDeleteOpen(true)}
            style={{ marginTop: 12 }}
          />
        </Card>
      </View>

      {/* Country Picker Modal */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.90)",
            justifyContent: "flex-end",
            elevation: 8,
            shadowColor: "#000",
            shadowOpacity: 0.25,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: -2 },
          }}
        >
          <View
            style={{
              maxHeight: "70%",
              backgroundColor: colors.card,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              padding: 16,
              borderTopWidth: 1,
              borderColor: colors.cardBorder,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ flex: 1, color: colors.text, fontFamily: fonts.bold, fontSize: 18 }}>
                Select Country
              </Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)}>
                <Text style={{ color: colors.textMuted, fontFamily: fonts.semibold }}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            {/* Search */}
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search country name or code…"
              placeholderTextColor={colors.textMuted}
              autoCorrect={false}
              autoCapitalize="none"
              style={{
                marginTop: 12,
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

            {/* List */}
            <FlatList
              style={{ marginTop: 8 }}
              data={filtered}
              keyExtractor={(item) => item.code}
              initialNumToRender={20}
              renderItem={({ item }) => {
                const selected = item.code === (countryCode || "").toUpperCase();
                return (
                  <TouchableOpacity
                    onPress={() => {
                      setCountryCode(item.code);
                      setPickerOpen(false);
                    }}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 6,
                      borderRadius: radius.lg,
                      backgroundColor: selected ? "rgba(255,255,255,0.08)" : "transparent",
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontSize: 20, marginRight: 10 }}>
                      {flagEmojiFromCode(item.code)}
                    </Text>
                    <Text
                      style={{
                        color: colors.text,
                        fontFamily: fonts.regular,
                        fontSize: 16,
                        flex: 1,
                      }}
                    >
                      {item.name}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontFamily: fonts.semibold }}>
                      {item.code}
                    </Text>
                  </TouchableOpacity>
                );
              }}
              getItemLayout={(_, index) => ({ length: 48, offset: 48 * index, index })}
            />
          </View>
        </View>
      </Modal>

      {/* Delete confirmation modal — asks for current password */}
      <Modal
        visible={deleteOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setDeleteOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.85)",
            alignItems: "center",
            justifyContent: "center",
            padding: 18,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: colors.card,
              borderRadius: radius.xl,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              padding: 16,
            }}
          >
            <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 18 }}>
              Confirm deletion
            </Text>
            <Text style={{ color: colors.textMuted, marginTop: 6 }}>
              Enter your current password to permanently delete your account.
            </Text>

            <TextInput
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Current password"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              autoCapitalize="none"
              style={{
                marginTop: 12,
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

            <View style={{ flexDirection: "row", marginTop: 14 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <PrimaryButton
                  variant="outline"
                  title="Cancel"
                  onPress={() => {
                    if (!deleting) {
                      setDeleteOpen(false);
                      setCurrentPassword("");
                    }
                  }}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <PrimaryButton
                  variant="danger"
                  title={deleting ? "Deleting…" : "Delete"}
                  loading={deleting}
                  onPress={onConfirmDelete}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </GradientBackground>
  );
}
