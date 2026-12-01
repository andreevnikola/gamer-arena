import type { IEntity } from "@/data/types";
import { EntityNotFoundError, type IRepository } from "./repository";

/**
 * IRepository<T> that keeps rows in a Map instead of a database.
 * Same async contract as DrizzleRepository, so the business layer can run on either
 * (unit tests use it; the app uses Postgres). Every read and write returns a copy,
 * so callers can never change stored rows by mutating a returned object.
 */
export class InMemoryRepository<T extends IEntity, TNew = Omit<T, "id">> implements IRepository<T, TNew> {
  protected readonly rows = new Map<number, T>();
  private sequence = 0;

  /**
   * @param defaults column defaults, applied before the given values (like the database's DEFAULTs)
   * @param entityName used in EntityNotFoundError messages
   */
  constructor(
    private readonly defaults: () => Partial<T> = () => ({}),
    private readonly entityName: string = "Entity",
  ) {}

  async getAll(): Promise<T[]> {
    return [...this.rows.values()].sort((a, b) => a.id - b.id).map((row) => ({ ...row }));
  }

  async getById(id: number): Promise<T | undefined> {
    const row = this.rows.get(id);
    return row ? { ...row } : undefined;
  }

  async add(entity: TNew): Promise<T> {
    const row = { ...this.defaults(), ...(entity as object), id: ++this.sequence } as T;
    this.rows.set(row.id, row);
    return { ...row };
  }

  async update(entity: T): Promise<T> {
    if (!this.rows.has(entity.id)) throw new EntityNotFoundError(this.entityName, entity.id);
    this.rows.set(entity.id, { ...entity });
    return { ...entity };
  }

  async delete(id: number): Promise<boolean> {
    return this.rows.delete(id);
  }

  /** Copies of all rows matching the predicate, for entity-specific queries in subclasses. */
  protected where(predicate: (row: T) => boolean): T[] {
    return [...this.rows.values()].filter(predicate).map((row) => ({ ...row }));
  }

  /** Copy of the first row matching the predicate, or undefined. */
  protected find(predicate: (row: T) => boolean): T | undefined {
    return this.where(predicate)[0];
  }
}
