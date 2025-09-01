import { Subscription, SubscriptionStatus, SubscriptionPlan } from '../../domain/aggregates/Subscription';
import { SubscriptionRepository } from '../../domain/repositories/SubscriptionRepository';

export class InMemorySubscriptionRepository implements SubscriptionRepository {
  private subscriptions: Map<string, Subscription> = new Map();

  async save(subscription: Subscription): Promise<void> {
    this.subscriptions.set(subscription.id, subscription);
  }

  async findById(id: string): Promise<Subscription | null> {
    return this.subscriptions.get(id) || null;
  }

  async findByOrganizationId(organizationId: string): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values())
      .filter(subscription => subscription.organizationId === organizationId);
  }

  async findByStatus(status: SubscriptionStatus): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values())
      .filter(subscription => subscription.status === status);
  }

  async findByPlan(plan: SubscriptionPlan): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values())
      .filter(subscription => subscription.plan === plan);
  }

  async findActiveSubscriptions(): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values())
      .filter(subscription => subscription.isActive());
  }

  async findExpiredSubscriptions(): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values())
      .filter(subscription => subscription.isExpired());
  }

  async findCurrentSubscriptionForOrganization(organizationId: string): Promise<Subscription | null> {
    const activeSubscriptions = Array.from(this.subscriptions.values())
      .filter(subscription => 
        subscription.organizationId === organizationId && 
        subscription.isActive()
      );
    
    // Return the most recent active subscription
    return activeSubscriptions
      .sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0] || null;
  }

  async findAll(): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values());
  }

  async delete(id: string): Promise<void> {
    this.subscriptions.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.subscriptions.clear();
  }

  size(): number {
    return this.subscriptions.size;
  }

  // Helper method to find subscriptions expiring soon
  async findSubscriptionsExpiringSoon(days: number = 30): Promise<Subscription[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);
    
    return Array.from(this.subscriptions.values())
      .filter(subscription => 
        subscription.isActive() && 
        subscription.endDate <= cutoffDate
      );
  }

  // Helper method to find subscriptions by billing cycle
  async findByBillingCycle(billingCycle: 'MONTHLY' | 'YEARLY'): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values())
      .filter(subscription => subscription.billingCycle === billingCycle);
  }
}