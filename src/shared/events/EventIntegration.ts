import { DomainEventDispatcher } from './DomainEventDispatcher';

// Import cross-context event handlers from all bounded contexts
import { CrossContextUserEventHandler } from '../../contexts/collaboration/application/handlers/UserEventHandlers';
import { AgilePMAntiCorruptionLayer } from '../../contexts/agile-pm/application/handlers/CrossContextEventHandlers';
import { 
  EmployeeEventHandler, 
  HRAntiCorruptionLayer, 
  OrganizationalChangeHandler 
} from '../../contexts/hr/application/handlers/CrossContextEventHandlers';
import { 
  SubscriptionEventHandler, 
  BillingAntiCorruptionLayer, 
  PaymentEventHandler, 
  UsageEventHandler 
} from '../../contexts/billing/application/handlers/CrossContextEventHandlers';

/**
 * Central configuration for cross-context event integration.
 * This class sets up all event handlers and manages the domain event system.
 */
export class EventIntegration {
  private static instance: EventIntegration;
  private dispatcher: DomainEventDispatcher;
  private isInitialized = false;

  private constructor() {
    this.dispatcher = DomainEventDispatcher.getInstance();
  }

  public static getInstance(): EventIntegration {
    if (!EventIntegration.instance) {
      EventIntegration.instance = new EventIntegration();
    }
    return EventIntegration.instance;
  }

  /**
   * Initialize all cross-context event handlers.
   * This should be called once during application startup.
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('[EventIntegration] Already initialized, skipping...');
      return;
    }

    console.log('[EventIntegration] Initializing cross-context event handlers...');

    try {
      // Initialize Collaboration context handlers
      await this.initializeCollaborationHandlers();

      // Initialize Agile PM context handlers
      await this.initializeAgilePMHandlers();

      // Initialize HR context handlers
      await this.initializeHRHandlers();

      // Initialize Billing context handlers
      await this.initializeBillingHandlers();

      this.isInitialized = true;
      console.log('[EventIntegration] Cross-context event integration initialized successfully');
    } catch (error) {
      console.error('[EventIntegration] Failed to initialize event integration:', error);
      throw error;
    }
  }

  /**
   * Initialize event handlers for the Collaboration bounded context
   */
  private async initializeCollaborationHandlers(): Promise<void> {
    const userEventHandler = new CrossContextUserEventHandler();

    // Subscribe to user-related events
    this.dispatcher.subscribe('UserCreatedEvent', userEventHandler);
    this.dispatcher.subscribe('UserActivatedEvent', userEventHandler);
    this.dispatcher.subscribe('UserDeactivatedEvent', userEventHandler);

    console.log('[EventIntegration] Collaboration context handlers registered');
  }

  /**
   * Initialize event handlers for the Agile PM bounded context
   */
  private async initializeAgilePMHandlers(): Promise<void> {
    const agilePMACL = new AgilePMAntiCorruptionLayer();

    // Subscribe to external events that affect Agile PM
    this.dispatcher.subscribe('UserCreatedEvent', agilePMACL);
    this.dispatcher.subscribe('EmployeeHiredEvent', agilePMACL);
    this.dispatcher.subscribe('SubscriptionCreatedEvent', agilePMACL);
    this.dispatcher.subscribe('SubscriptionUpgradedEvent', agilePMACL);

    console.log('[EventIntegration] Agile PM context handlers registered');
  }

  /**
   * Initialize event handlers for the HR bounded context
   */
  private async initializeHRHandlers(): Promise<void> {
    const employeeEventHandler = new EmployeeEventHandler();
    const hrACL = new HRAntiCorruptionLayer();
    const organizationalChangeHandler = new OrganizationalChangeHandler();

    // Subscribe to employee-related events
    this.dispatcher.subscribe('EmployeeHiredEvent', employeeEventHandler);
    this.dispatcher.subscribe('EmployeePromotedEvent', employeeEventHandler);
    this.dispatcher.subscribe('EmployeeTerminatedEvent', employeeEventHandler);
    this.dispatcher.subscribe('EmployeeTransferredEvent', employeeEventHandler);

    // Subscribe to external events that affect HR
    this.dispatcher.subscribe('UserCreatedEvent', hrACL);
    this.dispatcher.subscribe('ProductCreatedEvent', hrACL);
    this.dispatcher.subscribe('SprintStartedEvent', hrACL);
    this.dispatcher.subscribe('SubscriptionCreatedEvent', hrACL);

    // Subscribe to organizational events
    this.dispatcher.subscribe('DepartmentReorganizedEvent', organizationalChangeHandler);
    this.dispatcher.subscribe('TeamFormationEvent', organizationalChangeHandler);
    this.dispatcher.subscribe('BudgetAllocationEvent', organizationalChangeHandler);

    console.log('[EventIntegration] HR context handlers registered');
  }

  /**
   * Initialize event handlers for the Billing bounded context
   */
  private async initializeBillingHandlers(): Promise<void> {
    const subscriptionEventHandler = new SubscriptionEventHandler();
    const billingACL = new BillingAntiCorruptionLayer();
    const paymentEventHandler = new PaymentEventHandler();
    const usageEventHandler = new UsageEventHandler();

    // Subscribe to subscription-related events
    this.dispatcher.subscribe('SubscriptionCreatedEvent', subscriptionEventHandler);
    this.dispatcher.subscribe('SubscriptionUpgradedEvent', subscriptionEventHandler);
    this.dispatcher.subscribe('SubscriptionCancelledEvent', subscriptionEventHandler);
    this.dispatcher.subscribe('SubscriptionRenewedEvent', subscriptionEventHandler);

    // Subscribe to external events that affect billing
    this.dispatcher.subscribe('UserCreatedEvent', billingACL);
    this.dispatcher.subscribe('ProductCreatedEvent', billingACL);
    this.dispatcher.subscribe('EmployeeHiredEvent', billingACL);
    this.dispatcher.subscribe('SprintCompletedEvent', billingACL);

    // Subscribe to payment-related events
    this.dispatcher.subscribe('PaymentProcessedEvent', paymentEventHandler);
    this.dispatcher.subscribe('PaymentFailedEvent', paymentEventHandler);
    this.dispatcher.subscribe('RefundProcessedEvent', paymentEventHandler);
    this.dispatcher.subscribe('InvoiceGeneratedEvent', paymentEventHandler);

    // Subscribe to usage-related events
    this.dispatcher.subscribe('UsageThresholdExceededEvent', usageEventHandler);
    this.dispatcher.subscribe('QuotaLimitReachedEvent', usageEventHandler);
    this.dispatcher.subscribe('FeatureUsageTrackedEvent', usageEventHandler);

    console.log('[EventIntegration] Billing context handlers registered');
  }

  /**
   * Get the domain event dispatcher instance
   */
  public getDispatcher(): DomainEventDispatcher {
    return this.dispatcher;
  }

  /**
   * Shutdown the event integration system
   */
  public async shutdown(): Promise<void> {
    console.log('[EventIntegration] Shutting down event integration...');
    
    // In a real application, this might:
    // 1. Unsubscribe all handlers
    // 2. Process remaining events in queue
    // 3. Close event store connections
    // 4. Clean up resources
    
    this.isInitialized = false;
    console.log('[EventIntegration] Event integration shutdown complete');
  }

  /**
   * Get integration status and statistics
   */
  public getStatus(): {
    initialized: boolean;
    handlerCount: number;
    queueSize: number;
  } {
    return {
      initialized: this.isInitialized,
      handlerCount: this.dispatcher.getHandlerCount(),
      queueSize: this.dispatcher.getQueueSize()
    };
  }

  /**
   * Health check for the event integration system
   */
  public async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: string;
  }> {
    try {
      if (!this.isInitialized) {
        return {
          status: 'unhealthy',
          details: 'Event integration not initialized'
        };
      }

      const status = this.getStatus();
      
      if (status.handlerCount === 0) {
        return {
          status: 'degraded',
          details: 'No event handlers registered'
        };
      }

      if (status.queueSize > 1000) {
        return {
          status: 'degraded',
          details: `High queue size: ${status.queueSize} events pending`
        };
      }

      return {
        status: 'healthy',
        details: `${status.handlerCount} handlers registered, ${status.queueSize} events in queue`
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: `Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}

// Export singleton instance for easy access
export const eventIntegration = EventIntegration.getInstance();