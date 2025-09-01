import { Discussion, DiscussionType, DiscussionStatus } from '../../domain/aggregates/Discussion';
import { DiscussionRepository } from '../../domain/repositories/DiscussionRepository';
import { DomainEventPublisher } from '../../../shared/domain/DomainEvent';

export interface StartDiscussionCommand {
  title: string;
  description: string;
  type: DiscussionType;
  authorId: string;
  contextId?: string;
}

export interface AddCommentCommand {
  discussionId: string;
  authorId: string;
  content: string;
}

export interface UpdateCommentCommand {
  discussionId: string;
  commentId: string;
  authorId: string;
  newContent: string;
}

export class DiscussionService {
  constructor(private discussionRepository: DiscussionRepository) {}

  async startDiscussion(command: StartDiscussionCommand): Promise<string> {
    const discussion = Discussion.create({
      title: command.title,
      description: command.description,
      type: command.type,
      authorId: command.authorId,
      contextId: command.contextId
    });

    await this.discussionRepository.save(discussion);
    
    // Publish domain events
    const events = discussion.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    discussion.markEventsAsCommitted();

    return discussion.id;
  }

  async addComment(command: AddCommentCommand): Promise<void> {
    const discussion = await this.discussionRepository.findById(command.discussionId);
    if (!discussion) {
      throw new Error(`Discussion with id ${command.discussionId} not found`);
    }

    discussion.addComment(command.authorId, command.content);
    await this.discussionRepository.save(discussion);
    
    // Publish domain events
    const events = discussion.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    discussion.markEventsAsCommitted();
  }

  async updateComment(command: UpdateCommentCommand): Promise<void> {
    const discussion = await this.discussionRepository.findById(command.discussionId);
    if (!discussion) {
      throw new Error(`Discussion with id ${command.discussionId} not found`);
    }

    discussion.updateComment(command.commentId, command.authorId, command.newContent);
    await this.discussionRepository.save(discussion);
    
    // Publish domain events
    const events = discussion.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    discussion.markEventsAsCommitted();
  }

  async closeDiscussion(discussionId: string): Promise<void> {
    const discussion = await this.discussionRepository.findById(discussionId);
    if (!discussion) {
      throw new Error(`Discussion with id ${discussionId} not found`);
    }

    discussion.closeDiscussion();
    await this.discussionRepository.save(discussion);
    
    // Publish domain events
    const events = discussion.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    discussion.markEventsAsCommitted();
  }

  async reopenDiscussion(discussionId: string): Promise<void> {
    const discussion = await this.discussionRepository.findById(discussionId);
    if (!discussion) {
      throw new Error(`Discussion with id ${discussionId} not found`);
    }

    discussion.reopenDiscussion();
    await this.discussionRepository.save(discussion);
    
    // Publish domain events
    const events = discussion.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    discussion.markEventsAsCommitted();
  }

  async archiveDiscussion(discussionId: string): Promise<void> {
    const discussion = await this.discussionRepository.findById(discussionId);
    if (!discussion) {
      throw new Error(`Discussion with id ${discussionId} not found`);
    }

    discussion.archiveDiscussion();
    await this.discussionRepository.save(discussion);
    
    // Publish domain events
    const events = discussion.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    discussion.markEventsAsCommitted();
  }

  async getDiscussion(discussionId: string): Promise<Discussion | null> {
    return await this.discussionRepository.findById(discussionId);
  }

  async getDiscussionsByAuthor(authorId: string): Promise<Discussion[]> {
    return await this.discussionRepository.findByAuthorId(authorId);
  }

  async getDiscussionsByType(type: DiscussionType): Promise<Discussion[]> {
    return await this.discussionRepository.findByType(type);
  }

  async getDiscussionsByStatus(status: DiscussionStatus): Promise<Discussion[]> {
    return await this.discussionRepository.findByStatus(status);
  }

  async getDiscussionsByContext(contextId: string): Promise<Discussion[]> {
    return await this.discussionRepository.findByContextId(contextId);
  }

  async getDiscussionsByParticipant(participantId: string): Promise<Discussion[]> {
    return await this.discussionRepository.findByParticipant(participantId);
  }

  async getAllDiscussions(): Promise<Discussion[]> {
    return await this.discussionRepository.findAll();
  }
}