import { Request, Response } from 'express';
import { ProductService } from '../services/ProductService';
import { InMemoryProductRepository } from '../../infrastructure/repositories/InMemoryProductRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class ProductController {
  private productService: ProductService;

  constructor() {
    const productRepository = new InMemoryProductRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.productService = new ProductService(productRepository, eventPublisher);
  }

  async createProduct(req: Request, res: Response): Promise<void> {
    try {
      const { name, description, ownerId, organizationId } = req.body;

      if (!name || !ownerId || !organizationId) {
        res.status(400).json({ 
          error: 'Missing required fields: name, ownerId, organizationId' 
        });
        return;
      }

      const command = {
        name,
        description: description || '',
        ownerId,
        organizationId
      };

      const product = await this.productService.createProduct(command);
      res.status(201).json({
        id: product.getId(),
        name: product.getName(),
        description: product.getDescription(),
        ownerId: product.getOwnerId(),
        organizationId: product.getOrganizationId(),
        status: product.getStatus(),
        createdAt: product.getCreatedAt(),
        updatedAt: product.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error creating product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getProduct(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const product = await this.productService.getProductById(id);

      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      res.json({
        id: product.getId(),
        name: product.getName(),
        description: product.getDescription(),
        ownerId: product.getOwnerId(),
        organizationId: product.getOrganizationId(),
        status: product.getStatus(),
        createdAt: product.getCreatedAt(),
        updatedAt: product.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getProductsByOwner(req: Request, res: Response): Promise<void> {
    try {
      const { ownerId } = req.params;
      const products = await this.productService.getProductsByOwner(ownerId);

      const productList = products.map(product => ({
        id: product.getId(),
        name: product.getName(),
        description: product.getDescription(),
        ownerId: product.getOwnerId(),
        organizationId: product.getOrganizationId(),
        status: product.getStatus(),
        createdAt: product.getCreatedAt(),
        updatedAt: product.getUpdatedAt()
      }));

      res.json(productList);
    } catch (error) {
      console.error('Error getting products by owner:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateProduct(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      const command = {
        productId: id,
        name,
        description
      };

      const product = await this.productService.updateProduct(command);
      
      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      res.json({
        id: product.getId(),
        name: product.getName(),
        description: product.getDescription(),
        ownerId: product.getOwnerId(),
        organizationId: product.getOrganizationId(),
        status: product.getStatus(),
        createdAt: product.getCreatedAt(),
        updatedAt: product.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async archiveProduct(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const product = await this.productService.archiveProduct(id);

      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      res.json({
        id: product.getId(),
        name: product.getName(),
        description: product.getDescription(),
        ownerId: product.getOwnerId(),
        organizationId: product.getOrganizationId(),
        status: product.getStatus(),
        createdAt: product.getCreatedAt(),
        updatedAt: product.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error archiving product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteProduct(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.productService.deleteProduct(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllProducts(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.query;
      let products;

      if (organizationId) {
        // Filter by organization if provided
        const allProducts = await this.productService.getAllProducts();
        products = allProducts.filter(p => p.getOrganizationId() === organizationId);
      } else {
        products = await this.productService.getAllProducts();
      }

      const productList = products.map(product => ({
        id: product.getId(),
        name: product.getName(),
        description: product.getDescription(),
        ownerId: product.getOwnerId(),
        organizationId: product.getOrganizationId(),
        status: product.getStatus(),
        createdAt: product.getCreatedAt(),
        updatedAt: product.getUpdatedAt()
      }));

      res.json(productList);
    } catch (error) {
      console.error('Error getting all products:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}