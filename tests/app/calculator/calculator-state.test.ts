import { describe, expect, it } from "vitest";
import { calculate, initialCalculatorState } from "@/app/calculator/calculator-state";
import { DomainError } from "@/business";
import { createFakeRepositories } from "../../helpers/fakes";
import { makeArena } from "../../helpers/world";

const service = async () => (await makeArena(createFakeRepositories())).services.tournaments;

describe("bracket calculator form state", () => {
  it("starts empty", () => {
    expect(initialCalculatorState).toEqual({ input: "" });
  });

  it("returns the preview for valid input", async () => {
    const state = calculate(await service(), "6");
    expect(state.error).toBeUndefined();
    expect(state).toMatchObject({ input: "6", preview: { teamCount: 6, byes: 2 } });
  });

  it("returns the field message and keeps the typed text for invalid input", async () => {
    expect(calculate(await service(), "-3")).toEqual({ input: "-3", error: "The number of teams must be positive." });
    expect(calculate(await service(), "abc")).toEqual({ input: "abc", error: "Use digits only, for example 8." });
  });

  it("falls back to the error message when the field is missing", () => {
    const failing = {
      previewBracket: () => {
        throw new DomainError("validation", "Number of teams is invalid.");
      },
    };
    expect(calculate(failing, "x")).toEqual({ input: "x", error: "Number of teams is invalid." });
  });

  it("does not hide unexpected errors", () => {
    const broken = {
      previewBracket: () => {
        throw new Error("boom");
      },
    };
    expect(() => calculate(broken, "8")).toThrow("boom");
  });
});
