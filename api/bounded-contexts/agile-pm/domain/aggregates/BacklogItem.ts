import { DomainEvent } from '../../../shared/domain/DomainEvent';
import { AggregateRoot } from '../../../shared/domain/AggregateRoot';

export enum BacklogItemType {
  USER_STORY = 'USER_STORY',
  BUG = 'BUG',
  TASK = 'TASK',
  EPIC = 'EPIC'
}

export enum BacklogItemStatus {
  NEW = 'NEW',
  COMMITTED = 'COMMITTED',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  REMOVED = 'REMOVED'
}

export interface BacklogItemProps {
  id: string;
  productId: string;
  title: string;
  description: string;
  type: BacklogItemType;
  status: BacklogItemStatus;
  storyPoints?: number;
  priority: number;
  sprintId?: string;
  assigneeId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class BacklogItem extends AggregateRoot {
  private constructor(private props: BacklogItemProps) {
    super(props.id);
  }

  public static create(props: Omit<BacklogItemProps, 'id' | 'createdAt' | 'updatedAt'>): BacklogItem {
    const id = crypto.randomUUID();
    const now = new Date();
    
    const backlogItem = new BacklogItem({
      ...props,
      id,
      status: BacklogItemStatus.NEW,
      createdAt: now,
      updatedAt: now
    });

    backlogItem.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: id,
      eventType: 'BacklogItemCreated',
      payload: {
        backlogItemId: id,
        productId: props.productId,
        title: props.title,
        type: props.type,
        priority: props.priority
      },
      version: 1,
      occurredAt: now.toISOString()
    });

    return backlogItem;
  }

  public static fromPersistence(props: BacklogItemProps): BacklogItem {
    return new BacklogItem(props);
  }

  // Getters
  get id(): string { return this.props.id; }
  get productId(): string { return this.props.productId; }
  get title(): string { return this.props.title; }
  get description(): string { return this.props.description; }
  get type(): BacklogItemType { return this.props.type; }
  get status(): BacklogItemStatus { return this.props.status; }
  get storyPoints(): number | undefined { return this.props.storyPoints; }
  get priority(): number { return this.props.priority; }
  get sprintId(): string | undefined { return this.props.sprintId; }
  get assigneeId(): string | undefined { return this.props.assigneeId; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // Business methods
  public commitToSprint(sprintId: string): void {
    if (this.props.status !== BacklogItemStatus.NEW) {
      throw new Error('Only new backlog items can be committed to sprint');
    }

    this.props.sprintId = sprintId;
    this.props.status = BacklogItemStatus.COMMITTED;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'BacklogItemCommitted',
      payload: {
        backlogItemId: this.id,
        sprintId,
        productId: this.props.productId,
        title: this.props.title,
        storyPoints: this.props.storyPoints
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public startWork(assigneeId: string): void {
    if (this.props.status !== BacklogItemStatus.COMMITTED) {
      throw new Error('Only committed backlog items can be started');
    }

    this.props.assigneeId = assigneeId;
    this.props.status = BacklogItemStatus.IN_PROGRESS;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'BacklogItemStarted',
      payload: {
        backlogItemId: this.id,
        assigneeId,
        sprintId: this.props.sprintId
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public markAsDone(): void {
    if (this.props.status !== BacklogItemStatus.IN_PROGRESS) {
      throw new Error('Only in-progress backlog items can be marked as done');
    }

    this.props.status = BacklogItemStatus.DONE;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'BacklogItemCompleted',
      payload: {
        backlogItemId: this.id,
        sprintId: this.props.sprintId,
        assigneeId: this.props.assigneeId,
        storyPoints: this.props.storyPoints
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public estimateStoryPoints(points: number): void {
    if (points < 0) {
      throw new Error('Story points cannot be negative');
    }

    this.props.storyPoints = points;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'BacklogItemEstimated',
      payload: {
        backlogItemId: this.id,
        storyPoints: points
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public toJSON(): BacklogItemProps {
    return { ...this.props };
  }
}