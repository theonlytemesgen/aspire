import test from "node:test";
import assert from "node:assert/strict";
import { evaluateEligibility } from "./match.ts";

const criteria = [
  {
    criterion_key: "country_of_residence",
    operator: "in" as const,
    expected_value: ["Ethiopia", "Kenya"],
    is_mandatory: true,
    explanation: "Applicants must live in an eligible country.",
  },
  {
    criterion_key: "education_level",
    operator: "equals" as const,
    expected_value: "secondary",
    is_mandatory: true,
    explanation: "Applicants must be secondary students.",
  },
];

test("marks a profile eligible when all mandatory criteria match", () => {
  const result = evaluateEligibility({
    country_of_residence: "Ethiopia",
    education_level: "secondary",
  }, criteria);

  assert.equal(result.status, "eligible");
  assert.equal(result.matched, 2);
  assert.equal(result.failed, 0);
  assert.equal(result.unknown, 0);
});

test("marks a profile not eligible when a mandatory criterion fails", () => {
  const result = evaluateEligibility({
    country_of_residence: "Ethiopia",
    education_level: "undergraduate",
  }, criteria);

  assert.equal(result.status, "not_eligible");
  assert.equal(result.failed, 1);
});

test("requests review when a mandatory profile field is missing", () => {
  const result = evaluateEligibility({
    country_of_residence: "Ethiopia",
  }, criteria);

  assert.equal(result.status, "needs_review");
  assert.equal(result.unknown, 1);
});

test("does not disqualify a profile for an optional criterion failure", () => {
  const result = evaluateEligibility({
    country_of_residence: "Ethiopia",
    education_level: "secondary",
    graduation_year: 2028,
  }, [
    ...criteria,
    {
      criterion_key: "graduation_year",
      operator: "gte",
      expected_value: 2029,
      is_mandatory: false,
      explanation: "Preferred graduation year.",
    },
  ]);

  assert.equal(result.status, "eligible");
  assert.equal(result.failed, 1);
});

test("does not label an opportunity eligible when no criteria are supplied", () => {
  const result = evaluateEligibility({}, []);

  assert.equal(result.status, "needs_review");
  assert.equal(result.matched, 0);
  assert.equal(result.failed, 0);
  assert.equal(result.unknown, 0);
  assert.deepEqual(result.reasons, []);
});

test("treats whitespace-only profile values as missing information", () => {
  const result = evaluateEligibility({
    country_of_residence: "   ",
    education_level: "secondary",
  }, criteria);

  assert.equal(result.status, "needs_review");
  assert.equal(result.unknown, 1);
  assert.equal(result.matched, 1);
});
