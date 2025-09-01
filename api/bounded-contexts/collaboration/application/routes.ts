import { Router } from 'express';
import { UserController } from './controllers/UserController';
import { DiscussionController } from './controllers/DiscussionController';

const router = Router();

// Initialize controllers
const userController = new UserController();
const discussionController = new DiscussionController();

// User routes
router.post('/users', (req, res) => userController.createUser(req, res));
router.get('/users/:id', (req, res) => userController.getUser(req, res));
router.get('/users/email/:email', (req, res) => userController.getUserByEmail(req, res));
router.get('/users/role/:role', (req, res) => userController.getUsersByRole(req, res));
router.get('/users/active', (req, res) => userController.getActiveUsers(req, res));
router.put('/users/:id', (req, res) => userController.updateUser(req, res));
router.put('/users/:id/activate', (req, res) => userController.activateUser(req, res));
router.put('/users/:id/deactivate', (req, res) => userController.deactivateUser(req, res));
router.put('/users/:id/last-active', (req, res) => userController.updateLastActive(req, res));
router.delete('/users/:id', (req, res) => userController.deleteUser(req, res));
router.get('/users', (req, res) => userController.getAllUsers(req, res));

// Discussion routes
router.post('/discussions', (req, res) => discussionController.createDiscussion(req, res));
router.get('/discussions/:id', (req, res) => discussionController.getDiscussion(req, res));
router.get('/discussions/author/:authorId', (req, res) => discussionController.getDiscussionsByAuthor(req, res));
router.get('/discussions/type/:type', (req, res) => discussionController.getDiscussionsByType(req, res));
router.get('/discussions/context/:contextId', (req, res) => discussionController.getDiscussionsByContext(req, res));
router.get('/discussions/active', (req, res) => discussionController.getActiveDiscussions(req, res));
router.put('/discussions/:id', (req, res) => discussionController.updateDiscussion(req, res));
router.post('/discussions/:id/comments', (req, res) => discussionController.addComment(req, res));
router.post('/discussions/:id/participants', (req, res) => discussionController.addParticipant(req, res));
router.put('/discussions/:id/close', (req, res) => discussionController.closeDiscussion(req, res));
router.put('/discussions/:id/reopen', (req, res) => discussionController.reopenDiscussion(req, res));
router.delete('/discussions/:id', (req, res) => discussionController.deleteDiscussion(req, res));
router.get('/discussions', (req, res) => discussionController.getAllDiscussions(req, res));

export default router;