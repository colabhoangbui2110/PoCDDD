import { Sprint, SprintStatus } from '../../domain/aggregates/Sprint';
import { SprintRepository } from '../../domain/repositories/SprintRepository';
import { DomainEventPublisher } from '../../../shared/domain/DomainEvent';

export interface CreateSprintCommand {
  productId: string;
  name: string;
  goal: string;
  startDate: Date;
  endDate: Date;
  capacity: number;
}

export interface UpdateSprintGoalCommand {
  sprintId: string;
  goal: string;
}

export interface CancelSprintCommand {
  sprintId: string;
  reason: string;
}

export class SprintService {
  constructor(private sprintRepository: SprintRepository) {}

  async createSprint(command: CreateSprintCommand): Promise<string> {
    const sprint = Sprint.create({
      productId: command.productId,
      name: command.name,
      goal: command.goal,
      startDate: command.startDate,
      endDate: command.endDate,
      capacity: command.capacity,
      status: SprintStatus.PLANNED
    });

    await this.sprintRepository.save(sprint);
    
    // Publish domain events
    const events = sprint.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    sprint.markEventsAsCommitted();

    return sprint.id;
  }

  async startSprint(sprintId: string): Promise<void> {
    const sprint = await this.sprintRepository.findById(sprintId);
    if (!sprint) {
      throw new Error(`Sprint with id ${sprintId} not found`);
    }

    sprint.start();
    await this.sprintRepository.save(sprint);
    
    // Publish domain events
    const events = sprint.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    sprint.markEventsAsCommitted();
  }

  async completeSprint(sprintId: string): Promise<void> {
    const sprint = await this.sprintRepository.findById(sprintId);
    if (!sprint) {
      throw new Error(`Sprint with id ${sprintId} not found`);
    }

    sprint.complete();
    await this.sprintRepository.save(sprint);
    
    // Publish domain events
    const events = sprint.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    sprint.markEventsAsCommitted();
  }

  async cancelSprint(command: CancelSprintCommand): Promise<void> {
    const sprint = await this.sprintRepository.findById(command.sprintId);
    if (!sprint) {
      throw new Error(`Sprint with id ${command.sprintId} not found`);
    }

    sprint.cancel(command.reason);
    await this.sprintRepository.save(sprint);
    
    // Publish domain events
    const events = sprint.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    sprint.markEventsAsCommitted();
  }

  async updateSprintGoal(command: UpdateSprintGoalCommand): Promise<void> {
    const sprint = await this.sprintRepository.findById(command.sprintId);
    if (!sprint) {
      throw new Error(`Sprint with id ${command.sprintId} not found`);
    }

    sprint.updateGoal(command.goal);
    await this.sprintRepository.save(sprint);
    
    // Publish domain events
    const events = sprint.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    sprint.markEventsAsCommitted();
  }

  async getSprint(sprintId: string): Promise<Sprint | null> {
    return await this.sprintRepository.findById(sprintId);
  }

  async getSprintsByProduct(productId: string): Promise<Sprint[]> {
    return await this.sprintRepository.findByProductId(productId);
  }

  async getActiveSprints(): Promise<Sprint[]> {
    return await this.sprintRepository.findActiveSprints();
  }

  async getCurrentSprintForProduct(productId: string): Promise<Sprint | null> {
    return await this.sprintRepository.findCurrentSprintForProduct(productId);
  }

  async getAllSprints(): Promise<Sprint[]> {
    return await this.sprintRepository.findAll();
  }
}