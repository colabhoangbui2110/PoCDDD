export interface DomainEvent {
  eventId: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, any>;
  version: number;
  occurredAt: string;
}

export interface DomainEventHandler<T extends DomainEvent = DomainEvent> {
  handle(event: T): Promise<void>;
}

export class DomainEventPublisher {
  private static handlers: Map<string, DomainEventHandler[]> = new Map();

  public static subscribe<T extends DomainEvent>(
    eventType: string,
    handler: DomainEventHandler<T>
  ): void {
    const existingHandlers = this.handlers.get(eventType) || [];
    existingHandlers.push(handler as DomainEventHandler);
    this.handlers.set(eventType, existingHandlers);
  }

  public static async publish(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.eventType) || [];
    
    // Execute all handlers in parallel
    await Promise.all(
      handlers.map(handler => handler.handle(event))
    );
  }

  public static async publishMany(events: DomainEvent[]): Promise<void> {
    await Promise.all(
      events.map(event => this.publish(event))
    );
  }

  public static clear(): void {
    this.handlers.clear();
  }
}