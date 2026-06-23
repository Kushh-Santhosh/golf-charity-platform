import { randomInt } from "node:crypto";

export type DrawMode = "random" | "most_frequent" | "least_frequent";

export function countMatches(entry: number[], drawn: number[]) {
  const remaining = [...drawn];
  let matches = 0;

  for (const score of entry) {
    const index = remaining.indexOf(score);
    if (index >= 0) {
      matches += 1;
      remaining.splice(index, 1);
    }
  }

  return matches;
}

export function generateRandomNumbers() {
  return Array.from({ length: 5 }, () => randomInt(1, 46));
}

export function generateWeightedNumbers(
  scores: number[],
  mode: Exclude<DrawMode, "random">,
) {
  const frequencies = new Map<number, number>();
  for (let value = 1; value <= 45; value += 1) frequencies.set(value, 0);
  for (const score of scores) {
    frequencies.set(score, (frequencies.get(score) ?? 0) + 1);
  }

  const maxFrequency = Math.max(...frequencies.values(), 1);
  const weighted = [...frequencies.entries()].map(([value, frequency]) => ({
    value,
    weight:
      mode === "most_frequent"
        ? frequency + 1
        : maxFrequency - frequency + 1,
  }));
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);

  return Array.from({ length: 5 }, () => {
    let target = randomInt(0, totalWeight);
    for (const item of weighted) {
      target -= item.weight;
      if (target < 0) return item.value;
    }
    return weighted.at(-1)?.value ?? 1;
  });
}

export function generateDrawNumbers(scores: number[], mode: DrawMode) {
  return mode === "random"
    ? generateRandomNumbers()
    : generateWeightedNumbers(scores, mode);
}

export function calculateTierShares(
  prizePoolPence: number,
  rolloverPence: number,
) {
  return {
    5: Math.floor(prizePoolPence * 0.4) + rolloverPence,
    4: Math.floor(prizePoolPence * 0.35),
    3: Math.floor(prizePoolPence * 0.25),
  } as const;
}
