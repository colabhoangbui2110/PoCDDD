import { Router } from 'express';
import { ProductController } from './application/controllers/ProductController';
import { BacklogItemController } from './application/controllers/BacklogItemController';
import { SprintController } from './application/controllers/SprintController';

const router = Router();

// Initialize controllers
const productController = new ProductController();
const backlogItemController = new BacklogItemController();
const sprintController = new SprintController();

// Product routes
router.post('/products', (req, res) => productController.createProduct(req, res));
router.get('/products', (req, res) => productController.getAllProducts(req, res));
router.get('/products/:id', (req, res) => productController.getProduct(req, res));
router.get('/products/owner/:ownerId', (req, res) => productController.getProductsByOwner(req, res));
router.put('/products/:id', (req, res) => productController.updateProduct(req, res));
router.patch('/products/:id/archive', (req, res) => productController.archiveProduct(req, res));
router.delete('/products/:id', (req, res) => productController.deleteProduct(req, res));

// Backlog Item routes
router.post('/backlog-items', (req, res) => backlogItemController.createBacklogItem(req, res));
router.get('/backlog-items/:id', (req, res) => backlogItemController.getBacklogItem(req, res));
router.get('/products/:productId/backlog-items', (req, res) => backlogItemController.getBacklogItemsByProduct(req, res));
router.get('/sprints/:sprintId/backlog-items', (req, res) => backlogItemController.getBacklogItemsBySprint(req, res));
router.put('/backlog-items/:id', (req, res) => backlogItemController.updateBacklogItem(req, res));
router.patch('/backlog-items/:id/assign', (req, res) => backlogItemController.assignBacklogItem(req, res));
router.patch('/backlog-items/:id/move-to-sprint', (req, res) => backlogItemController.moveToSprint(req, res));
router.patch('/backlog-items/:id/status', (req, res) => backlogItemController.updateStatus(req, res));
router.delete('/backlog-items/:id', (req, res) => backlogItemController.deleteBacklogItem(req, res));

// Sprint routes
router.post('/sprints', (req, res) => sprintController.createSprint(req, res));
router.get('/sprints', (req, res) => sprintController.getAllSprints(req, res));
router.get('/sprints/active', (req, res) => sprintController.getActiveSprints(req, res));
router.get('/sprints/:id', (req, res) => sprintController.getSprint(req, res));
router.get('/products/:productId/sprints', (req, res) => sprintController.getSprintsByProduct(req, res));
router.get('/products/:productId/sprints/current', (req, res) => sprintController.getCurrentSprint(req, res));
router.put('/sprints/:id', (req, res) => sprintController.updateSprint(req, res));
router.patch('/sprints/:id/start', (req, res) => sprintController.startSprint(req, res));
router.patch('/sprints/:id/complete', (req, res) => sprintController.completeSprint(req, res));
router.patch('/sprints/:id/cancel', (req, res) => sprintController.cancelSprint(req, res));
router.delete('/sprints/:id', (req, res) => sprintController.deleteSprint(req, res));

export default router;