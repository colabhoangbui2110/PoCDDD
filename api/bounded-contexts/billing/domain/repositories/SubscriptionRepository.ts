import { Subscription, SubscriptionStatus, SubscriptionPlan } from '../aggregates/Subscription';

export interface SubscriptionRepository {
  save(subscription: Subscription): Promise<void>;
  findById(id: string): Promise<Subscription | null>;
  findByOrganizationId(organizationId: string): Promise<Subscription[]>;
  findByStatus(status: SubscriptionStatus): Promise<Subscription[]>;
  findByPlan(plan: SubscriptionPlan): Promise<Subscription[]>;
  findActiveSubscriptions(): Promise<Subscription[]>;
  findExpiredSubscriptions(): Promise<Subscription[]>;
  findCurrentSubscriptionForOrganization(organizationId: string): Promise<Subscription | null>;
  findAll(): Promise<Subscription[]>;
  delete(id: string): Promise<void>;
}