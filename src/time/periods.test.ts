import { describe, expect, it } from "vitest";
import { MAX_YEAR, MIN_YEAR } from "./scale";
import { ARCHAEOLOGICAL_AGES, GEOLOGICAL_EPOCHS, periodAt, periodBounds, periodLabel, type TimePeriod } from "./periods";

function expectContiguous(periods: TimePeriod[]) {
  expect(periods[0].startYear).toBe(MIN_YEAR);
  expect(periods.at(-1)!.endYear).toBe(MAX_YEAR);
  for (let i = 1; i < periods.length; i++) {
    expect(periods[i].startYear).toBe(periods[i - 1].endYear);
    expect(periods[i].endYear).toBeGreaterThan(periods[i].startYear);
  }
}

describe("time periods", () => {
  it("cover the full slider range contiguously with no gaps or overlaps", () => {
    expectContiguous(ARCHAEOLOGICAL_AGES);
    expectContiguous(GEOLOGICAL_EPOCHS);
  });

  it("give every band a visible width on the slider scale", () => {
    for (const list of [ARCHAEOLOGICAL_AGES, GEOLOGICAL_EPOCHS]) {
      let total = 0;
      for (const p of list) {
        const b = periodBounds(p);
        expect(b.width).toBeGreaterThan(0.05);
        total += b.width;
      }
      expect(total).toBeCloseTo(1, 5);
    }
  });

  it("look up the active archaeological age across boundaries", () => {
    expect(periodAt(ARCHAEOLOGICAL_AGES, MIN_YEAR)?.id).toBe("pre-stone-age");
    expect(periodAt(ARCHAEOLOGICAL_AGES, -1_799_999)?.id).toBe("paleolithic");
    expect(periodAt(ARCHAEOLOGICAL_AGES, -9_999)?.id).toBe("mesolithic");
    expect(periodAt(ARCHAEOLOGICAL_AGES, -5_999)?.id).toBe("neolithic");
    expect(periodAt(ARCHAEOLOGICAL_AGES, -2_499)?.id).toBe("bronze-age");
    expect(periodAt(ARCHAEOLOGICAL_AGES, -499)?.id).toBe("iron-age");
    expect(periodAt(ARCHAEOLOGICAL_AGES, MAX_YEAR)?.id).toBe("iron-age");
  });

  it("look up the active geological epoch across boundaries", () => {
    expect(periodAt(GEOLOGICAL_EPOCHS, MIN_YEAR)?.id).toBe("miocene");
    expect(periodAt(GEOLOGICAL_EPOCHS, -4_000_000)?.id).toBe("pliocene");
    expect(periodAt(GEOLOGICAL_EPOCHS, -1_000_000)?.id).toBe("pleistocene");
    expect(periodAt(GEOLOGICAL_EPOCHS, -9_699)?.id).toBe("holocene");
    expect(periodAt(GEOLOGICAL_EPOCHS, MAX_YEAR)?.id).toBe("holocene");
  });

  it("abbreviates or hides labels when a band is narrow", () => {
    const meso = ARCHAEOLOGICAL_AGES.find((p) => p.id === "mesolithic")!;
    expect(periodLabel(meso, 90)).toBe("Mesolithic");
    expect(periodLabel(meso, 44)).toBe("Meso.");
    expect(periodLabel(meso, 18)).toBe("");
  });
});
