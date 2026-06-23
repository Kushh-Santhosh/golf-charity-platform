import { describe, expect, it } from "vitest";
import {
  calculateTierShares,
  countMatches,
  generateDrawNumbers,
} from "@/lib/draw-engine";

describe("draw engine", () => {
  it("counts duplicate values as a multiset", () => {
    expect(countMatches([10, 10, 20, 30, 40], [10, 20, 20, 30, 45])).toBe(3);
  });

  it("never counts more matches than available drawn values", () => {
    expect(countMatches([7, 7, 7, 7, 7], [7, 7, 8, 9, 10])).toBe(2);
  });

  it("generates five values inside the Stableford range", () => {
    const values = generateDrawNumbers([], "random");
    expect(values).toHaveLength(5);
    expect(values.every((value) => value >= 1 && value <= 45)).toBe(true);
  });

  it("splits the configured prize tiers and includes rollover", () => {
    expect(calculateTierShares(100_00, 25_00)).toEqual({
      5: 65_00,
      4: 35_00,
      3: 25_00,
    });
  });
});
