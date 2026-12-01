"use client";

import { useActionState } from "react";
import { planBracket } from "@/app/calculator/actions";
import { initialCalculatorState } from "@/app/calculator/calculator-state";
import { Bracket } from "@/components/bracket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Form for the bracket calculator. Validation runs on the server (business layer);
 * the field uses inputMode="numeric" instead of type="number" so invalid text
 * reaches the server and its message is shown, rather than being blocked by the browser.
 */
export function BracketCalculator() {
  const [state, formAction, pending] = useActionState(planBracket, initialCalculatorState);
  const preview = state.preview;

  return (
    <div className="flex flex-col gap-10">
      <form action={formAction} noValidate className="flex max-w-md flex-col gap-2">
        <Label htmlFor="teamCount">Number of teams</Label>
        <div className="flex gap-2">
          <Input
            id="teamCount"
            name="teamCount"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 12"
            defaultValue={state.input}
            key={state.input}
            aria-invalid={state.error ? true : undefined}
            aria-describedby="teamCount-help"
            className="h-9 tabular-nums"
          />
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Planning…" : "Plan bracket"}
          </Button>
        </div>
        <p id="teamCount-help" aria-live="polite" className={state.error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {state.error ?? "A whole number from 2 to 128."}
        </p>
      </form>

      {preview && (
        <section className="flex flex-col gap-6" aria-labelledby="preview-title">
          <h2 id="preview-title" className="text-2xl font-semibold">
            {preview.teamCount} teams
          </h2>
          <dl className="grid max-w-3xl grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            <Stat label="Bracket size" value={preview.bracketSize} />
            <Stat label="Rounds" value={preview.rounds} />
            <Stat label={preview.byes === 1 ? "Bye" : "Byes"} value={preview.byes} />
            <Stat label="Games to play" value={preview.matchesToPlay} />
          </dl>
          <Bracket bracket={preview.bracket} />
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse gap-1 border-l-2 border-border pl-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-heading text-3xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
