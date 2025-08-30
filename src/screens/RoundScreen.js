// src/screens/RoundScreen.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform, Keyboard, TouchableOpacity, Animated, Dimensions, Easing } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import TimerBar from "../components/TimerBar";
import CategoryField from "../components/CategoryField";
import LetterSpin from "../components/LetterSpin";
import CoinBadge from "../components/CoinBadge";
import { colors, fonts, radius, shadow } from "../theme";
import {
  createAIMatch,
  fetchCategories,
  submitAIMatch,
  submitBestScore,   // scoreboard save
  getCoins,
  buyExtraTime,
  buyHint,
} from "../api";
import { getDeviceId } from "../utils/deviceId";
import { DEFAULT_DURATION } from "../config";
import { say } from "../utils/voice"; // 🔊 per-round voice
import { startSpinSfx, stopSpinSfx, playChoiceSfx, playCoinSfx } from "../utils/sfx"; // 🔊 SFX

function pad2(n) { return n < 10 ? `0${n}` : `${n}`; }
function msToMMSS(ms) { if (ms < 0) ms = 0; const s = Math.ceil(ms / 1000); const m = Math.floor(s / 60); const ss = s % 60; return `${pad2(m)}:${pad2(ss)}`; }

// ---- pricing/constants (UI labels only; server enforces real costs) ----
const EXTRA_TIME_SEC = 15;
const COST_EXTRA_TIME = 30;       // keep in sync with backend
const COST_HINT_OTHER = 15;
const COST_HINT_NAME = 25;

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const { width: W, height: H } = Dimensions.get("window");

// Destination near the top-right coin badge (tweak if needed)
const COIN_TARGET = { x: W - 36, y: 14 };

export default function RoundScreen({ navigation, route }) {
  const level = route?.params?.level || "medium";
  const rowsTotal = route?.params?.rows || 5;

  const [deviceId, setDeviceId] = useState("");
  const [allCategories, setAllCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [matchId, setMatchId] = useState(null);

  const [letter, setLetter] = useState("");
  const [chooser, setChooser] = useState("comp");
  const [revealed, setRevealed] = useState(false);

  const [roundDuration, setRoundDuration] = useState(DEFAULT_DURATION);
  const [roundEndsAt, setRoundEndsAt] = useState(null);
  const [remainMs, setRemainMs] = useState(0);
  const [revealAt, setRevealAt] = useState(null);
  const [elapsedMsTotal, setElapsedMsTotal] = useState(route?.params?.elapsedMsTotal || 0);

  const [answers, setAnswers] = useState({});
  const [rowIndex, setRowIndex] = useState(route?.params?.rowIndex || 1);
  const [userTotal, setUserTotal] = useState(route?.params?.userTotal || 0);
  const [aiTotal, setAiTotal] = useState(route?.params?.aiTotal || 0);
  const [history, setHistory] = useState(route?.params?.history || []);
  const [rowResult, setRowResult] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const submittedRef = useRef(false);

  // coins
  const [coins, setCoins] = useState(null);
  const [coinsLoading, setCoinsLoading] = useState(false);
  const [timeBought, setTimeBought] = useState(false);
  const usedExtraRef = useRef(false);
  const prevCoinsRef = useRef(null);

  // keyboard
  const [kbVisible, setKbVisible] = useState(false);
  useEffect(() => {
    const s = Keyboard.addListener("keyboardDidShow", () => setKbVisible(true));
    const h = Keyboard.addListener("keyboardDidHide", () => setKbVisible(false));
    return () => { s.remove(); h.remove(); };
  }, []);

  const given = useMemo(() => categories.find((c) => c.slug === "given_name"), [categories]);
  const others = useMemo(() => categories.filter((c) => c.slug !== "given_name"), [categories]);

  const labelMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => { map[c.slug] = c.label || c.slug; });
    map["given_name_m"] = "Given Name (M)";
    map["given_name_f"] = "Given Name (F)";
    return map;
  }, [categories]);

  function setAnswer(key, value) { setAnswers((prev) => ({ ...prev, [key]: value })); }

  // -------------- Coins burst overlay --------------
  const [coinSprites, setCoinSprites] = useState([]); // [{tx,ty,sc,op}]
  function triggerCoinBurst(delta = 5) {
    const n = Math.max(3, Math.min(10, delta)); // cap to 10 coins for perf
    const items = [];
    for (let i = 0; i < n; i += 1) {
      const startX = W * 0.5 + (Math.random() * 120 - 60);
      const startY = H * 0.42 + (Math.random() * 80 - 40);
      items.push({
        key: `${Date.now()}_${i}`,
        tx: new Animated.Value(startX),
        ty: new Animated.Value(startY),
        sc: new Animated.Value(0.6 + Math.random() * 0.4),
        op: new Animated.Value(0),
      });
    }
    setCoinSprites(items);

    // kick off animation + sound (ALL JS driver to avoid native/JS mixing crash)
    items.forEach((it, idx) => {
      const dur = 650 + Math.random() * 300;
      const delay = idx * 35;
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(it.op, { toValue: 1, duration: 100, useNativeDriver: false }),
          Animated.timing(it.tx, { toValue: COIN_TARGET.x, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: false }),
          Animated.timing(it.ty, { toValue: COIN_TARGET.y, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: false }),
          Animated.timing(it.sc, { toValue: 0.8, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        ]),
        Animated.timing(it.op, { toValue: 0, duration: 120, useNativeDriver: false }),
      ]).start();
    });

    // chimes
    playCoinSfx(Math.min(5, n), 70);

    // cleanup
    setTimeout(() => setCoinSprites([]), 1500);
  }

  async function refreshCoins({ animateIfGain = true } = {}) {
    try {
      setCoinsLoading(true);
      const before = prevCoinsRef.current ?? coins ?? 0;
      const data = await getCoins(); // auth-only; will 401 if not logged in
      const next = data?.coins ?? 0;
      setCoins(next);
      prevCoinsRef.current = next;

      // if we actually gained coins since last check → burst!
      if (animateIfGain && next > before) {
        const delta = next - before;
        triggerCoinBurst(delta);
      }
    } catch {
      setCoins(null);
    } finally {
      setCoinsLoading(false);
    }
  }

  async function startNewRow() {
    try {
      submittedRef.current = false;
      usedExtraRef.current = false;
      setTimeBought(false);
      setRowResult(null);
      setAnswers({});
      setMatchId(null);

      setLetter("");
      setRevealed(false);
      setRevealAt(null);
      setRoundEndsAt(null);
      setRemainMs(0);
      setChooser(Math.random() < 0.5 ? "you" : "comp");

      const [cats, dev] = await Promise.all([fetchCategories(), getDeviceId()]);
      setDeviceId(dev);
      const enabled = (cats || []).filter((c) => c.enabled !== false);
      setAllCategories(enabled);

      const m = await createAIMatch(level, dev);
      setMatchId(m.match_id);
      setLetter(String(m.letter || "").toUpperCase());
      setRoundDuration(Number(m.duration_sec || DEFAULT_DURATION));

      const subset = enabled.filter((c) => (m.category_slugs || []).includes(c.slug));
      setCategories(subset.length ? subset : enabled);

      // Don't animate on initial page load
      refreshCoins({ animateIfGain: false });
    } catch (e) {
      Alert.alert("Error", `Could not start the round.\n${e?.message || ""}`);
    }
  }

  useEffect(() => { startNewRow(); }, []);

  useEffect(() => {
    if (!revealed || !roundEndsAt || rowResult || submitting) return;
    const id = setInterval(() => { setRemainMs(roundEndsAt - Date.now()); }, 200);
    return () => clearInterval(id);
  }, [revealed, roundEndsAt, rowResult, submitting]);

  function normalizeSessionEntries(session) {
    const raw = session?.entries || [];
    return raw.map((e) => {
      const slug = e.category || e.category_slug || e.category?.slug || "";
      const value = (e.value ?? e.raw_value ?? e.answer ?? "").toString();
      const gender = e.expected_gender || e.gender || e.meta?.gender || null;
      const key = slug === "given_name" && gender
        ? (gender.toLowerCase().startsWith("m") ? "given_name_m" : "given_name_f")
        : slug;

      let valid = null;
      if (typeof e.valid === "boolean") valid = e.valid;
      else if (typeof e.is_valid === "boolean") valid = e.is_valid;
      else if (typeof e.correct === "boolean") valid = e.correct;
      else if (typeof e.score === "number") valid = e.score > 0;
      if (valid === null && typeof e.validity === "string") valid = (e.validity === "valid" || e.validity === "provisional");

      const added = !!(e.meta?.added_by_ai || e.added_by_ai || e.meta?.added || e.reason === "ai_added");
      return { key, slug, gender, value, valid, added };
    });
  }

  function buildRowDetails(res) {
    const userEntries = normalizeSessionEntries(res?.user?.session);
    const aiEntries = normalizeSessionEntries(res?.ai?.session);

    const orderedKeys = [];
    if (given) { orderedKeys.push("given_name_m", "given_name_f"); }
    others.forEach((c) => orderedKeys.push(c.slug));

    const rows = orderedKeys.map((key) => ({
      key, label: labelMap[key] || key,
      userValue: "", userValid: null,
      aiValue: "", aiValid: null,
      userAdded: false, aiAdded: false,
    }));

    const indexByKey = Object.fromEntries(rows.map((r, i) => [r.key, i]));

    userEntries.forEach((ue) => {
      const idx = indexByKey[ue.key];
      if (idx != null) { rows[idx].userValue = ue.value; rows[idx].userValid = ue.valid; rows[idx].userAdded = ue.added; }
      else rows.push({ key: ue.key, label: labelMap[ue.key] || ue.key, userValue: ue.value, userValid: ue.valid, userAdded: ue.added, aiValue: "", aiValid: null, aiAdded: false });
    });

    aiEntries.forEach((ae) => {
      const idx = indexByKey[ae.key];
      if (idx != null) { rows[idx].aiValue = ae.value; rows[idx].aiValid = ae.valid; rows[idx].aiAdded = ae.added; }
      else {
        const existing = rows.findIndex((r) => r.key === ae.key);
        if (existing >= 0) { rows[existing].aiValue = ae.value; rows[existing].aiValid = ae.valid; rows[existing].aiAdded = ae.added; }
        else rows.push({ key: ae.key, label: labelMap[ae.key] || ae.key, userValue: "", userValid: null, userAdded: false, aiValue: ae.value, aiValid: ae.valid, aiAdded: ae.added });
      }
    });

    return rows;
  }

  // ---------- Celebration overlay ----------
  const [showWin, setShowWin] = useState(false);
  const [winMsg, setWinMsg] = useState("Awesome!");
  const winScale = useRef(new Animated.Value(0.2)).current;
  const winOpacity = useRef(new Animated.Value(0)).current;

  function triggerWinCelebration() {
    const phrases = ["Awesome!", "You crushed it!", "Great job!", "Nice win!", "Legend!"];
    setWinMsg(pick(phrases));
    setShowWin(true);
    winScale.setValue(0.2);
    winOpacity.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(winScale, { toValue: 1.15, friction: 3, useNativeDriver: true }),
        Animated.timing(winOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]),
      Animated.spring(winScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.delay(900),
      Animated.timing(winOpacity, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(() => setShowWin(false));
  }

  async function onSubmit(timedOut = false) {
    if (!matchId || submitting || submittedRef.current) return;
    submittedRef.current = true;
    Keyboard.dismiss();

    try {
      setSubmitting(true);

      const clean = (s) => (typeof s === "string" ? s.trim() : "");
      const entries = [];

      const givenCat = categories.find((c) => c.slug === "given_name");
      if (givenCat) {
        const gm = clean(answers["given_m"]);
        const gf = clean(answers["given_f"]);
        if (gm) entries.push({ category_slug: "given_name", raw_value: gm, expected_gender: "masculine" });
        if (gf) entries.push({ category_slug: "given_name", raw_value: gf, expected_gender: "feminine" });
      }
      for (const c of categories) {
        if (c.slug === "given_name") continue;
        const v = clean(answers[c.slug]);
        if (v) entries.push({ category_slug: c.slug, raw_value: v });
      }

      const payload = {
        device_id: deviceId,
        level,
        letter,
        duration_sec: roundDuration || DEFAULT_DURATION,
        used_rewarded_time: usedExtraRef.current,
        timed_out: !!timedOut,
        entries,
      };

      const res = await submitAIMatch(matchId, payload);

      const u = res?.user?.score ?? 0;
      const a = res?.ai?.score ?? 0;
      setUserTotal((t) => t + u);
      setAiTotal((t) => t + a);

      const rowElapsed = revealAt ? Math.max(0, Date.now() - revealAt) : (roundDuration || DEFAULT_DURATION) * 1000;
      setElapsedMsTotal((t) => t + rowElapsed);

      const details = buildRowDetails(res);
      const winner = res?.winner || "draw";
      const rr = { letter, user: u, ai: a, winner, details };
      setRowResult(rr);
      setHistory((h) => [...h, rr]);

      // 🔊 Voice line + celebration per round
      if (winner === "user") {
        say(pick(["Great win!", "Awesome!", "You crushed it!", "Boom! Nice win!"]));
        triggerWinCelebration();
      } else if (winner === "draw") {
        say(pick(["Draw this round.", "So close!", "Even match."]));
      } else {
        say(pick(["AI took this round.", "Next one is yours!", "Keep going!"]));
      }

      // After result, backend may award coins for this match → check & animate if we gained
      await refreshCoins({ animateIfGain: true });
    } catch (e) {
      Alert.alert("Submit failed", `${e?.message || "Unknown error"}${e?.status ? ` (HTTP ${e.status})` : ""}`);
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }

  async function finalizeAndGoToSummary() {
    try {
      await submitBestScore({
        level,
        rows: rowsTotal,
        score: userTotal,
        elapsed_ms: elapsedMsTotal,
      });
    } catch {}
    navigation.replace("Summary", {
      totals: { userTotal, aiTotal },
      rowsTotal,
      level,
      results: history,
      elapsedMsTotal,
    });
  }

  function nextStep() {
    const newRowIndex = rowIndex + 1;
    if (newRowIndex > rowsTotal) {
      finalizeAndGoToSummary();
    } else {
      navigation.replace("Round", {
        level,
        rows: rowsTotal,
        rowIndex: newRowIndex,
        userTotal,
        aiTotal,
        history,
        elapsedMsTotal,
      });
    }
  }

  function onSpinDone() {
    if (!revealed) {
      setRevealed(true);
      setRevealAt(Date.now());
      setTimerKey((k) => k + 1);
      const endsAt = Date.now() + (roundDuration || DEFAULT_DURATION) * 1000;
      setRoundEndsAt(endsAt);
      setRemainMs(endsAt - Date.now());

      // 🔊 stop spinning sound and play choice blip
      stopSpinSfx();
      playChoiceSfx();
    }
  }

  // ---- start/stop SFX while spinner is spinning ----
  useEffect(() => {
    if (matchId && !revealed && !rowResult) {
      startSpinSfx();
    } else {
      stopSpinSfx();
    }
    return () => stopSpinSfx();
  }, [matchId, revealed, rowResult]);

  // ---- purchases ----
  async function onBuyExtraTime() {
    try {
      if (!matchId) return;
      const res = await buyExtraTime(matchId); // {extra_time_sec, coins}
      setCoins(res.coins);
      prevCoinsRef.current = res.coins; // keep ref consistent
      setTimeBought(true);
      usedExtraRef.current = true;

      // Extend timer
      const now = Date.now();
      const remaining = Math.max(0, (roundEndsAt || now) - now);
      const newEnds = now + remaining + res.extra_time_sec * 1000;
      setRoundEndsAt(newEnds);
      setRemainMs(newEnds - now);
      setRoundDuration(Math.ceil((newEnds - now) / 1000));
      setTimerKey((k) => k + 1);
    } catch (e) {
      Alert.alert("Extra time", e?.body?.detail || e?.message || "Could not purchase time.");
    }
  }

  async function onBuyHint({ slug, gender }) {
    try {
      if (!matchId) return;
      const res = await buyHint(matchId, { category_slug: slug, expected_gender: gender || null }); // {hint, coins}
      setCoins(res.coins);
      prevCoinsRef.current = res.coins; // keep ref consistent
      if (slug === "given_name") {
        if (gender === "masculine" && !answers["given_m"]) setAnswer("given_m", res.hint);
        else if (gender === "feminine" && !answers["given_f"]) setAnswer("given_f", res.hint);
      } else {
        if (!answers[slug]) setAnswer(slug, res.hint);
      }
    } catch (e) {
      Alert.alert("Hint", e?.body?.detail || e?.message || "No hint available.");
    }
  }

  const kbAvoidBehavior = Platform.OS === "ios" ? "padding" : "height";

  return (
    <GradientBackground>
      <TopBar
        title={`Round ${rowIndex}/${rowsTotal}`}
        onBack={() => navigation.goBack()}
        right={
          coins !== null ? (
            <CoinBadge coins={coins} loading={coinsLoading} onPressRefresh={() => refreshCoins({ animateIfGain: false })} />
          ) : null
        }
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={kbAvoidBehavior}>
        <View style={{ flex: 1 }}>
          {revealed && !rowResult && (
            <View style={{
              position: "absolute", top: 8, right: 12, zIndex: 10,
              backgroundColor: "rgba(0,0,0,0.35)", borderRadius: 18,
              paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)"
            }}>
              <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 16 }}>
                {msToMMSS(remainMs)}
              </Text>
            </View>
          )}

          {/* Flying coins overlay (non-interactive) */}
          {coinSprites.length > 0 && (
            <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 30 }}>
              {coinSprites.map((c) => (
                <Animated.View
                  key={c.key}
                  style={{
                    position: "absolute",
                    transform: [{ translateX: c.tx }, { translateY: c.ty }, { scale: c.sc }],
                    opacity: c.op,
                  }}
                >
                  <View style={{
                    width: 28, height: 28, borderRadius: 14,
                    alignItems: "center", justifyContent: "center",
                    backgroundColor: "rgba(255,215,0,0.15)",
                    borderWidth: 1, borderColor: "rgba(255,215,0,0.6)"
                  }}>
                    <Text style={{ fontSize: 20 }}>🪙</Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          )}

          {/* Celebration overlay (only when user wins a row) */}
          {showWin && (
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 0, left: 0, right: 0, bottom: 0,
                alignItems: "center",
                justifyContent: "center",
                zIndex: 20,
                opacity: winOpacity,
                transform: [{ scale: winScale }],
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.bold,
                  fontSize: 48,
                  color: colors.accent,
                  textAlign: "center",
                  textShadowColor: "rgba(0,0,0,0.35)",
                  textShadowOffset: { width: 0, height: 2 },
                  textShadowRadius: 8,
                }}
              >
                {winMsg}
              </Text>
              <Text style={{ marginTop: 8, fontFamily: fonts.semibold, color: "#fff", opacity: 0.9 }}>
                + You won this row!
              </Text>
            </Animated.View>
          )}

          <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 8, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
            <Text style={{ fontFamily: fonts.semibold, color: colors.text, fontSize: 18, opacity: 0.9 }}>
              Difficulty: {level.toUpperCase()} · Chooser: {chooser === "you" ? "You" : "Comp"}
            </Text>

            <LetterSpin serverLetter={letter} chooser={chooser} onDone={onSpinDone} />

            {!revealed && (
              <Text style={{ color: colors.textMuted, marginTop: 8, textAlign: "center" }}>
                {chooser === "you" ? "Tap Stop to reveal the letter" : "AI is spinning…"}
              </Text>
            )}

            <TimerBar
              key={timerKey}
              totalSec={roundDuration || DEFAULT_DURATION}
              onExpire={() => onSubmit(true)}
              active={revealed && !!matchId && !rowResult && !submitting}
            />

            {/* Extra time button (auth-only) */}
            {revealed && !rowResult && coins !== null && (
              <TouchableOpacity
                disabled={timeBought || coins < COST_EXTRA_TIME}
                onPress={onBuyExtraTime}
                style={{
                  alignSelf: "flex-end",
                  marginTop: 10,
                  backgroundColor: "rgba(255,255,255,0.18)",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.25)",
                  opacity: timeBought || coins < COST_EXTRA_TIME ? 0.6 : 1
                }}
              >
                <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>
                  ⏱ +{EXTRA_TIME_SEC}s ({COST_EXTRA_TIME}🪙)
                </Text>
              </TouchableOpacity>
            )}

            <Card style={{ marginTop: 16 }}>
              {categories.find((c) => c.slug === "given_name") && (
                <View>
                  <Text style={{ fontFamily: fonts.semibold, color: colors.text, fontSize: 18, marginBottom: 6 }}>
                    Given Name
                  </Text>

                  {/* hint buttons for names (auth-only) */}
                  {coins !== null && (
                    <View style={{ flexDirection: "row", marginBottom: 6 }}>
                      <TouchableOpacity
                        onPress={() => onBuyHint({ slug: "given_name", gender: "masculine" })}
                        disabled={coins < COST_HINT_NAME}
                        style={{ marginRight: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)", backgroundColor: "rgba(255,255,255,0.12)", opacity: coins < COST_HINT_NAME ? 0.6 : 1 }}
                      >
                        <Text style={{ color: colors.text }}>💡 (M) {COST_HINT_NAME}🪙</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => onBuyHint({ slug: "given_name", gender: "feminine" })}
                        disabled={coins < COST_HINT_NAME}
                        style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)", backgroundColor: "rgba(255,255,255,0.12)", opacity: coins < COST_HINT_NAME ? 0.6 : 1 }}
                      >
                        <Text style={{ color: colors.text }}>💡 (F) {COST_HINT_NAME}🪙</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  <CategoryField
                    label="Masculine"
                    placeholder={`Starts with ${revealed ? letter : "?"}`}
                    value={answers["given_m"] || ""}
                    onChangeText={(t) => setAnswer("given_m", t)}
                  />
                  <CategoryField
                    label="Feminine"
                    placeholder={`Starts with ${revealed ? letter : "?"}`}
                    value={answers["given_f"] || ""}
                    onChangeText={(t) => setAnswer("given_f", t)}
                  />
                </View>
              )}

              {categories.filter((c) => c.slug !== "given_name").map((c) => (
                <View key={c.slug} style={{ marginTop: 8 }}>
                  <CategoryField
                    label={c.label}
                    placeholder={`Starts with ${revealed ? letter : "?"}`}
                    value={answers[c.slug] || ""}
                    onChangeText={(t) => setAnswer(c.slug, t)}
                  />
                  {coins !== null && (
                    <TouchableOpacity
                      onPress={() => onBuyHint({ slug: c.slug })}
                      disabled={coins < COST_HINT_OTHER}
                      style={{ alignSelf: "flex-start", marginTop: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)", backgroundColor: "rgba(255,255,255,0.12)", opacity: coins < COST_HINT_OTHER ? 0.6 : 1 }}
                    >
                      <Text style={{ color: colors.text }}>💡 Hint ({COST_HINT_OTHER}🪙)</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </Card>

            {!rowResult ? (
              <PrimaryButton
                title={revealed ? "Submit Row" : "Reveal letter to start"}
                style={{ marginTop: 18 }}
                loading={submitting}
                onPress={() => revealed && onSubmit(false)}
                disabled={!revealed || submitting}
              />
            ) : (
              <Card style={{ marginTop: 18 }}>
                <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 18 }}>
                  Row Result — Letter {letter}
                </Text>
                <Text style={{ color: colors.textMuted, marginTop: 6 }}>
                  You: {rowResult.user} pts · AI: {rowResult.ai} pts
                </Text>
                <Text style={{
                  color: rowResult.winner === "user" ? colors.success : rowResult.winner === "ai" ? colors.danger : colors.text,
                  marginTop: 4
                }}>
                  {rowResult.winner === "draw" ? "It's a draw!" : rowResult.winner === "user" ? "You won this row!" : "AI won this row."}
                </Text>

                <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 16, marginTop: 10 }}>
                  Totals — You {userTotal} · AI {aiTotal}
                </Text>

                <PrimaryButton
                  title={rowIndex >= rowsTotal ? "See Summary" : "Next Row"}
                  style={{ marginTop: 12, backgroundColor: "transparent" }}
                  onPress={nextStep}
                />
              </Card>
            )}
          </ScrollView>

          {kbVisible && !rowResult && (
            <TouchableOpacity
              onPress={() => Keyboard.dismiss()}
              activeOpacity={0.9}
              style={{
                position: "absolute", right: 16, bottom: 16,
                backgroundColor: "rgba(255,255,255,0.15)", paddingHorizontal: 14, paddingVertical: 10,
                borderRadius: radius.xl, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)", ...shadow.card
              }}
            >
              <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>Hide keyboard ⤵</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}
