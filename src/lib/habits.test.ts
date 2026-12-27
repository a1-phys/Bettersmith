import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeStreak, daysBefore, startOfDay, toDateOnly } from "./habits.ts";

describe("toDateOnly", () => {
  it("uses the new UK day just after midnight in summer", () => {
    assert.equal(toDateOnly(new Date("2026-07-14T23:30:00Z")), "2026-07-15");
  });

  it("matches UTC in winter", () => {
    assert.equal(toDateOnly(new Date("2026-12-14T23:30:00Z")), "2026-12-14");
    assert.equal(toDateOnly(new Date("2026-12-15T00:00:00Z")), "2026-12-15");
  });
});

describe("daysBefore", () => {
  it("crosses month, year and leap-day boundaries", () => {
    assert.equal(daysBefore("2027-01-01", 1), "2026-12-31");
    assert.equal(daysBefore("2028-03-01", 1), "2028-02-29");
  });

  it("does not skip or repeat a day when the clocks change", () => {
    assert.equal(daysBefore("2026-03-30", 1), "2026-03-29");
    assert.equal(daysBefore("2026-10-26", 1), "2026-10-25");
  });
});

describe("startOfDay", () => {
  it("is 23:00 UTC the evening before in summer", () => {
    assert.equal(startOfDay("2026-07-15"), "2026-07-14T23:00:00Z");
  });

  it("is midnight UTC in winter", () => {
    assert.equal(startOfDay("2026-12-15"), "2026-12-15T00:00:00Z");
  });

  it("is right on the days the clocks change", () => {
    assert.equal(startOfDay("2026-03-29"), "2026-03-29T00:00:00Z");
    assert.equal(startOfDay("2026-03-30"), "2026-03-29T23:00:00Z");
    assert.equal(startOfDay("2026-10-25"), "2026-10-24T23:00:00Z");
    assert.equal(startOfDay("2026-10-26"), "2026-10-26T00:00:00Z");
  });
});

describe("computeStreak", () => {
  const today = "2026-07-15";

  it("is zero with nothing logged", () => {
    assert.equal(computeStreak([], today), 0);
  });

  it("counts back from today, in any order", () => {
    assert.equal(computeStreak(["2026-07-13", "2026-07-15", "2026-07-14"], today), 3);
  });

  it("stays alive until the end of the day after the last log", () => {
    assert.equal(computeStreak(["2026-07-13", "2026-07-14"], today), 2);
  });

  it("ends after a missed day", () => {
    assert.equal(computeStreak(["2026-07-12", "2026-07-13"], today), 0);
    assert.equal(computeStreak(["2026-07-13", "2026-07-15"], today), 1);
  });

  it("continues across a clock change", () => {
    assert.equal(
      computeStreak(["2026-03-28", "2026-03-29", "2026-03-30"], "2026-03-30"),
      3,
    );
  });
});
