// Character-by-character Mandarin speech driver.
// Splits passages at Chinese punctuation and pairs Web Speech `onboundary` events
// with a smooth rAF character-beat interpolator (~235 ms per Hanzi at rate 0.88),
// so macOS/iOS Safari neural voices that omit intermediate word boundaries still
// advance character-by-character and beat-for-beat without stalling.
export function createMandarin() {
  const engine = globalThis.speechSynthesis;
  let current = null;
  let rafId = 0;

  function clearTimer() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function stop() {
    clearTimer();
    if (!current) return;
    current = null;
    engine?.cancel();
  }

  function speak(tokens, start, onChar, onEnd, onError) {
    stop();
    if (!engine || !globalThis.SpeechSynthesisUtterance || !tokens.length) {
      onError();
      return;
    }
    const voices = engine.getVoices();
    const voice = voices.find(v => /^zh[-_]CN$/i.test(v.lang)) ||
      voices.find(v => /^(cmn\b|zh(?:$|[-_](?:Hans|Hant|TW|SG|CN|HK)\b))/i.test(v.lang));

    function phrase(first) {
      let next = first;
      let chars = '';
      const starts = [];
      const ends = [];
      do {
        const { word, tail } = tokens[next++];
        starts.push(chars.length);
        chars += word + tail;
        ends.push(chars.length);
        if (/[，。；：！？、]/u.test(tail)) break;
      } while (next < tokens.length && (next - first) < 36);

      const count = next - first;
      const u = new SpeechSynthesisUtterance(chars);
      u.lang = voice?.lang || 'zh-CN';
      if (voice) u.voice = voice;
      u.rate = 0.88;
      current = u;

      let reportedIdx = -1;
      let boundarySeen = false;
      let startedAt = 0;
      const msPerChar = 240;

      function emit(localIdx) {
        const clamped = Math.max(0, Math.min(count - 1, localIdx));
        if (clamped !== reportedIdx) {
          reportedIdx = clamped;
          onChar(first + clamped);
        }
      }

      function tickCadence(now) {
        rafId = 0;
        if (current !== u) return;
        if (!boundarySeen && startedAt > 0) {
          const est = Math.min(count - 1, Math.floor((now - startedAt) / msPerChar));
          if (est > reportedIdx) emit(est);
        }
        rafId = requestAnimationFrame(tickCadence);
      }

      u.onstart = () => {
        if (current !== u) return;
        startedAt = performance.now();
        emit(0);
        clearTimer();
        rafId = requestAnimationFrame(tickCadence);
      };

      u.onboundary = e => {
        if (current !== u || typeof e.charIndex !== 'number') return;
        const i = ends.findIndex(end => e.charIndex < end);
        if (i >= 0) {
          if (i > 0) boundarySeen = true;
          emit(i);
        }
      };

      u.onend = () => {
        if (current !== u) return;
        clearTimer();
        emit(count - 1);
        current = null;
        if (next < tokens.length) phrase(next);
        else onEnd();
      };

      u.onerror = () => {
        if (current === u) {
          clearTimer();
          current = null;
          onError();
        }
      };

      engine.speak(u);
    }

    phrase(Math.max(0, Math.min(tokens.length - 1, start)));
  }

  engine?.getVoices();
  return { speak, stop };
}
