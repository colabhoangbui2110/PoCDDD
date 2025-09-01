import { Request, Response } from 'express';
import { SprintService } from '../services/SprintService';
import { InMemorySprintRepository } from '../../infrastructure/repositories/InMemorySprintRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class SprintController {
  private sprintService: SprintService;

  constructor() {
    const sprintRepository = new InMemorySprintRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.sprintService = new SprintService(sprintRepository, eventPublisher);
  }

  async createSprint(req: Request, res: Response): Promise<void> {
    try {
      const { name, productId, startDate, endDate, goal } = req.body;

      if (!name || !productId || !startDate || !endDate) {
        res.status(400).json({ 
          error: 'Missing required fields: name, productId, startDate, endDate' 
        });
        return;
      }

      const command = {
        name,
        productId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        goal: goal || ''
      };

      const sprint = await this.sprintService.createSprint(command);
      res.status(201).json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error creating sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const sprint = await this.sprintService.getSprintById(id);

      if (!sprint) {
        res.status(404).json({ error: 'Sprint not found' });
        return;
      }

      res.json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getSprintsByProduct(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      const sprints = await this.sprintService.getSprintsByProduct(productId);

      const sprintList = sprints.map(sprint => ({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      }));

      res.json(sprintList);
    } catch (error) {
      console.error('Error getting sprints by product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getActiveSprints(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.query;
      let sprints;

      if (productId) {
        sprints = await this.sprintService.getActiveSprintsByProduct(productId as string);
      } else {
        sprints = await this.sprintService.getActiveSprints();
      }

      const sprintList = sprints.map(sprint => ({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      }));

      res.json(sprintList);
    } catch (error) {
      console.error('Error getting active sprints:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getCurrentSprint(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      const sprint = await this.sprintService.getCurrentSprint(productId);

      if (!sprint) {
        res.status(404).json({ error: 'No current sprint found for this product' });
        return;
      }

      res.json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting current sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, goal, startDate, endDate } = req.body;

      const command = {
        sprintId: id,
        name,
        goal,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined
      };

      const sprint = await this.sprintService.updateSprint(command);
      
      if (!sprint) {
        res.status(404).json({ error: 'Sprint not found' });
        return;
      }

      res.json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async startSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const sprint = await this.sprintService.startSprint(id);

      if (!sprint) {
        res.status(404).json({ error: 'Sprint not found' });
        return;
      }

      res.json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error starting sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async completeSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { actualVelocity } = req.body;

      const sprint = await this.sprintService.completeSprint(id, actualVelocity);

      if (!sprint) {
        res.status(404).json({ error: 'Sprint not found' });
        return;
      }

      res.json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error completing sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async cancelSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const sprint = await this.sprintService.cancelSprint(id);

      if (!sprint) {
        res.status(404).json({ error: 'Sprint not found' });
        return;
      }

      res.json({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error cancelling sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.sprintService.deleteSprint(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllSprints(req: Request, res: Response): Promise<void> {
    try {
      const sprints = await this.sprintService.getAllSprints();

      const sprintList = sprints.map(sprint => ({
        id: sprint.getId(),
        name: sprint.getName(),
        productId: sprint.getProductId(),
        status: sprint.getStatus(),
        startDate: sprint.getStartDate(),
        endDate: sprint.getEndDate(),
        goal: sprint.getGoal(),
        velocity: sprint.getVelocity(),
        createdAt: sprint.getCreatedAt(),
        updatedAt: sprint.getUpdatedAt()
      }));

      res.json(sprintList);
    } catch (error) {
      console.error('Error getting all sprints:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}