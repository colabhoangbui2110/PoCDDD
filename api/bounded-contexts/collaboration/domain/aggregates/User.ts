import { DomainEvent } from '../../../shared/domain/DomainEvent';
import { AggregateRoot } from '../../../shared/domain/AggregateRoot';

export enum UserRole {
  PRODUCT_OWNER = 'PRODUCT_OWNER',
  SCRUM_MASTER = 'SCRUM_MASTER',
  DEVELOPER = 'DEVELOPER',
  STAKEHOLDER = 'STAKEHOLDER'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export interface UserProps {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class User extends AggregateRoot {
  private constructor(private props: UserProps) {
    super(props.id);
  }

  public static create(props: Omit<UserProps, 'id' | 'createdAt' | 'updatedAt'>): User {
    const id = crypto.randomUUID();
    const now = new Date();
    
    const user = new User({
      ...props,
      id,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    });

    user.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: id,
      eventType: 'UserRegistered',
      payload: {
        userId: id,
        email: props.email,
        name: props.name,
        role: props.role
      },
      version: 1,
      occurredAt: now.toISOString()
    });

    return user;
  }

  public static fromPersistence(props: UserProps): User {
    return new User(props);
  }

  // Getters
  get id(): string { return this.props.id; }
  get email(): string { return this.props.email; }
  get name(): string { return this.props.name; }
  get role(): UserRole { return this.props.role; }
  get status(): UserStatus { return this.props.status; }
  get avatarUrl(): string | undefined { return this.props.avatarUrl; }
  get bio(): string | undefined { return this.props.bio; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // Business methods
  public updateProfile(name: string, bio?: string, avatarUrl?: string): void {
    if (name.trim().length === 0) {
      throw new Error('User name cannot be empty');
    }

    this.props.name = name;
    this.props.bio = bio;
    this.props.avatarUrl = avatarUrl;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'UserProfileUpdated',
      payload: {
        userId: this.id,
        name,
        bio,
        avatarUrl,
        updatedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public changeRole(newRole: UserRole): void {
    if (this.props.role === newRole) {
      return;
    }

    const oldRole = this.props.role;
    this.props.role = newRole;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'UserRoleChanged',
      payload: {
        userId: this.id,
        oldRole,
        newRole,
        changedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public suspend(reason: string): void {
    if (this.props.status === UserStatus.SUSPENDED) {
      return;
    }

    this.props.status = UserStatus.SUSPENDED;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'UserSuspended',
      payload: {
        userId: this.id,
        reason,
        suspendedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public activate(): void {
    if (this.props.status === UserStatus.ACTIVE) {
      return;
    }

    this.props.status = UserStatus.ACTIVE;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'UserActivated',
      payload: {
        userId: this.id,
        activatedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public isActive(): boolean {
    return this.props.status === UserStatus.ACTIVE;
  }

  public canManageProduct(): boolean {
    return this.props.role === UserRole.PRODUCT_OWNER;
  }

  public canFacilitateSprint(): boolean {
    return this.props.role === UserRole.SCRUM_MASTER;
  }

  public toJSON(): UserProps {
    return { ...this.props };
  }
}