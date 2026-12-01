import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  Announcement,
  Game,
  IEntity,
  Match,
  MatchResult,
  Team,
  TeamMember,
  Tournament,
  TournamentTeam,
  User,
} from "@/data/types";
import { EntityNotFoundError, InMemoryRepository, type IRepository } from "@/repositories";

type Item = IEntity & { name: string; score: number };
const items = () => new InMemoryRepository<Item>(() => ({ score: 0 }), "Item");

describe("IEntity", () => {
  it("is inherited by every model", () => {
    expectTypeOf<User>().toExtend<IEntity>();
    expectTypeOf<Game>().toExtend<IEntity>();
    expectTypeOf<Team>().toExtend<IEntity>();
    expectTypeOf<TeamMember>().toExtend<IEntity>();
    expectTypeOf<Tournament>().toExtend<IEntity>();
    expectTypeOf<TournamentTeam>().toExtend<IEntity>();
    expectTypeOf<Match>().toExtend<IEntity>();
    expectTypeOf<MatchResult>().toExtend<IEntity>();
    expectTypeOf<Announcement>().toExtend<IEntity>();
  });

  it("is the constraint of IRepository<T>", () => {
    expectTypeOf<InMemoryRepository<Item>>().toExtend<IRepository<Item, Omit<Item, "id">>>();
  });
});

describe("InMemoryRepository<T>", () => {
  it("satisfies the async CRUD contract", async () => {
    const repo = items();
    expect(await repo.getById(1)).toBeUndefined();

    const created = await repo.add({ name: "a", score: 5 });
    expect(created).toEqual({ id: 1, name: "a", score: 5 });
    expect(await repo.getById(created.id)).toEqual(created);
    expect(await repo.getAll()).toEqual([created]);

    const changed = { ...created, score: 9 };
    expect(await repo.update(changed)).toEqual(changed);
    expect(await repo.getById(created.id)).toEqual(changed);

    expect(await repo.delete(created.id)).toBe(true);
    expect(await repo.delete(created.id)).toBe(false);
    expect(await repo.getById(created.id)).toBeUndefined();
    expect(await repo.getAll()).toEqual([]);
  });

  it("returns promises from every method", () => {
    const repo = items();
    expect(repo.getAll()).toBeInstanceOf(Promise);
    expect(repo.getById(1)).toBeInstanceOf(Promise);
    expect(repo.add({ name: "a", score: 1 })).toBeInstanceOf(Promise);
    expect(repo.delete(1)).toBeInstanceOf(Promise);
  });

  it("assigns increasing ids that are never reused after delete", async () => {
    const repo = items();
    const a = await repo.add({ name: "a", score: 1 });
    const b = await repo.add({ name: "b", score: 2 });
    await repo.delete(b.id);
    const c = await repo.add({ name: "c", score: 3 });
    expect([a.id, b.id, c.id]).toEqual([1, 2, 3]);
    expect((await repo.getAll()).map((row) => row.id)).toEqual([1, 3]);
  });

  it("applies defaults, letting given values win", async () => {
    const repo = new InMemoryRepository<Item, Partial<Omit<Item, "id">>>(() => ({ name: "unnamed", score: 0 }));
    expect(await repo.add({})).toEqual({ id: 1, name: "unnamed", score: 0 });
    expect(await repo.add({ score: 7 })).toEqual({ id: 2, name: "unnamed", score: 7 });
  });

  it("returns copies, so mutating a result does not change stored rows", async () => {
    const repo = items();
    const created = await repo.add({ name: "a", score: 1 });
    created.score = 100;
    (await repo.getAll())[0].score = 100;
    (await repo.getById(created.id))!.score = 100;
    expect((await repo.getById(created.id))!.score).toBe(1);
  });

  it("rejects updating a missing entity with EntityNotFoundError", async () => {
    const repo = items();
    const update = repo.update({ id: 42, name: "ghost", score: 0 });
    await expect(update).rejects.toBeInstanceOf(EntityNotFoundError);
    await expect(update).rejects.toThrow("Item with id 42 was not found");
  });
});
