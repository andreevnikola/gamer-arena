import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import type {
  announcements,
  games,
  matchResults,
  matches,
  teamMembers,
  teams,
  tournamentTeams,
  tournaments,
  users,
} from "./schema";

/**
 * Base contract every stored entity inherits: a numeric primary key.
 * Repositories are generic over IEntity, so any model can be stored by the same CRUD code.
 */
export interface IEntity {
  id: number;
}

export interface User extends InferSelectModel<typeof users>, IEntity {}
export type NewUser = InferInsertModel<typeof users>;
export interface Game extends InferSelectModel<typeof games>, IEntity {}
export type NewGame = InferInsertModel<typeof games>;
export interface Team extends InferSelectModel<typeof teams>, IEntity {}
export type NewTeam = InferInsertModel<typeof teams>;
export interface TeamMember extends InferSelectModel<typeof teamMembers>, IEntity {}
export type NewTeamMember = InferInsertModel<typeof teamMembers>;
export interface Tournament extends InferSelectModel<typeof tournaments>, IEntity {}
export type NewTournament = InferInsertModel<typeof tournaments>;
export interface TournamentTeam extends InferSelectModel<typeof tournamentTeams>, IEntity {}
export type NewTournamentTeam = InferInsertModel<typeof tournamentTeams>;
export interface Match extends InferSelectModel<typeof matches>, IEntity {}
export type NewMatch = InferInsertModel<typeof matches>;
export interface MatchResult extends InferSelectModel<typeof matchResults>, IEntity {}
export type NewMatchResult = InferInsertModel<typeof matchResults>;
export interface Announcement extends InferSelectModel<typeof announcements>, IEntity {}
export type NewAnnouncement = InferInsertModel<typeof announcements>;

export type UserRole = User["role"];
export type InvitationStatus = TeamMember["invitationStatus"];
export type TournamentStatus = Tournament["status"];
export type RegistrationStatus = TournamentTeam["status"];
export type MatchStatus = Match["status"];
export type BracketSlot = NonNullable<Match["nextSlot"]>;
