import { AggregateRoot } from '../../../shared/domain/AggregateRoot';
import { DomainEvent } from '../../../shared/domain/DomainEvent';

export enum SubscriptionPlan {
  FREE = 'FREE',
  BASIC = 'BASIC',
  PREMIUM = 'PREMIUM',
  ENTERPRISE = 'ENTERPRISE'
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  SUSPENDED = 'SUSPENDED'
}

export interface SubscriptionCreatedEvent extends DomainEvent {
  type: 'SubscriptionCreated';
  data: {
    subscriptionId: string;
    organizationId: string;
    plan: SubscriptionPlan;
    startDate: Date;
    endDate: Date;
  };
}

export interface SubscriptionUpgradedEvent extends DomainEvent {
  type: 'SubscriptionUpgraded';
  data: {
    subscriptionId: string;
    oldPlan: SubscriptionPlan;
    newPlan: SubscriptionPlan;
    upgradeDate: Date;
  };
}

export interface SubscriptionCancelledEvent extends DomainEvent {
  type: 'SubscriptionCancelled';
  data: {
    subscriptionId: string;
    organizationId: string;
    cancellationDate: Date;
    reason?: string;
  };
}

export interface SubscriptionRenewedEvent extends DomainEvent {
  type: 'SubscriptionRenewed';
  data: {
    subscriptionId: string;
    organizationId: string;
    newEndDate: Date;
    renewalDate: Date;
  };
}

export class Subscription extends AggregateRoot {
  public readonly id: string;
  public readonly organizationId: string;
  public plan: SubscriptionPlan;
  public status: SubscriptionStatus;
  public startDate: Date;
  public endDate: Date;
  public billingCycle: number; // in months
  public amount: number; // in cents
  public currency: string;
  public paymentMethodId?: string;
  public cancelledAt?: Date;
  public cancellationReason?: string;
  public readonly createdAt: Date;
  public updatedAt: Date;

  private constructor(
    id: string,
    organizationId: string,
    plan: SubscriptionPlan,
    status: SubscriptionStatus,
    startDate: Date,
    endDate: Date,
    billingCycle: number,
    amount: number,
    currency: string,
    paymentMethodId?: string,
    cancelledAt?: Date,
    cancellationReason?: string,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super();
    this.id = id;
    this.organizationId = organizationId;
    this.plan = plan;
    this.status = status;
    this.startDate = startDate;
    this.endDate = endDate;
    this.billingCycle = billingCycle;
    this.amount = amount;
    this.currency = currency;
    this.paymentMethodId = paymentMethodId;
    this.cancelledAt = cancelledAt;
    this.cancellationReason = cancellationReason;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  public static create(data: {
    organizationId: string;
    plan: SubscriptionPlan;
    startDate: Date;
    endDate: Date;
    billingCycle: number;
    amount: number;
    currency: string;
    paymentMethodId?: string;
  }): Subscription {
    const id = crypto.randomUUID();
    const subscription = new Subscription(
      id,
      data.organizationId,
      data.plan,
      SubscriptionStatus.ACTIVE,
      data.startDate,
      data.endDate,
      data.billingCycle,
      data.amount,
      data.currency,
      data.paymentMethodId
    );

    subscription.addDomainEvent({
      type: 'SubscriptionCreated',
      aggregateId: id,
      occurredOn: new Date(),
      data: {
        subscriptionId: id,
        organizationId: data.organizationId,
        plan: data.plan,
        startDate: data.startDate,
        endDate: data.endDate
      }
    } as SubscriptionCreatedEvent);

    return subscription;
  }

  public static fromPersistence(data: {
    id: string;
    organizationId: string;
    plan: SubscriptionPlan;
    status: SubscriptionStatus;
    startDate: Date;
    endDate: Date;
    billingCycle: number;
    amount: number;
    currency: string;
    paymentMethodId?: string;
    cancelledAt?: Date;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
  }): Subscription {
    return new Subscription(
      data.id,
      data.organizationId,
      data.plan,
      data.status,
      data.startDate,
      data.endDate,
      data.billingCycle,
      data.amount,
      data.currency,
      data.paymentMethodId,
      data.cancelledAt,
      data.cancellationReason,
      data.createdAt,
      data.updatedAt
    );
  }

  public upgradePlan(newPlan: SubscriptionPlan, newAmount: number): void {
    if (this.status !== SubscriptionStatus.ACTIVE) {
      throw new Error('Cannot upgrade a non-active subscription');
    }

    const oldPlan = this.plan;
    this.plan = newPlan;
    this.amount = newAmount;
    this.updatedAt = new Date();

    this.addDomainEvent({
      type: 'SubscriptionUpgraded',
      aggregateId: this.id,
      occurredOn: new Date(),
      data: {
        subscriptionId: this.id,
        oldPlan,
        newPlan,
        upgradeDate: new Date()
      }
    } as SubscriptionUpgradedEvent);
  }

  public cancel(reason?: string): void {
    if (this.status === SubscriptionStatus.CANCELLED) {
      throw new Error('Subscription is already cancelled');
    }

    this.status = SubscriptionStatus.CANCELLED;
    this.cancelledAt = new Date();
    this.cancellationReason = reason;
    this.updatedAt = new Date();

    this.addDomainEvent({
      type: 'SubscriptionCancelled',
      aggregateId: this.id,
      occurredOn: new Date(),
      data: {
        subscriptionId: this.id,
        organizationId: this.organizationId,
        cancellationDate: this.cancelledAt,
        reason
      }
    } as SubscriptionCancelledEvent);
  }

  public renew(newEndDate: Date): void {
    if (this.status !== SubscriptionStatus.ACTIVE) {
      throw new Error('Cannot renew a non-active subscription');
    }

    this.endDate = newEndDate;
    this.updatedAt = new Date();

    this.addDomainEvent({
      type: 'SubscriptionRenewed',
      aggregateId: this.id,
      occurredOn: new Date(),
      data: {
        subscriptionId: this.id,
        organizationId: this.organizationId,
        newEndDate,
        renewalDate: new Date()
      }
    } as SubscriptionRenewedEvent);
  }

  public suspend(): void {
    if (this.status === SubscriptionStatus.CANCELLED) {
      throw new Error('Cannot suspend a cancelled subscription');
    }

    this.status = SubscriptionStatus.SUSPENDED;
    this.updatedAt = new Date();
  }

  public reactivate(): void {
    if (this.status === SubscriptionStatus.CANCELLED) {
      throw new Error('Cannot reactivate a cancelled subscription');
    }

    this.status = SubscriptionStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  public isExpired(): boolean {
    return new Date() > this.endDate;
  }

  public isActive(): boolean {
    return this.status === SubscriptionStatus.ACTIVE && !this.isExpired();
  }
}