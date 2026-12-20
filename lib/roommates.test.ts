import { describe, expect, it } from "vitest";

import {
  QUIZ_QUESTIONS,
  analyzeRoommates,
  scorePair,
  type QuestionId,
  type QuizOptionValue,
  type RoommateProfile,
} from "@/lib/roommates";

function makeAllAnswers(val: QuizOptionValue): Record<QuestionId, QuizOptionValue> {
  return Object.fromEntries(QUIZ_QUESTIONS.map((q) => [q.id, val])) as Record<
    QuestionId,
    QuizOptionValue
  >;
}

describe("roommates compatibility engine", () => {
  it("scores identical profiles at 100% compatibility with zero friction", () => {
    const a: RoommateProfile = { id: "1", nickname: "Navy", colorId: "navy", answers: makeAllAnswers(2) };
    const b: RoommateProfile = { id: "2", nickname: "Green", colorId: "green", answers: makeAllAnswers(2) };

    expect(scorePair(a, b)).toBe(100);
    const res = analyzeRoommates([a, b]);
    expect(res.overallScore).toBe(100);
    expect(res.topFriction).toHaveLength(0);
    expect(res.matrix[0][0]).toBe(100);
    expect(res.matrix[0][1]).toBe(100);
  });

  it("flags opposite sleep schedules as a friction point and includes a compromise rule in the agreement", () => {
    const early: RoommateProfile = {
      id: "1",
      nickname: "Navy",
      colorId: "navy",
      answers: { ...makeAllAnswers(2), sleep: 1 },
    };
    const nightOwl: RoommateProfile = {
      id: "2",
      nickname: "Marigold",
      colorId: "marigold",
      answers: { ...makeAllAnswers(2), sleep: 3 },
    };

    const res = analyzeRoommates([early, nightOwl]);
    expect(res.topFriction.length).toBeGreaterThan(0);
    expect(res.topFriction[0].questionId).toBe("sleep");
    expect(res.topFriction[0].title.en.toLowerCase()).toContain("sleep");
    expect(res.topFriction[0].compromise.en.length).toBeGreaterThan(10);
    expect(res.agreement.quietHours.en.some((rule) => /quiet|11:00/i.test(rule))).toBe(true);
  });

  it("builds a symmetric compatibility matrix for 4 roommates and caps friction at 3", () => {
    const profiles: RoommateProfile[] = [
      { id: "1", nickname: "A", colorId: "navy", answers: makeAllAnswers(1) },
      { id: "2", nickname: "B", colorId: "marigold", answers: makeAllAnswers(3) },
      { id: "3", nickname: "C", colorId: "green", answers: makeAllAnswers(2) },
      { id: "4", nickname: "D", colorId: "brick", answers: makeAllAnswers(1) },
    ];
    const res = analyzeRoommates(profiles);
    expect(res.matrix).toHaveLength(4);
    expect(res.matrix[0][1]).toBe(res.matrix[1][0]);
    expect(res.matrix[0][3]).toBe(100);
    expect(res.matrix[0][1]).toBe(0);
    expect(res.topFriction).toHaveLength(3);
  });
});
