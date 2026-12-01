import { describe, expect, it } from "vitest";
import { DomainError } from "@/business";
import { createFakeRepositories } from "../helpers/fakes";
import { makeArena } from "../helpers/world";

const service = async () => (await makeArena(createFakeRepositories())).services.tournaments;

describe("TournamentService.previewBracket (bracket calculator)", () => {
  it("plans a power-of-two bracket with no byes", async () => {
    const preview = (await service()).previewBracket("8");
    expect(preview).toMatchObject({ teamCount: 8, bracketSize: 8, rounds: 3, byes: 0, matchesToPlay: 7 });
    expect(preview.bracket.rounds.map((r) => [r.label, r.matches.length])).toEqual([
      ["Quarter-final", 4],
      ["Semi-final", 2],
      ["Final", 1],
    ]);
    expect(preview.bracket.rounds[0].matches[0]).toMatchObject({ teamA: { id: 1, name: "Seed 1" }, teamB: { id: 8, name: "Seed 8" } });
  });

  it("gives byes to the top seeds when the count is not a power of two", async () => {
    const preview = (await service()).previewBracket(" 5 ");
    expect(preview).toMatchObject({ teamCount: 5, bracketSize: 8, rounds: 3, byes: 3, matchesToPlay: 4 });
    const byes = preview.bracket.rounds[0].matches.filter((m) => m.status === "completed");
    expect(byes.map((m) => m.winnerTeamId).sort()).toEqual([1, 2, 3]);
    // seed 1 already waits in round 2
    expect(preview.bracket.rounds[1].matches[0].teamA).toEqual({ id: 1, name: "Seed 1" });
  });

  it("handles the smallest and largest brackets", async () => {
    const tournaments = await service();
    expect(tournaments.previewBracket("2")).toMatchObject({ bracketSize: 2, rounds: 1, byes: 0, matchesToPlay: 1 });
    expect(tournaments.previewBracket("128")).toMatchObject({ bracketSize: 128, rounds: 7, byes: 0, matchesToPlay: 127 });
  });

  it("gives every match a unique id", async () => {
    const ids = (await service()).previewBracket("37").bracket.rounds.flatMap((r) => r.matches.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(["", "abc", "0", "-4", "2.5", "1", "129"])("rejects %j with a validation error on teamCount", async (raw) => {
    const tournaments = await service();
    expect(() => tournaments.previewBracket(raw)).toThrow(DomainError);
    try {
      tournaments.previewBracket(raw);
    } catch (error) {
      expect(error).toMatchObject({ code: "validation", fields: { teamCount: expect.any(String) } });
    }
  });
});
