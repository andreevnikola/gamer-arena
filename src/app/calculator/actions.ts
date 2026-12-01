"use server";

import { getServices } from "@/composition";
import { calculate, type CalculatorState } from "./calculator-state";

/** Server-side validation: invalid input never reaches the bracket algorithm. */
export async function planBracket(_previous: CalculatorState, formData: FormData): Promise<CalculatorState> {
  const input = String(formData.get("teamCount") ?? "");
  return calculate(getServices().tournaments, input);
}
