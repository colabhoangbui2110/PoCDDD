import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { InMemoryUserRepository } from '../../infrastructure/repositories/InMemoryUserRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class UserController {
  private userService: UserService;

  constructor() {
    const userRepository = new InMemoryUserRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.userService = new UserService(userRepository, eventPublisher);
  }

  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const { email, name, role, organizationId } = req.body;

      if (!email || !name || !organizationId) {
        res.status(400).json({ 
          error: 'Missing required fields: email, name, organizationId' 
        });
        return;
      }

      const command = {
        email,
        name,
        role: role || 'MEMBER',
        organizationId
      };

      const user = await this.userService.createUser(command);
      res.status(201).json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await this.userService.getUserById(id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUserByEmail(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.params;
      const user = await this.userService.getUserByEmail(email);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting user by email:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUsersByRole(req: Request, res: Response): Promise<void> {
    try {
      const { role } = req.params;
      const { organizationId } = req.query;
      
      let users = await this.userService.getUsersByRole(role);
      
      // Filter by organization if provided
      if (organizationId) {
        users = users.filter(user => user.getOrganizationId() === organizationId);
      }

      const userList = users.map(user => ({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      }));

      res.json(userList);
    } catch (error) {
      console.error('Error getting users by role:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getActiveUsers(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.query;
      let users = await this.userService.getActiveUsers();
      
      // Filter by organization if provided
      if (organizationId) {
        users = users.filter(user => user.getOrganizationId() === organizationId);
      }

      const userList = users.map(user => ({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      }));

      res.json(userList);
    } catch (error) {
      console.error('Error getting active users:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, role } = req.body;

      const command = {
        userId: id,
        name,
        role
      };

      const user = await this.userService.updateUser(command);
      
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async activateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await this.userService.activateUser(id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error activating user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deactivateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await this.userService.deactivateUser(id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error deactivating user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateLastActive(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await this.userService.updateLastActive(id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating last active:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.userService.deleteUser(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.query;
      let users = await this.userService.getAllUsers();
      
      // Filter by organization if provided
      if (organizationId) {
        users = users.filter(user => user.getOrganizationId() === organizationId);
      }

      const userList = users.map(user => ({
        id: user.getId(),
        email: user.getEmail(),
        name: user.getName(),
        role: user.getRole(),
        status: user.getStatus(),
        organizationId: user.getOrganizationId(),
        lastActiveAt: user.getLastActiveAt(),
        createdAt: user.getCreatedAt(),
        updatedAt: user.getUpdatedAt()
      }));

      res.json(userList);
    } catch (error) {
      console.error('Error getting all users:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}