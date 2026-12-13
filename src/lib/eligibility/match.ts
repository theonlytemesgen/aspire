export type EligibilityOperator =
  | "equals"
  | "not_equals"
  | "in"
  | "not_in"
  | "gte"
  | "lte"
  | "contains"
  | "unknown";

export type EligibilityCriterion = {
  criterion_key: string;
  operator: EligibilityOperator;
  expected_value: unknown;
  is_mandatory: boolean;
  explanation: string;
};

export type EligibilityResult = {
  status: "eligible" | "not_eligible" | "needs_review";
  matched: number;
  failed: number;
  unknown: number;
  reasons: Array<{
    key: string;
    status: "matched" | "failed" | "unknown";
    mandatory: boolean;
    explanation: string;
  }>;
};

function normalize(value: unknown): unknown {
  return typeof value === "string" ? value.trim().toLocaleLowerCase() : value;
}

function isMissing(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === "string" && value.trim() === "");
}

function evaluate(actual: unknown, operator: EligibilityOperator, expected: unknown): "matched" | "failed" | "unknown" {
  if (isMissing(actual) || isMissing(expected)) {
    return "unknown";
  }

  const a = normalize(actual);
  const e = normalize(expected);

  switch (operator) {
    case "equals":
      return a === e ? "matched" : "failed";
    case "not_equals":
      return a !== e ? "matched" : "failed";
    case "in": {
      if (!Array.isArray(expected)) return "unknown";
      const choices = expected.map(normalize);
      const values = Array.isArray(actual) ? actual.map(normalize) : [a];
      return values.some((value) => choices.includes(value)) ? "matched" : "failed";
    }
    case "not_in": {
      if (!Array.isArray(expected)) return "unknown";
      const choices = expected.map(normalize);
      const values = Array.isArray(actual) ? actual.map(normalize) : [a];
      return values.some((value) => choices.includes(value)) ? "failed" : "matched";
    }
    case "gte":
    case "lte": {
      const actualNumber = Number(actual);
      const expectedNumber = Number(expected);
      if (!Number.isFinite(actualNumber) || !Number.isFinite(expectedNumber)) return "unknown";
      return operator === "gte"
        ? actualNumber >= expectedNumber ? "matched" : "failed"
        : actualNumber <= expectedNumber ? "matched" : "failed";
    }
    case "contains": {
      if (Array.isArray(actual)) {
        return actual.map(normalize).includes(e) ? "matched" : "failed";
      }
      if (typeof actual === "string" && typeof expected === "string") {
        return actual.toLocaleLowerCase().includes(expected.toLocaleLowerCase()) ? "matched" : "failed";
      }
      return "unknown";
    }
    case "unknown":
    default:
      return "unknown";
  }
}

/**
 * Evaluates only the supplied, explicit eligibility criteria.
 * Missing profile fields never count as a pass or a failure.
 */
export function evaluateEligibility(
  profile: Record<string, unknown>,
  criteria: EligibilityCriterion[],
): EligibilityResult {
  const reasons = criteria.map((criterion) => ({
    key: criterion.criterion_key,
    status: evaluate(
      profile[criterion.criterion_key],
      criterion.operator,
      criterion.expected_value,
    ),
    mandatory: criterion.is_mandatory,
    explanation: criterion.explanation,
  }));

  const matched = reasons.filter((reason) => reason.status === "matched").length;
  const failed = reasons.filter((reason) => reason.status === "failed").length;
  const unknown = reasons.filter((reason) => reason.status === "unknown").length;
  const mandatoryFailure = reasons.some((reason) => reason.mandatory && reason.status === "failed");
  const mandatoryUnknown = reasons.some((reason) => reason.mandatory && reason.status === "unknown");

  return {
    // An empty criteria set contains no evidence and must never produce a positive match.
    status: reasons.length === 0 ? "needs_review" : mandatoryFailure ? "not_eligible" : mandatoryUnknown ? "needs_review" : "eligible",
    matched,
    failed,
    unknown,
    reasons,
  };
}
