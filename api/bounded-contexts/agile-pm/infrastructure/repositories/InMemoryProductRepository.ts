import { Product } from '../../domain/aggregates/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';

// In-memory implementation for development/testing
export class InMemoryProductRepository implements ProductRepository {
  private products: Map<string, Product> = new Map();

  async save(product: Product): Promise<void> {
    this.products.set(product.id, product);
  }

  async findById(id: string): Promise<Product | null> {
    return this.products.get(id) || null;
  }

  async findByOwnerId(ownerId: string): Promise<Product[]> {
    return Array.from(this.products.values())
      .filter(product => product.ownerId === ownerId);
  }

  async findAll(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async delete(id: string): Promise<void> {
    this.products.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.products.clear();
  }

  size(): number {
    return this.products.size;
  }
}