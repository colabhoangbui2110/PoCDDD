import { Request, Response } from 'express';
import { BacklogItemService } from '../services/BacklogItemService';
import { InMemoryBacklogItemRepository } from '../../infrastructure/repositories/InMemoryBacklogItemRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class BacklogItemController {
  private backlogItemService: BacklogItemService;

  constructor() {
    const backlogItemRepository = new InMemoryBacklogItemRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.backlogItemService = new BacklogItemService(backlogItemRepository, eventPublisher);
  }

  async createBacklogItem(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, productId, priority, storyPoints, acceptanceCriteria } = req.body;

      if (!title || !productId) {
        res.status(400).json({ 
          error: 'Missing required fields: title, productId' 
        });
        return;
      }

      const command = {
        title,
        description: description || '',
        productId,
        priority: priority || 'MEDIUM',
        storyPoints: storyPoints || 0,
        acceptanceCriteria: acceptanceCriteria || []
      };

      const backlogItem = await this.backlogItemService.createBacklogItem(command);
      res.status(201).json({
        id: backlogItem.getId(),
        title: backlogItem.getTitle(),
        description: backlogItem.getDescription(),
        productId: backlogItem.getProductId(),
        priority: backlogItem.getPriority(),
        status: backlogItem.getStatus(),
        storyPoints: backlogItem.getStoryPoints(),
        assigneeId: backlogItem.getAssigneeId(),
        sprintId: backlogItem.getSprintId(),
        acceptanceCriteria: backlogItem.getAcceptanceCriteria(),
        createdAt: backlogItem.getCreatedAt(),
        updatedAt: backlogItem.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error creating backlog item:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getBacklogItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const backlogItem = await this.backlogItemService.getBacklogItemById(id);

      if (!backlogItem) {
        res.status(404).json({ error: 'Backlog item not found' });
        return;
      }

      res.json({
        id: backlogItem.getId(),
        title: backlogItem.getTitle(),
        description: backlogItem.getDescription(),
        productId: backlogItem.getProductId(),
        priority: backlogItem.getPriority(),
        status: backlogItem.getStatus(),
        storyPoints: backlogItem.getStoryPoints(),
        assigneeId: backlogItem.getAssigneeId(),
        sprintId: backlogItem.getSprintId(),
        acceptanceCriteria: backlogItem.getAcceptanceCriteria(),
        createdAt: backlogItem.getCreatedAt(),
        updatedAt: backlogItem.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting backlog item:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getBacklogItemsByProduct(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      const backlogItems = await this.backlogItemService.getBacklogItemsByProduct(productId);

      const itemList = backlogItems.map(item => ({
        id: item.getId(),
        title: item.getTitle(),
        description: item.getDescription(),
        productId: item.getProductId(),
        priority: item.getPriority(),
        status: item.getStatus(),
        storyPoints: item.getStoryPoints(),
        assigneeId: item.getAssigneeId(),
        sprintId: item.getSprintId(),
        acceptanceCriteria: item.getAcceptanceCriteria(),
        createdAt: item.getCreatedAt(),
        updatedAt: item.getUpdatedAt()
      }));

      res.json(itemList);
    } catch (error) {
      console.error('Error getting backlog items by product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getBacklogItemsBySprint(req: Request, res: Response): Promise<void> {
    try {
      const { sprintId } = req.params;
      const backlogItems = await this.backlogItemService.getBacklogItemsBySprint(sprintId);

      const itemList = backlogItems.map(item => ({
        id: item.getId(),
        title: item.getTitle(),
        description: item.getDescription(),
        productId: item.getProductId(),
        priority: item.getPriority(),
        status: item.getStatus(),
        storyPoints: item.getStoryPoints(),
        assigneeId: item.getAssigneeId(),
        sprintId: item.getSprintId(),
        acceptanceCriteria: item.getAcceptanceCriteria(),
        createdAt: item.getCreatedAt(),
        updatedAt: item.getUpdatedAt()
      }));

      res.json(itemList);
    } catch (error) {
      console.error('Error getting backlog items by sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateBacklogItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { title, description, priority, storyPoints, acceptanceCriteria } = req.body;

      const command = {
        backlogItemId: id,
        title,
        description,
        priority,
        storyPoints,
        acceptanceCriteria
      };

      const backlogItem = await this.backlogItemService.updateBacklogItem(command);
      
      if (!backlogItem) {
        res.status(404).json({ error: 'Backlog item not found' });
        return;
      }

      res.json({
        id: backlogItem.getId(),
        title: backlogItem.getTitle(),
        description: backlogItem.getDescription(),
        productId: backlogItem.getProductId(),
        priority: backlogItem.getPriority(),
        status: backlogItem.getStatus(),
        storyPoints: backlogItem.getStoryPoints(),
        assigneeId: backlogItem.getAssigneeId(),
        sprintId: backlogItem.getSprintId(),
        acceptanceCriteria: backlogItem.getAcceptanceCriteria(),
        createdAt: backlogItem.getCreatedAt(),
        updatedAt: backlogItem.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating backlog item:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async assignBacklogItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { assigneeId } = req.body;

      if (!assigneeId) {
        res.status(400).json({ error: 'Missing required field: assigneeId' });
        return;
      }

      const backlogItem = await this.backlogItemService.assignBacklogItem(id, assigneeId);

      if (!backlogItem) {
        res.status(404).json({ error: 'Backlog item not found' });
        return;
      }

      res.json({
        id: backlogItem.getId(),
        title: backlogItem.getTitle(),
        description: backlogItem.getDescription(),
        productId: backlogItem.getProductId(),
        priority: backlogItem.getPriority(),
        status: backlogItem.getStatus(),
        storyPoints: backlogItem.getStoryPoints(),
        assigneeId: backlogItem.getAssigneeId(),
        sprintId: backlogItem.getSprintId(),
        acceptanceCriteria: backlogItem.getAcceptanceCriteria(),
        createdAt: backlogItem.getCreatedAt(),
        updatedAt: backlogItem.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error assigning backlog item:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async moveToSprint(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { sprintId } = req.body;

      if (!sprintId) {
        res.status(400).json({ error: 'Missing required field: sprintId' });
        return;
      }

      const backlogItem = await this.backlogItemService.moveToSprint(id, sprintId);

      if (!backlogItem) {
        res.status(404).json({ error: 'Backlog item not found' });
        return;
      }

      res.json({
        id: backlogItem.getId(),
        title: backlogItem.getTitle(),
        description: backlogItem.getDescription(),
        productId: backlogItem.getProductId(),
        priority: backlogItem.getPriority(),
        status: backlogItem.getStatus(),
        storyPoints: backlogItem.getStoryPoints(),
        assigneeId: backlogItem.getAssigneeId(),
        sprintId: backlogItem.getSprintId(),
        acceptanceCriteria: backlogItem.getAcceptanceCriteria(),
        createdAt: backlogItem.getCreatedAt(),
        updatedAt: backlogItem.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error moving backlog item to sprint:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        res.status(400).json({ error: 'Missing required field: status' });
        return;
      }

      const backlogItem = await this.backlogItemService.updateStatus(id, status);

      if (!backlogItem) {
        res.status(404).json({ error: 'Backlog item not found' });
        return;
      }

      res.json({
        id: backlogItem.getId(),
        title: backlogItem.getTitle(),
        description: backlogItem.getDescription(),
        productId: backlogItem.getProductId(),
        priority: backlogItem.getPriority(),
        status: backlogItem.getStatus(),
        storyPoints: backlogItem.getStoryPoints(),
        assigneeId: backlogItem.getAssigneeId(),
        sprintId: backlogItem.getSprintId(),
        acceptanceCriteria: backlogItem.getAcceptanceCriteria(),
        createdAt: backlogItem.getCreatedAt(),
        updatedAt: backlogItem.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating backlog item status:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteBacklogItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.backlogItemService.deleteBacklogItem(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting backlog item:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}