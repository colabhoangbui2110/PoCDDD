import { Request, Response } from 'express';
import { SubscriptionService } from '../services/SubscriptionService';
import { InMemorySubscriptionRepository } from '../../infrastructure/repositories/InMemorySubscriptionRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class SubscriptionController {
  private subscriptionService: SubscriptionService;

  constructor() {
    const subscriptionRepository = new InMemorySubscriptionRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.subscriptionService = new SubscriptionService(subscriptionRepository, eventPublisher);
  }

  async createSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, plan, billingCycle } = req.body;

      if (!organizationId || !plan || !billingCycle) {
        res.status(400).json({ 
          error: 'Missing required fields: organizationId, plan, billingCycle' 
        });
        return;
      }

      const command = {
        organizationId,
        plan,
        billingCycle
      };

      const subscription = await this.subscriptionService.createSubscription(command);
      res.status(201).json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const subscription = await this.subscriptionService.getSubscriptionById(id);

      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getSubscriptionsByOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const subscriptions = await this.subscriptionService.getSubscriptionsByOrganization(organizationId);

      const subscriptionList = subscriptions.map(subscription => ({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      }));

      res.json(subscriptionList);
    } catch (error) {
      console.error('Error getting subscriptions by organization:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getCurrentSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const subscription = await this.subscriptionService.getCurrentSubscription(organizationId);

      if (!subscription) {
        res.status(404).json({ error: 'No active subscription found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting current subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getActiveSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const { plan } = req.query;
      let subscriptions = await this.subscriptionService.getActiveSubscriptions();
      
      // Filter by plan if provided
      if (plan) {
        subscriptions = subscriptions.filter(s => s.getPlan() === plan);
      }

      const subscriptionList = subscriptions.map(subscription => ({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      }));

      res.json(subscriptionList);
    } catch (error) {
      console.error('Error getting active subscriptions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async upgradeSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newPlan, newBillingCycle } = req.body;

      if (!newPlan) {
        res.status(400).json({ error: 'Missing required field: newPlan' });
        return;
      }

      const command = {
        subscriptionId: id,
        newPlan,
        newBillingCycle
      };

      const subscription = await this.subscriptionService.upgradeSubscription(command);
      
      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async cancelSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason, cancelAtPeriodEnd } = req.body;

      const command = {
        subscriptionId: id,
        reason: reason || 'User requested cancellation',
        cancelAtPeriodEnd: cancelAtPeriodEnd || false
      };

      const subscription = await this.subscriptionService.cancelSubscription(command);

      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error canceling subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async renewSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const subscription = await this.subscriptionService.renewSubscription(id);

      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error renewing subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async suspendSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const subscription = await this.subscriptionService.suspendSubscription(
        id, 
        reason || 'Administrative suspension'
      );

      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error suspending subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async reactivateSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const subscription = await this.subscriptionService.reactivateSubscription(id);

      if (!subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error reactivating subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.subscriptionService.deleteSubscription(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting subscription:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const subscriptions = await this.subscriptionService.getAllSubscriptions();

      const subscriptionList = subscriptions.map(subscription => ({
        id: subscription.getId(),
        organizationId: subscription.getOrganizationId(),
        plan: subscription.getPlan(),
        status: subscription.getStatus(),
        billingCycle: subscription.getBillingCycle(),
        amount: subscription.getAmount(),
        currency: subscription.getCurrency(),
        startDate: subscription.getStartDate(),
        endDate: subscription.getEndDate(),
        nextBillingDate: subscription.getNextBillingDate(),
        trialEndDate: subscription.getTrialEndDate(),
        createdAt: subscription.getCreatedAt(),
        updatedAt: subscription.getUpdatedAt()
      }));

      res.json(subscriptionList);
    } catch (error) {
      console.error('Error getting all subscriptions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}