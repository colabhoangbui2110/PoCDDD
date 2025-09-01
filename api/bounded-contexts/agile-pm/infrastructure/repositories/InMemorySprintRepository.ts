import { Sprint, SprintStatus } from '../../domain/aggregates/Sprint';
import { SprintRepository } from '../../domain/repositories/SprintRepository';

export class InMemorySprintRepository implements SprintRepository {
  private sprints: Map<string, Sprint> = new Map();

  async save(sprint: Sprint): Promise<void> {
    this.sprints.set(sprint.id, sprint);
  }

  async findById(id: string): Promise<Sprint | null> {
    return this.sprints.get(id) || null;
  }

  async findByProductId(productId: string): Promise<Sprint[]> {
    return Array.from(this.sprints.values())
      .filter(sprint => sprint.productId === productId);
  }

  async findByStatus(status: SprintStatus): Promise<Sprint[]> {
    return Array.from(this.sprints.values())
      .filter(sprint => sprint.status === status);
  }

  async findActiveSprints(): Promise<Sprint[]> {
    return Array.from(this.sprints.values())
      .filter(sprint => sprint.status === SprintStatus.ACTIVE);
  }

  async findCurrentSprintForProduct(productId: string): Promise<Sprint | null> {
    const activeSprints = Array.from(this.sprints.values())
      .filter(sprint => sprint.productId === productId && sprint.status === SprintStatus.ACTIVE);
    
    // Return the most recently started active sprint
    return activeSprints.sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0] || null;
  }

  async findAll(): Promise<Sprint[]> {
    return Array.from(this.sprints.values());
  }

  async delete(id: string): Promise<void> {
    this.sprints.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.sprints.clear();
  }

  size(): number {
    return this.sprints.size;
  }

  // Helper method to find sprints by date range
  async findSprintsByDateRange(startDate: Date, endDate: Date): Promise<Sprint[]> {
    return Array.from(this.sprints.values())
      .filter(sprint => 
        sprint.startDate >= startDate && sprint.endDate <= endDate
      );
  }
}