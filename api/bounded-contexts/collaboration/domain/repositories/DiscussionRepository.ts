import { Discussion, DiscussionType, DiscussionStatus } from '../aggregates/Discussion';

export interface DiscussionRepository {
  save(discussion: Discussion): Promise<void>;
  findById(id: string): Promise<Discussion | null>;
  findByAuthorId(authorId: string): Promise<Discussion[]>;
  findByType(type: DiscussionType): Promise<Discussion[]>;
  findByStatus(status: DiscussionStatus): Promise<Discussion[]>;
  findByContextId(contextId: string): Promise<Discussion[]>;
  findByParticipant(participantId: string): Promise<Discussion[]>;
  findAll(): Promise<Discussion[]>;
  delete(id: string): Promise<void>;
}