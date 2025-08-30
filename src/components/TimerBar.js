import React, { useEffect, useRef, useState } from 'react';
import { View, Animated } from 'react-native';
import { colors } from '../theme';

/**
 * Self-submitting round timer.
 * Supports BOTH APIs:
 *   A) seconds + onComplete + startKey
 *   B) totalSec + onExpire + (can re-mount via key)
 * Pause/stop via active={false}.
 *
 * Fix: uses a ref to always call the LATEST handler, so it sees current state.
 */
export default function TimerBar(props) {
  const {
    seconds,
    totalSec,
    onComplete,
    onExpire,
    startKey,       // optional: restart trigger
    active = true,  // optional: pause/resume
    ...rest
  } = props;

  // Normalize props
  const durationSec =
    typeof seconds === 'number'
      ? seconds
      : typeof totalSec === 'number'
      ? totalSec
      : 12;

  const handler = onComplete || onExpire;

  const anim = useRef(new Animated.Value(0)).current; // width in px
  const [boxW, setBoxW] = useState(0);
  const timeoutRef = useRef(null);
  const animRef = useRef(null);

  // 🔑 keep latest callback in a ref so timeout calls fresh state
  const cbRef = useRef(handler);
  useEffect(() => {
    cbRef.current = handler;
  }, [handler]);

  const stopAll = () => {
    if (animRef.current) animRef.current.stop();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  useEffect(() => {
    if (!active) { stopAll(); return; }
    if (!boxW) return; // wait until measured

    // reset to full width
    anim.setValue(boxW);

    // hard guarantee: fire the latest handler via JS timer
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (cbRef.current) cbRef.current();
    }, durationSec * 1000);

    // visual animation
    animRef.current = Animated.timing(anim, {
      toValue: 0,
      duration: durationSec * 1000,
      useNativeDriver: false, // width anim requires non-native driver
    });
    animRef.current.start();

    return stopAll;
    // restart when key-like values change or duration/active changes
  }, [startKey, durationSec, boxW, active]);

  return (
    <View
      onLayout={(e) => setBoxW(e.nativeEvent.layout.width)}
      style={{ height: 10, backgroundColor: '#252650', borderRadius: 6, overflow: 'hidden' }}
      {...rest}
    >
      <Animated.View style={{ height: 10, backgroundColor: colors.accent, width: anim }} />
    </View>
  );
}
