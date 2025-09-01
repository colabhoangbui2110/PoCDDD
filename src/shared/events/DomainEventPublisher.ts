import { DomainEvent } from './DomainEvent';
import { DomainEventDispatcher } from './DomainEventDispatcher';

/**
 * Domain Event Publisher - Singleton responsible for publishing domain events
 * This class acts as a facade over the DomainEventDispatcher for easier usage
 */
export class DomainEventPublisher {
  private static instance: DomainEventPublisher;
  private dispatcher: DomainEventDispatcher;

  private constructor() {
    this.dispatcher = DomainEventDispatcher.getInstance();
  }

  public static getInstance(): DomainEventPublisher {
    if (!DomainEventPublisher.instance) {
      DomainEventPublisher.instance = new DomainEventPublisher();
    }
    return DomainEventPublisher.instance;
  }

  /**
   * Publish a domain event
   */
  public async publish(event: DomainEvent): Promise<void> {
    await this.dispatcher.publish(event);
  }

  /**
   * Publish multiple domain events
   */
  public async publishAll(events: DomainEvent[]): Promise<void> {
    const promises = events.map(event => this.dispatcher.publish(event));
    await Promise.all(promises);
  }

  /**
   * Get the underlying dispatcher (for advanced usage)
   */
  public getDispatcher(): DomainEventDispatcher {
    return this.dispatcher;
  }

  /**
   * Check if the publisher is ready
   */
  public isReady(): boolean {
    return this.dispatcher !== null;
  }

  /**
   * Get publisher statistics
   */
  public getStats(): {
    handlerCount: number;
    queueSize: number;
    registeredEventTypes: string[];
  } {
    return {
      handlerCount: this.dispatcher.getHandlerCount(),
      queueSize: this.dispatcher.getQueueSize(),
      registeredEventTypes: this.dispatcher.getRegisteredEventTypes()
    };
  }
}