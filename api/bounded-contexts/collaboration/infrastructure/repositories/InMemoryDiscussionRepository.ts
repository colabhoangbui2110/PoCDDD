import { Discussion, DiscussionType, DiscussionStatus } from '../../domain/aggregates/Discussion';
import { DiscussionRepository } from '../../domain/repositories/DiscussionRepository';

export class InMemoryDiscussionRepository implements DiscussionRepository {
  private discussions: Map<string, Discussion> = new Map();

  async save(discussion: Discussion): Promise<void> {
    this.discussions.set(discussion.id, discussion);
  }

  async findById(id: string): Promise<Discussion | null> {
    return this.discussions.get(id) || null;
  }

  async findByAuthorId(authorId: string): Promise<Discussion[]> {
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.authorId === authorId);
  }

  async findByType(type: DiscussionType): Promise<Discussion[]> {
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.type === type);
  }

  async findByStatus(status: DiscussionStatus): Promise<Discussion[]> {
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.status === status);
  }

  async findByContextId(contextId: string): Promise<Discussion[]> {
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.contextId === contextId);
  }

  async findByParticipant(participantId: string): Promise<Discussion[]> {
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.participantIds.includes(participantId));
  }

  async findAll(): Promise<Discussion[]> {
    return Array.from(this.discussions.values());
  }

  async delete(id: string): Promise<void> {
    this.discussions.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.discussions.clear();
  }

  size(): number {
    return this.discussions.size;
  }

  // Helper method to find active discussions
  async findActiveDiscussions(): Promise<Discussion[]> {
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.status === DiscussionStatus.OPEN);
  }

  // Helper method to find discussions by title pattern
  async findByTitlePattern(pattern: string): Promise<Discussion[]> {
    const regex = new RegExp(pattern, 'i');
    return Array.from(this.discussions.values())
      .filter(discussion => regex.test(discussion.title));
  }

  // Helper method to find recent discussions
  async findRecentDiscussions(days: number = 7): Promise<Discussion[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.discussions.values())
      .filter(discussion => discussion.createdAt >= cutoffDate)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}