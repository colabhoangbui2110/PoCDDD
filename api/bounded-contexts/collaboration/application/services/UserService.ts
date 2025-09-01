import { User, UserRole } from '../../domain/aggregates/User';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { DomainEventPublisher } from '../../../shared/domain/DomainEvent';

export interface RegisterUserCommand {
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  bio?: string;
}

export interface UpdateUserProfileCommand {
  userId: string;
  name: string;
  bio?: string;
  avatarUrl?: string;
}

export interface ChangeUserRoleCommand {
  userId: string;
  newRole: UserRole;
}

export interface SuspendUserCommand {
  userId: string;
  reason: string;
}

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async registerUser(command: RegisterUserCommand): Promise<string> {
    // Check if user with email already exists
    const existingUser = await this.userRepository.findByEmail(command.email);
    if (existingUser) {
      throw new Error(`User with email ${command.email} already exists`);
    }

    const user = User.create({
      email: command.email,
      name: command.name,
      role: command.role,
      avatarUrl: command.avatarUrl,
      bio: command.bio
    });

    await this.userRepository.save(user);
    
    // Publish domain events
    const events = user.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    user.markEventsAsCommitted();

    return user.id;
  }

  async updateUserProfile(command: UpdateUserProfileCommand): Promise<void> {
    const user = await this.userRepository.findById(command.userId);
    if (!user) {
      throw new Error(`User with id ${command.userId} not found`);
    }

    user.updateProfile(command.name, command.bio, command.avatarUrl);
    await this.userRepository.save(user);
    
    // Publish domain events
    const events = user.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    user.markEventsAsCommitted();
  }

  async changeUserRole(command: ChangeUserRoleCommand): Promise<void> {
    const user = await this.userRepository.findById(command.userId);
    if (!user) {
      throw new Error(`User with id ${command.userId} not found`);
    }

    user.changeRole(command.newRole);
    await this.userRepository.save(user);
    
    // Publish domain events
    const events = user.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    user.markEventsAsCommitted();
  }

  async suspendUser(command: SuspendUserCommand): Promise<void> {
    const user = await this.userRepository.findById(command.userId);
    if (!user) {
      throw new Error(`User with id ${command.userId} not found`);
    }

    user.suspend(command.reason);
    await this.userRepository.save(user);
    
    // Publish domain events
    const events = user.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    user.markEventsAsCommitted();
  }

  async activateUser(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error(`User with id ${userId} not found`);
    }

    user.activate();
    await this.userRepository.save(user);
    
    // Publish domain events
    const events = user.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    user.markEventsAsCommitted();
  }

  async getUser(userId: string): Promise<User | null> {
    return await this.userRepository.findById(userId);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findByEmail(email);
  }

  async getUsersByRole(role: UserRole): Promise<User[]> {
    return await this.userRepository.findByRole(role);
  }

  async getAllUsers(): Promise<User[]> {
    return await this.userRepository.findAll();
  }
}