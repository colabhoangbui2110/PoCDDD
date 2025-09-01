import { BacklogItem, BacklogItemStatus } from '../aggregates/BacklogItem';

export interface BacklogItemRepository {
  save(backlogItem: BacklogItem): Promise<void>;
  findById(id: string): Promise<BacklogItem | null>;
  findByProductId(productId: string): Promise<BacklogItem[]>;
  findBySprintId(sprintId: string): Promise<BacklogItem[]>;
  findByStatus(status: BacklogItemStatus): Promise<BacklogItem[]>;
  findByAssigneeId(assigneeId: string): Promise<BacklogItem[]>;
  findAll(): Promise<BacklogItem[]>;
  delete(id: string): Promise<void>;
}