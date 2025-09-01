import { Product } from '../../domain/aggregates/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { DomainEventPublisher } from '../../../shared/domain/DomainEvent';

export interface CreateProductCommand {
  name: string;
  vision: string;
  ownerId: string;
}

export interface UpdateProductVisionCommand {
  productId: string;
  vision: string;
}

export class ProductService {
  constructor(private productRepository: ProductRepository) {}

  async createProduct(command: CreateProductCommand): Promise<string> {
    const product = Product.create({
      name: command.name,
      vision: command.vision,
      ownerId: command.ownerId
    });

    await this.productRepository.save(product);
    
    // Publish domain events
    const events = product.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    product.markEventsAsCommitted();

    return product.id;
  }

  async updateProductVision(command: UpdateProductVisionCommand): Promise<void> {
    const product = await this.productRepository.findById(command.productId);
    if (!product) {
      throw new Error(`Product with id ${command.productId} not found`);
    }

    product.updateVision(command.vision);
    await this.productRepository.save(product);
    
    // Publish domain events
    const events = product.getDomainEvents();
    await DomainEventPublisher.publishMany(events);
    product.markEventsAsCommitted();
  }

  async getProduct(productId: string): Promise<Product | null> {
    return await this.productRepository.findById(productId);
  }

  async getProductsByOwner(ownerId: string): Promise<Product[]> {
    return await this.productRepository.findByOwnerId(ownerId);
  }

  async getAllProducts(): Promise<Product[]> {
    return await this.productRepository.findAll();
  }

  async deleteProduct(productId: string): Promise<void> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error(`Product with id ${productId} not found`);
    }

    await this.productRepository.delete(productId);
  }
}