import { Subscription, SubscriptionPlan, SubscriptionStatus } from '../../domain/aggregates/Subscription';
import { SubscriptionRepository } from '../../domain/repositories/SubscriptionRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export interface CreateSubscriptionCommand {
  organizationId: string;
  plan: SubscriptionPlan;
  billingCycle: 'MONTHLY' | 'YEARLY';
  paymentMethodId: string;
}

export interface UpgradeSubscriptionCommand {
  subscriptionId: string;
  newPlan: SubscriptionPlan;
}

export interface CancelSubscriptionCommand {
  subscriptionId: string;
  reason?: string;
}

export class SubscriptionService {
  constructor(
    private subscriptionRepository: SubscriptionRepository,
    private eventPublisher: DomainEventPublisher
  ) {}

  async createSubscription(command: CreateSubscriptionCommand): Promise<Subscription> {
    // Check if organization already has an active subscription
    const existingSubscription = await this.subscriptionRepository
      .findCurrentSubscriptionForOrganization(command.organizationId);
    
    if (existingSubscription && existingSubscription.isActive()) {
      throw new Error('Organization already has an active subscription');
    }

    const subscription = Subscription.create(
      command.organizationId,
      command.plan,
      command.billingCycle,
      command.paymentMethodId
    );

    await this.subscriptionRepository.save(subscription);
    
    // Publish domain events
    subscription.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    subscription.markEventsAsCommitted();

    return subscription;
  }

  async upgradeSubscription(command: UpgradeSubscriptionCommand): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(command.subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.upgradePlan(command.newPlan);
    await this.subscriptionRepository.save(subscription);
    
    // Publish domain events
    subscription.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    subscription.markEventsAsCommitted();
  }

  async cancelSubscription(command: CancelSubscriptionCommand): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(command.subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.cancel(command.reason);
    await this.subscriptionRepository.save(subscription);
    
    // Publish domain events
    subscription.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    subscription.markEventsAsCommitted();
  }

  async renewSubscription(subscriptionId: string): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.renew();
    await this.subscriptionRepository.save(subscription);
    
    // Publish domain events
    subscription.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    subscription.markEventsAsCommitted();
  }

  async suspendSubscription(subscriptionId: string): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.suspend();
    await this.subscriptionRepository.save(subscription);
    
    // Publish domain events
    subscription.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    subscription.markEventsAsCommitted();
  }

  async reactivateSubscription(subscriptionId: string): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.reactivate();
    await this.subscriptionRepository.save(subscription);
    
    // Publish domain events
    subscription.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    subscription.markEventsAsCommitted();
  }

  async getSubscriptionById(id: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findById(id);
  }

  async getSubscriptionsByOrganization(organizationId: string): Promise<Subscription[]> {
    return this.subscriptionRepository.findByOrganizationId(organizationId);
  }

  async getCurrentSubscriptionForOrganization(organizationId: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findCurrentSubscriptionForOrganization(organizationId);
  }

  async getActiveSubscriptions(): Promise<Subscription[]> {
    return this.subscriptionRepository.findActiveSubscriptions();
  }

  async getExpiredSubscriptions(): Promise<Subscription[]> {
    return this.subscriptionRepository.findExpiredSubscriptions();
  }
}