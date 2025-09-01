import { DomainEvent } from '../../../shared/domain/DomainEvent';
import { AggregateRoot } from '../../../shared/domain/AggregateRoot';

export enum SprintStatus {
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface SprintProps {
  id: string;
  productId: string;
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: Date;
  endDate: Date;
  capacity: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Sprint extends AggregateRoot {
  private constructor(private props: SprintProps) {
    super(props.id);
  }

  public static create(props: Omit<SprintProps, 'id' | 'createdAt' | 'updatedAt'>): Sprint {
    const id = crypto.randomUUID();
    const now = new Date();
    
    // Validate dates
    if (props.startDate >= props.endDate) {
      throw new Error('Sprint start date must be before end date');
    }

    if (props.capacity <= 0) {
      throw new Error('Sprint capacity must be positive');
    }
    
    const sprint = new Sprint({
      ...props,
      id,
      status: SprintStatus.PLANNED,
      createdAt: now,
      updatedAt: now
    });

    sprint.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: id,
      eventType: 'SprintCreated',
      payload: {
        sprintId: id,
        productId: props.productId,
        name: props.name,
        goal: props.goal,
        startDate: props.startDate.toISOString(),
        endDate: props.endDate.toISOString(),
        capacity: props.capacity
      },
      version: 1,
      occurredAt: now.toISOString()
    });

    return sprint;
  }

  public static fromPersistence(props: SprintProps): Sprint {
    return new Sprint(props);
  }

  // Getters
  get id(): string { return this.props.id; }
  get productId(): string { return this.props.productId; }
  get name(): string { return this.props.name; }
  get goal(): string { return this.props.goal; }
  get status(): SprintStatus { return this.props.status; }
  get startDate(): Date { return this.props.startDate; }
  get endDate(): Date { return this.props.endDate; }
  get capacity(): number { return this.props.capacity; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // Business methods
  public start(): void {
    if (this.props.status !== SprintStatus.PLANNED) {
      throw new Error('Only planned sprints can be started');
    }

    const now = new Date();
    if (now < this.props.startDate) {
      throw new Error('Cannot start sprint before its start date');
    }

    this.props.status = SprintStatus.ACTIVE;
    this.props.updatedAt = now;

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'SprintStarted',
      payload: {
        sprintId: this.id,
        productId: this.props.productId,
        name: this.props.name,
        goal: this.props.goal,
        startDate: this.props.startDate.toISOString(),
        endDate: this.props.endDate.toISOString()
      },
      version: this.version + 1,
      occurredAt: now.toISOString()
    });
  }

  public complete(): void {
    if (this.props.status !== SprintStatus.ACTIVE) {
      throw new Error('Only active sprints can be completed');
    }

    this.props.status = SprintStatus.COMPLETED;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'SprintCompleted',
      payload: {
        sprintId: this.id,
        productId: this.props.productId,
        name: this.props.name,
        completedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public cancel(reason: string): void {
    if (this.props.status === SprintStatus.COMPLETED || this.props.status === SprintStatus.CANCELLED) {
      throw new Error('Cannot cancel completed or already cancelled sprint');
    }

    this.props.status = SprintStatus.CANCELLED;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'SprintCancelled',
      payload: {
        sprintId: this.id,
        productId: this.props.productId,
        reason,
        cancelledAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public updateGoal(newGoal: string): void {
    if (this.props.status === SprintStatus.COMPLETED) {
      throw new Error('Cannot update goal of completed sprint');
    }

    if (newGoal.trim().length === 0) {
      throw new Error('Sprint goal cannot be empty');
    }

    this.props.goal = newGoal;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'SprintGoalUpdated',
      payload: {
        sprintId: this.id,
        newGoal,
        updatedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public isActive(): boolean {
    return this.props.status === SprintStatus.ACTIVE;
  }

  public isInDateRange(date: Date = new Date()): boolean {
    return date >= this.props.startDate && date <= this.props.endDate;
  }

  public toJSON(): SprintProps {
    return { ...this.props };
  }
}