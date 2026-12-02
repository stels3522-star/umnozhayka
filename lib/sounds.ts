let audioContext: AudioContext | null = null;
let soundEnabled = true;

type WebkitAudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

function getAudioContext(): AudioContext {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext ??
      (window as WebkitAudioWindow).webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("Web Audio API не поддерживается этим браузером.");
    }

    audioContext = new AudioContextClass();
  }

  return audioContext;
}

/** Включает или выключает все игровые звуки без перезагрузки страницы. */
export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

/** Простой тон заданной частоты и длительности. */
function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.15,
) {
  if (!soundEnabled) return;

  try {
    const ctx = getAudioContext();

    // Браузеры создают AudioContext в состоянии suspended до первого
    // жеста пользователя — возобновляем его перед проигрыванием.
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + duration,
    );

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (error) {
    console.warn("Sound error:", error);
  }
}

/** Правильный ответ — два высоких тона (дзынь-дзынь). */
export function playCorrect() {
  playTone(660, 0.15, "sine", 0.2);
  setTimeout(() => playTone(880, 0.2, "sine", 0.2), 100);
}

/** Неправильный ответ — низкий «бу». */
export function playWrong() {
  playTone(200, 0.3, "sawtooth", 0.15);
  setTimeout(() => playTone(150, 0.3, "sawtooth", 0.15), 150);
}

/** Клик по кнопке — короткий щелчок. */
export function playClick() {
  playTone(800, 0.05, "square", 0.08);
}

/** Победа — мелодия из 4 нот: C5, E5, G5, C6. */
export function playVictory() {
  const notes = [523, 659, 784, 1047];

  notes.forEach((frequency, index) => {
    setTimeout(
      () => playTone(frequency, 0.25, "sine", 0.2),
      index * 150,
    );
  });
}

/** Разблокировка острова — восходящее арпеджио. */
export function playUnlock() {
  playTone(440, 0.15, "sine", 0.15);
  setTimeout(() => playTone(554, 0.15, "sine", 0.15), 100);
  setTimeout(() => playTone(659, 0.2, "sine", 0.15), 200);
}
