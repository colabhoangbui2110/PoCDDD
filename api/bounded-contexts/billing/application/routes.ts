import { Router } from 'express';
import { SubscriptionController } from './controllers/SubscriptionController';

const router = Router();

// Initialize controllers
const subscriptionController = new SubscriptionController();

// Subscription routes
router.post('/subscriptions', (req, res) => subscriptionController.createSubscription(req, res));
router.get('/subscriptions/:id', (req, res) => subscriptionController.getSubscription(req, res));
router.get('/subscriptions/organization/:organizationId', (req, res) => subscriptionController.getSubscriptionsByOrganization(req, res));
router.get('/subscriptions/organization/:organizationId/current', (req, res) => subscriptionController.getCurrentSubscription(req, res));
router.get('/subscriptions/active', (req, res) => subscriptionController.getActiveSubscriptions(req, res));
router.put('/subscriptions/:id/upgrade', (req, res) => subscriptionController.upgradeSubscription(req, res));
router.put('/subscriptions/:id/cancel', (req, res) => subscriptionController.cancelSubscription(req, res));
router.put('/subscriptions/:id/renew', (req, res) => subscriptionController.renewSubscription(req, res));
router.put('/subscriptions/:id/suspend', (req, res) => subscriptionController.suspendSubscription(req, res));
router.put('/subscriptions/:id/reactivate', (req, res) => subscriptionController.reactivateSubscription(req, res));
router.delete('/subscriptions/:id', (req, res) => subscriptionController.deleteSubscription(req, res));
router.get('/subscriptions', (req, res) => subscriptionController.getAllSubscriptions(req, res));

export default router;