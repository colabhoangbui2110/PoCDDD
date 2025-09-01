import { Sprint, SprintStatus } from '../aggregates/Sprint';

export interface SprintRepository {
  save(sprint: Sprint): Promise<void>;
  findById(id: string): Promise<Sprint | null>;
  findByProductId(productId: string): Promise<Sprint[]>;
  findByStatus(status: SprintStatus): Promise<Sprint[]>;
  findActiveSprints(): Promise<Sprint[]>;
  findCurrentSprintForProduct(productId: string): Promise<Sprint | null>;
  findAll(): Promise<Sprint[]>;
  delete(id: string): Promise<void>;
}