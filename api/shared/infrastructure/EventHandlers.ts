import { DomainEvent, DomainEventHandler } from '../domain/DomainEvent';

// Registry for domain event handlers
export class DomainEventHandlerRegistry {
  private static handlers: Map<string, DomainEventHandler[]> = new Map();

  public static register(eventType: string, handler: DomainEventHandler): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  public static getHandlers(eventType: string): DomainEventHandler[] {
    return this.handlers.get(eventType) || [];
  }

  public static clear(): void {
    this.handlers.clear();
  }
}

// Base class for event handlers
export abstract class BaseEventHandler implements DomainEventHandler {
  abstract handle(event: DomainEvent): Promise<void>;

  protected async handleWithRetry(
    event: DomainEvent,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<void> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.handle(event);
        return;
      } catch (error) {
        lastError = error as Error;
        console.warn(`Event handler failed (attempt ${attempt}/${maxRetries}):`, error);
        
        if (attempt < maxRetries) {
          await this.delay(delayMs * attempt);
        }
      }
    }
    
    throw new Error(`Event handler failed after ${maxRetries} attempts: ${lastError?.message}`);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Cross-context event handlers

// When a user is created in Collaboration context, create corresponding employee in HR
export class UserCreatedHandler extends BaseEventHandler {
  async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'UserCreated') return;
    
    console.log('Handling UserCreated event:', event.data);
    // In a real implementation, this would call HR service to create employee
    // For now, we'll just log the event
  }
}

// When a product is created, notify collaboration context for discussions
export class ProductCreatedHandler extends BaseEventHandler {
  async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'ProductCreated') return;
    
    console.log('Handling ProductCreated event:', event.data);
    // In a real implementation, this would set up collaboration spaces
  }
}

// When a subscription is created, update user permissions
export class SubscriptionCreatedHandler extends BaseEventHandler {
  async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'SubscriptionCreated') return;
    
    console.log('Handling SubscriptionCreated event:', event.data);
    // In a real implementation, this would update user access levels
  }
}

// When an employee is hired, create user account in collaboration context
export class EmployeeHiredHandler extends BaseEventHandler {
  async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'EmployeeHired') return;
    
    console.log('Handling EmployeeHired event:', event.data);
    // In a real implementation, this would create user account
  }
}

// When a sprint starts, notify relevant stakeholders
export class SprintStartedHandler extends BaseEventHandler {
  async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'SprintStarted') return;
    
    console.log('Handling SprintStarted event:', event.data);
    // In a real implementation, this would send notifications
  }
}

// When a backlog item is completed, update project metrics
export class BacklogItemCompletedHandler extends BaseEventHandler {
  async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'BacklogItemCompleted') return;
    
    console.log('Handling BacklogItemCompleted event:', event.data);
    // In a real implementation, this would update analytics/metrics
  }
}

// Initialize default event handlers
export function initializeEventHandlers(): void {
  DomainEventHandlerRegistry.register('UserCreated', new UserCreatedHandler());
  DomainEventHandlerRegistry.register('ProductCreated', new ProductCreatedHandler());
  DomainEventHandlerRegistry.register('SubscriptionCreated', new SubscriptionCreatedHandler());
  DomainEventHandlerRegistry.register('EmployeeHired', new EmployeeHiredHandler());
  DomainEventHandlerRegistry.register('SprintStarted', new SprintStartedHandler());
  DomainEventHandlerRegistry.register('BacklogItemCompleted', new BacklogItemCompletedHandler());
}