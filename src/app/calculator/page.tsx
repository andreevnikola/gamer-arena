import type { Metadata } from "next";
import { BracketCalculator } from "@/components/bracket-calculator";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Bracket calculator · GamerArena",
  description: "See how many rounds, byes and games a single-elimination bracket needs.",
};

export default function CalculatorPage() {
  return (
    <>
      <SiteHeader current="calculator" />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 pt-10 pb-20 sm:px-6">
        <section className="max-w-2xl">
          <h1 className="text-4xl font-semibold sm:text-5xl">Bracket calculator</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Enter how many teams signed up. GamerArena seeds them, gives byes to the top seeds and shows every round
            before the tournament starts.
          </p>
        </section>
        <BracketCalculator />
      </main>
    </>
  );
}
