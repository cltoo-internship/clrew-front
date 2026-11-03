// 도트 매트릭스(하프톤) 줄무늬 애니메이션 계산. 좌표·길이·속도 단위는 모두 "칸"(도트 격자 한 칸)이다
export interface HalftoneStreak {
  row: number;
  thickness: number;
  length: number;
  speed: number;
  head: number;
  seed: number;
}

export const HALFTONE_LEVELS = 4;

export const createHalftoneStreak = (
  cols: number,
  rows: number,
  random: () => number = Math.random,
  scattered = false,
): HalftoneStreak => {
  const length = cols * (0.35 + random() * 0.75);
  return {
    row: random() * rows,
    thickness: 2 + random() * 5,
    length,
    speed: 5 + random() * 9,
    // 첫 화면부터 줄무늬가 차 있도록 처음 만들 때는 화면 곳곳에 흩어 둔다
    head: scattered ? random() * (cols + length) : -random() * cols * 0.3,
    seed: random() * 1000,
  };
};

export const advanceHalftoneStreak = (
  streak: HalftoneStreak,
  seconds: number,
  cols: number,
  rows: number,
  random: () => number = Math.random,
): HalftoneStreak =>
  streak.head - streak.length > cols
    ? createHalftoneStreak(cols, rows, random)
    : { ...streak, head: streak.head + streak.speed * seconds };

export const hashNoise = (a: number, b: number, c: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return x - Math.floor(x);
};

const STEP_WIDTH = 4;

// 머리(오른쪽 끝)가 가장 밝고 꼬리로 갈수록, 줄 가운데에서 멀수록 옅어진다.
// 굵기를 STEP_WIDTH 칸마다 다르게 해 줄 가장자리가 계단처럼 보이게 한다
export const getStreakIntensity = (
  streak: HalftoneStreak,
  col: number,
  row: number,
) => {
  const behind = streak.head - col;
  if (behind < 0 || behind > streak.length) return 0;
  const step = Math.floor((col - streak.head) / STEP_WIDTH);
  const thickness =
    streak.thickness * (0.4 + 0.9 * hashNoise(step, streak.seed, 0));
  const vertical = 1 - Math.abs(row - streak.row) / thickness;
  if (vertical <= 0) return 0;
  return vertical * (1 - behind / streak.length);
};

// 0 이면 도트를 그리지 않고, 1~HALFTONE_LEVELS 단계로 끊어 픽셀 느낌을 낸다
export const getHalftoneLevel = (
  streaks: HalftoneStreak[],
  col: number,
  row: number,
  cols: number,
  tick: number,
) => {
  const intensity = Math.min(
    1,
    streaks.reduce(
      (sum, streak) => sum + getStreakIntensity(streak, col, row),
      0,
    ),
  );
  if (intensity === 0) return 0;
  const rightBias = 0.4 + 0.6 * (col / cols);
  const flicker = 0.55 + 0.45 * hashNoise(col, row, tick);
  return Math.round(intensity * rightBias * flicker * HALFTONE_LEVELS);
};
