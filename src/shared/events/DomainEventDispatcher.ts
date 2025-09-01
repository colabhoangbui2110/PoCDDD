import { DomainEvent } from './DomainEvent';
import { DomainEventHandler } from './DomainEventHandler';

export class DomainEventDispatcher {
  private static instance: DomainEventDispatcher;
  private handlers: Map<string, DomainEventHandler[]> = new Map();
  private eventQueue: DomainEvent[] = [];
  private isProcessing = false;

  private constructor() {}

  public static getInstance(): DomainEventDispatcher {
    if (!DomainEventDispatcher.instance) {
      DomainEventDispatcher.instance = new DomainEventDispatcher();
    }
    return DomainEventDispatcher.instance;
  }

  public subscribe(eventType: string, handler: DomainEventHandler): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  public unsubscribe(eventType: string, handler: DomainEventHandler): void {
    const eventHandlers = this.handlers.get(eventType);
    if (eventHandlers) {
      const index = eventHandlers.indexOf(handler);
      if (index > -1) {
        eventHandlers.splice(index, 1);
      }
    }
  }

  public async publish(event: DomainEvent): Promise<void> {
    this.eventQueue.push(event);
    
    if (!this.isProcessing) {
      await this.processQueue();
    }
  }

  /**
   * Process events in the queue
   */
  private async processQueue(): Promise<void> {
    this.isProcessing = true;
    
    while (this.eventQueue.length > 0) {
      const event = this.eventQueue.shift();
      if (event) {
        await this.dispatchEvent(event);
      }
    }
    
    this.isProcessing = false;
  }

  /**
   * Dispatch a single event to all registered handlers
   */
  private async dispatchEvent(event: DomainEvent): Promise<void> {
    const eventType = event.constructor.name;
    const handlers = this.handlers.get(eventType) || [];

    console.log(`[DomainEventDispatcher] Dispatching ${eventType} to ${handlers.length} handlers`);

    const promises = handlers.map(async (handler) => {
      try {
        await handler.handle(event);
      } catch (error) {
        console.error(`[DomainEventDispatcher] Error handling ${eventType}:`, error);
        // In a real application, you might want to:
        // 1. Log to monitoring system
        // 2. Retry with exponential backoff
        // 3. Send to dead letter queue
        // 4. Alert operations team
      }
    });

    await Promise.allSettled(promises);
  }

  public clear(): void {
    this.handlers.clear();
    this.eventQueue = [];
    this.isProcessing = false;
  }

  /**
   * Get the total number of registered handlers across all event types
   */
  public getHandlerCount(): number {
    let count = 0;
    for (const handlers of this.handlers.values()) {
      count += handlers.length;
    }
    return count;
  }

  /**
   * Get the current size of the event queue
   */
  public getQueueSize(): number {
    return this.eventQueue.length;
  }

  /**
   * Get all registered event types
   */
  public getRegisteredEventTypes(): string[] {
    return Array.from(this.handlers.keys());
  }

  /**
   * Get handlers for a specific event type
   */
  public getHandlersForEventType(eventType: string): DomainEventHandler[] {
    return this.handlers.get(eventType) || [];
  }

  /**
   * Clear all handlers (useful for testing)
   */
  public clearAllHandlers(): void {
    this.handlers.clear();
  }

  /**
   * Clear the event queue (useful for testing)
   */
  public clearQueue(): void {
    this.eventQueue.length = 0;
  }
}

// Global instance for easy access
export const domainEventDispatcher = DomainEventDispatcher.getInstance();