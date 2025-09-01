import { BacklogItem, BacklogItemType, BacklogItemStatus } from '../../domain/aggregates/BacklogItem';
import { BacklogItemRepository } from '../../domain/repositories/BacklogItemRepository';
import { DomainEventPublisher } from '../../../shared/domain/DomainEvent';

export interface CreateBacklogItemCommand {
  productId: string;
  title: string;
  description: string;
  type: BacklogItemType;
  priority: number;
  storyPoints?: number;
}

export interface CommitBacklogItemCommand {
  backlogItemId: string;
  sprintId: string;
}

export interface StartWorkCommand {
  backlogItemId: string;
  assigneeId: string;
}

export interface EstimateBacklogItemCommand {
  backlogItemId: string;
  storyPoints: number;
}

export class BacklogItemService {
  constructor(private backlogItemRepository: BacklogItemRepository) {}

  async createBacklogItem(command: CreateBacklogItemCommand): Promise<string> {
    const backlogItem = BacklogItem.create({
      productId: command.productId,
      title: command.title,
      description: command.description,
      type: command.type,
      priority: command.priority,
      storyPoints: command.storyPoints,
      status: BacklogItemStatus.NEW
    });

    await this.backlogItemRepository.save(backlogItem);
    
    // Publish domain events
    const events = backlogItem.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    backlogItem.markEventsAsCommitted();

    return backlogItem.id;
  }

  async commitToSprint(command: CommitBacklogItemCommand): Promise<void> {
    const backlogItem = await this.backlogItemRepository.findById(command.backlogItemId);
    if (!backlogItem) {
      throw new Error(`BacklogItem with id ${command.backlogItemId} not found`);
    }

    backlogItem.commitToSprint(command.sprintId);
    await this.backlogItemRepository.save(backlogItem);
    
    // Publish domain events
    const events = backlogItem.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    backlogItem.markEventsAsCommitted();
  }

  async startWork(command: StartWorkCommand): Promise<void> {
    const backlogItem = await this.backlogItemRepository.findById(command.backlogItemId);
    if (!backlogItem) {
      throw new Error(`BacklogItem with id ${command.backlogItemId} not found`);
    }

    backlogItem.startWork(command.assigneeId);
    await this.backlogItemRepository.save(backlogItem);
    
    // Publish domain events
    const events = backlogItem.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    backlogItem.markEventsAsCommitted();
  }

  async markAsDone(backlogItemId: string): Promise<void> {
    const backlogItem = await this.backlogItemRepository.findById(backlogItemId);
    if (!backlogItem) {
      throw new Error(`BacklogItem with id ${backlogItemId} not found`);
    }

    backlogItem.markAsDone();
    await this.backlogItemRepository.save(backlogItem);
    
    // Publish domain events
    const events = backlogItem.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    backlogItem.markEventsAsCommitted();
  }

  async estimateStoryPoints(command: EstimateBacklogItemCommand): Promise<void> {
    const backlogItem = await this.backlogItemRepository.findById(command.backlogItemId);
    if (!backlogItem) {
      throw new Error(`BacklogItem with id ${command.backlogItemId} not found`);
    }

    backlogItem.estimateStoryPoints(command.storyPoints);
    await this.backlogItemRepository.save(backlogItem);
    
    // Publish domain events
    const events = backlogItem.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    backlogItem.markEventsAsCommitted();
  }

  async getBacklogItem(backlogItemId: string): Promise<BacklogItem | null> {
    return await this.backlogItemRepository.findById(backlogItemId);
  }

  async getBacklogItemsByProduct(productId: string): Promise<BacklogItem[]> {
    return await this.backlogItemRepository.findByProductId(productId);
  }

  async getBacklogItemsBySprint(sprintId: string): Promise<BacklogItem[]> {
    return await this.backlogItemRepository.findBySprintId(sprintId);
  }

  async getBacklogItemsByAssignee(assigneeId: string): Promise<BacklogItem[]> {
    return await this.backlogItemRepository.findByAssigneeId(assigneeId);
  }

  async getAllBacklogItems(): Promise<BacklogItem[]> {
    return await this.backlogItemRepository.findAll();
  }
}