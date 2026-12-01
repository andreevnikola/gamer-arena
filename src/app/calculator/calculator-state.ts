import { DomainError, type BracketPreviewDto, type TournamentService } from "@/business";

/** What the bracket calculator form shows after each submit. */
export interface CalculatorState {
  /** The text the person typed, echoed back so the field keeps it. */
  input: string;
  /** Field error for invalid input, in plain language. */
  error?: string;
  preview?: BracketPreviewDto;
}

export const initialCalculatorState: CalculatorState = { input: "" };

/** Runs the calculator service and turns validation failures into a field error. */
export function calculate(tournaments: Pick<TournamentService, "previewBracket">, input: string): CalculatorState {
  try {
    return { input, preview: tournaments.previewBracket(input) };
  } catch (error) {
    if (error instanceof DomainError && error.code === "validation") {
      return { input, error: error.fields.teamCount ?? error.message };
    }
    throw error;
  }
}
