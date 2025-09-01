import { DomainEvent } from '../../../shared/domain/DomainEvent';
import { AggregateRoot } from '../../../shared/domain/AggregateRoot';

export enum DiscussionType {
  GENERAL = 'GENERAL',
  BACKLOG_ITEM = 'BACKLOG_ITEM',
  SPRINT_PLANNING = 'SPRINT_PLANNING',
  RETROSPECTIVE = 'RETROSPECTIVE',
  DAILY_STANDUP = 'DAILY_STANDUP'
}

export enum DiscussionStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED'
}

export interface CommentProps {
  id: string;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscussionProps {
  id: string;
  title: string;
  description: string;
  type: DiscussionType;
  status: DiscussionStatus;
  authorId: string;
  contextId?: string; // Related entity ID (backlog item, sprint, etc.)
  comments: CommentProps[];
  participantIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class Discussion extends AggregateRoot {
  private constructor(private props: DiscussionProps) {
    super(props.id);
  }

  public static create(props: Omit<DiscussionProps, 'id' | 'comments' | 'participantIds' | 'createdAt' | 'updatedAt'>): Discussion {
    const id = crypto.randomUUID();
    const now = new Date();
    
    const discussion = new Discussion({
      ...props,
      id,
      status: DiscussionStatus.OPEN,
      comments: [],
      participantIds: [props.authorId],
      createdAt: now,
      updatedAt: now
    });

    discussion.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: id,
      eventType: 'DiscussionStarted',
      payload: {
        discussionId: id,
        title: props.title,
        type: props.type,
        authorId: props.authorId,
        contextId: props.contextId
      },
      version: 1,
      occurredAt: now.toISOString()
    });

    return discussion;
  }

  public static fromPersistence(props: DiscussionProps): Discussion {
    return new Discussion(props);
  }

  // Getters
  get id(): string { return this.props.id; }
  get title(): string { return this.props.title; }
  get description(): string { return this.props.description; }
  get type(): DiscussionType { return this.props.type; }
  get status(): DiscussionStatus { return this.props.status; }
  get authorId(): string { return this.props.authorId; }
  get contextId(): string | undefined { return this.props.contextId; }
  get comments(): CommentProps[] { return [...this.props.comments]; }
  get participantIds(): string[] { return [...this.props.participantIds]; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // Business methods
  public addComment(authorId: string, content: string): void {
    if (this.props.status === DiscussionStatus.CLOSED) {
      throw new Error('Cannot add comments to closed discussion');
    }

    if (content.trim().length === 0) {
      throw new Error('Comment content cannot be empty');
    }

    const commentId = crypto.randomUUID();
    const now = new Date();
    
    const comment: CommentProps = {
      id: commentId,
      authorId,
      content: content.trim(),
      createdAt: now,
      updatedAt: now
    };

    this.props.comments.push(comment);
    
    // Add participant if not already in the list
    if (!this.props.participantIds.includes(authorId)) {
      this.props.participantIds.push(authorId);
    }

    this.props.updatedAt = now;

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'CommentAdded',
      payload: {
        discussionId: this.id,
        commentId,
        authorId,
        content,
        addedAt: now.toISOString()
      },
      version: this.version + 1,
      occurredAt: now.toISOString()
    });
  }

  public updateComment(commentId: string, authorId: string, newContent: string): void {
    if (this.props.status === DiscussionStatus.CLOSED) {
      throw new Error('Cannot update comments in closed discussion');
    }

    const comment = this.props.comments.find(c => c.id === commentId);
    if (!comment) {
      throw new Error(`Comment with id ${commentId} not found`);
    }

    if (comment.authorId !== authorId) {
      throw new Error('Only comment author can update the comment');
    }

    if (newContent.trim().length === 0) {
      throw new Error('Comment content cannot be empty');
    }

    const oldContent = comment.content;
    comment.content = newContent.trim();
    comment.updatedAt = new Date();
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'CommentUpdated',
      payload: {
        discussionId: this.id,
        commentId,
        authorId,
        oldContent,
        newContent,
        updatedAt: comment.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public closeDiscussion(): void {
    if (this.props.status === DiscussionStatus.CLOSED) {
      return;
    }

    this.props.status = DiscussionStatus.CLOSED;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'DiscussionClosed',
      payload: {
        discussionId: this.id,
        closedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public reopenDiscussion(): void {
    if (this.props.status === DiscussionStatus.OPEN) {
      return;
    }

    if (this.props.status === DiscussionStatus.ARCHIVED) {
      throw new Error('Cannot reopen archived discussion');
    }

    this.props.status = DiscussionStatus.OPEN;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'DiscussionReopened',
      payload: {
        discussionId: this.id,
        reopenedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public archiveDiscussion(): void {
    this.props.status = DiscussionStatus.ARCHIVED;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'DiscussionArchived',
      payload: {
        discussionId: this.id,
        archivedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public getCommentCount(): number {
    return this.props.comments.length;
  }

  public getParticipantCount(): number {
    return this.props.participantIds.length;
  }

  public isParticipant(userId: string): boolean {
    return this.props.participantIds.includes(userId);
  }

  public toJSON(): DiscussionProps {
    return { ...this.props };
  }
}