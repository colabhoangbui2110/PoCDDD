import { User, UserRole, UserStatus } from '../../domain/aggregates/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

export class InMemoryUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();

  async save(user: User): Promise<void> {
    this.users.set(user.id, user);
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return Array.from(this.users.values())
      .find(user => user.email === email) || null;
  }

  async findByRole(role: UserRole): Promise<User[]> {
    return Array.from(this.users.values())
      .filter(user => user.role === role);
  }

  async findByStatus(status: UserStatus): Promise<User[]> {
    return Array.from(this.users.values())
      .filter(user => user.status === status);
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async delete(id: string): Promise<void> {
    this.users.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.users.clear();
  }

  size(): number {
    return this.users.size;
  }

  // Helper method to find users by name pattern
  async findByNamePattern(pattern: string): Promise<User[]> {
    const regex = new RegExp(pattern, 'i');
    return Array.from(this.users.values())
      .filter(user => regex.test(user.name));
  }

  // Helper method to find active users
  async findActiveUsers(): Promise<User[]> {
    return Array.from(this.users.values())
      .filter(user => user.status === UserStatus.ACTIVE);
  }
}