import { User, UserRole, UserStatus } from '../aggregates/User';

export interface UserRepository {
  save(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByRole(role: UserRole): Promise<User[]>;
  findByStatus(status: UserStatus): Promise<User[]>;
  findAll(): Promise<User[]>;
  delete(id: string): Promise<void>;
}