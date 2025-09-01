import { DomainEvent } from '../../../shared/domain/DomainEvent';
import { AggregateRoot } from '../../../shared/domain/AggregateRoot';

export interface ProductProps {
  id: string;
  name: string;
  vision: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Product extends AggregateRoot {
  private constructor(private props: ProductProps) {
    super(props.id);
  }

  public static create(props: Omit<ProductProps, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const id = crypto.randomUUID();
    const now = new Date();
    
    const product = new Product({
      ...props,
      id,
      createdAt: now,
      updatedAt: now
    });

    // Domain event for product creation
    product.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: id,
      eventType: 'ProductCreated',
      payload: {
        productId: id,
        name: props.name,
        vision: props.vision,
        ownerId: props.ownerId
      },
      version: 1,
      occurredAt: now.toISOString()
    });

    return product;
  }

  public static fromPersistence(props: ProductProps): Product {
    return new Product(props);
  }

  // Getters
  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get vision(): string { return this.props.vision; }
  get ownerId(): string { return this.props.ownerId; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // Business methods
  public updateVision(newVision: string): void {
    if (newVision.trim().length === 0) {
      throw new Error('Product vision cannot be empty');
    }

    this.props.vision = newVision;
    this.props.updatedAt = new Date();

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType: 'ProductVisionUpdated',
      payload: {
        productId: this.id,
        newVision,
        updatedAt: this.props.updatedAt.toISOString()
      },
      version: this.version + 1,
      occurredAt: new Date().toISOString()
    });
  }

  public toJSON(): ProductProps {
    return { ...this.props };
  }
}