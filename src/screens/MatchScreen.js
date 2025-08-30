import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Keyboard } from 'react-native';
import { colors, spacing } from '../theme';
import VersusHeader from '../components/VersusHeader';
import LetterSpinner from '../components/LetterSpinner';
import TimerBar from '../components/TimerBar';
import AppButton from '../components/AppButton';
import ResultModal from '../components/ResultModal';
import { CATEGORIES, TIME_PER_CATEGORY } from '../game/config';
import { getAIAnswer } from '../game/ai_words';
import { isValidForCategory } from '../game/validate';
import { tallyScore } from '../game/scoring';

function coinFlip() { return Math.random() < 0.5 ? 'user' : 'ai'; }
function randomLetter() { const s = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; return s[Math.floor(Math.random() * s.length)]; }

export default function MatchScreen() {
  const [starter] = useState(coinFlip());
  const [letter, setLetter] = useState(null);
  const [idx, setIdx] = useState(0);
  const [youScore, setYouScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [input, setInput] = useState('');
  const [startKey, setStartKey] = useState(0);
  const [active, setActive] = useState(true);
  const [showSummary, setShowSummary] = useState(false);
  const [locked, setLocked] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    if (starter === 'ai') {
      const t = setTimeout(() => setLetter(randomLetter()), 800);
      return () => clearTimeout(t);
    }
  }, [starter]);

  useEffect(() => {
    if (letter && inputRef.current) inputRef.current.focus();
  }, [letter, idx]);

  const isLast = idx >= CATEGORIES.length;
  const currentCategory = letter ? CATEGORIES[idx] : null;

  const submit = (wasTimeout = false) => {
    if (!letter || isLast || locked) return;
    setLocked(true);
    setActive(false);

    const cat = currentCategory;
    const userWord = (input || '').trim();

    const startsWith = userWord.toUpperCase().startsWith(letter);
    const yourValid = !wasTimeout && !!userWord && startsWith && isValidForCategory(userWord, cat);

    const aiWord = getAIAnswer(letter, cat);
    const aiValid = !!aiWord;

    const round = { category: cat, letter, yourWord, aiWord, yourValid, aiValid };
    const { youPoint, aiPoint } = tallyScore(round);

    setAnswers((prev) => [...prev, round]);
    setYouScore((s) => s + youPoint);
    setAiScore((s) => s + aiPoint);
    setInput('');

    if (idx + 1 < CATEGORIES.length) {
      setIdx((v) => v + 1);
      setStartKey((k) => k + 1);
      setActive(true);
      setLocked(false);
    } else {
      Keyboard.dismiss();
      setShowSummary(true);
    }
  };

  const onTimer = () => submit(true);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: spacing(2) }}>
      <VersusHeader you={youScore} ai={aiScore} letter={letter} />

      {!letter ? (
        <View style={{ marginTop: spacing(3) }}>
          <Text style={{ color: 'white', fontFamily: 'NunitoBold', fontSize: 18, textAlign: 'center' }}>
            {starter === 'user' ? 'Your turn to spin' : 'AI will spin for a letter…'}
          </Text>
          <LetterSpinner onResult={setLetter} autoSpin={starter === 'ai'} />
        </View>
      ) : isLast ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.muted }}>Calculating results…</Text>
        </View>
      ) : (
        <View style={{ marginTop: spacing(3) }}>
          <Text style={{ color: colors.muted }}>Category {idx + 1} of {CATEGORIES.length}</Text>
          <Text style={{ color: 'white', fontFamily: 'NunitoBold', fontSize: 24, marginTop: 4 }}>{currentCategory}</Text>

          <View style={{ marginTop: spacing(2) }}>
            <TimerBar
              seconds={TIME_PER_CATEGORY}
              onComplete={onTimer}
              startKey={`${letter}-${idx}-${startKey}`}
              active={active}
            />
          </View>

          <View style={{ marginTop: spacing(2), backgroundColor: '#1e2045', borderRadius: 12, padding: 12 }}>
            <Text style={{ color: colors.muted, marginBottom: 6 }}>Enter a word starting with "{letter}"</Text>
            <TextInput
              ref={inputRef}
              value={input}
              onChangeText={setInput}
              autoCapitalize="words"
              autoCorrect={false}
              placeholder={`e.g., ${letter}…`}
              placeholderTextColor="#9599b3"
              onSubmitEditing={() => submit(false)}
              style={{ color: 'white', fontFamily: 'NunitoBold', fontSize: 18 }}
            />
          </View>

          <View style={{ marginTop: spacing(2), flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppButton title="Skip" onPress={() => submit(true)} style={{ flex: 1, marginRight: 8 }} />
            <AppButton title="Submit" onPress={() => submit(false)} style={{ flex: 1, marginLeft: 8 }} />
          </View>
        </View>
      )}

      <ResultModal
        visible={showSummary}
        summary={{ you: youScore, ai: aiScore, rounds: answers }}
        onClose={() => {
          setLetter(null); setIdx(0); setYouScore(0); setAiScore(0); setAnswers([]);
          setShowSummary(false); setStartKey(0); setActive(true); setLocked(false); setInput('');
        }}
      />
    </View>
  );
}
