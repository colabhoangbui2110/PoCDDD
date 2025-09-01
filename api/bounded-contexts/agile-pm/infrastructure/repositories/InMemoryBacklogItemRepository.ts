import { BacklogItem, BacklogItemStatus } from '../../domain/aggregates/BacklogItem';
import { BacklogItemRepository } from '../../domain/repositories/BacklogItemRepository';

export class InMemoryBacklogItemRepository implements BacklogItemRepository {
  private backlogItems: Map<string, BacklogItem> = new Map();

  async save(backlogItem: BacklogItem): Promise<void> {
    this.backlogItems.set(backlogItem.id, backlogItem);
  }

  async findById(id: string): Promise<BacklogItem | null> {
    return this.backlogItems.get(id) || null;
  }

  async findByProductId(productId: string): Promise<BacklogItem[]> {
    return Array.from(this.backlogItems.values())
      .filter(item => item.productId === productId);
  }

  async findBySprintId(sprintId: string): Promise<BacklogItem[]> {
    return Array.from(this.backlogItems.values())
      .filter(item => item.sprintId === sprintId);
  }

  async findByStatus(status: BacklogItemStatus): Promise<BacklogItem[]> {
    return Array.from(this.backlogItems.values())
      .filter(item => item.status === status);
  }

  async findByAssigneeId(assigneeId: string): Promise<BacklogItem[]> {
    return Array.from(this.backlogItems.values())
      .filter(item => item.assigneeId === assigneeId);
  }

  async findAll(): Promise<BacklogItem[]> {
    return Array.from(this.backlogItems.values());
  }

  async delete(id: string): Promise<void> {
    this.backlogItems.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.backlogItems.clear();
  }

  size(): number {
    return this.backlogItems.size;
  }
}