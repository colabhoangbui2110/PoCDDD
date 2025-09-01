// Anticorruption layers for cross-context communication
// These layers translate between different bounded contexts to maintain domain integrity

import { User, UserRole } from '../../bounded-contexts/collaboration/domain/aggregates/User';
import { Employee, Department } from '../../bounded-contexts/hr/domain/aggregates/Employee';
import { Product } from '../../bounded-contexts/agile-pm/domain/aggregates/Product';
import { Subscription, SubscriptionPlan } from '../../bounded-contexts/billing/domain/aggregates/Subscription';

// Interface for cross-context data transfer
export interface CrossContextUserData {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  createdAt: Date;
}

export interface CrossContextEmployeeData {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  department: string;
  position: string;
  status: string;
  hireDate: Date;
}

export interface CrossContextProductData {
  id: string;
  name: string;
  vision: string;
  ownerId: string;
  createdAt: Date;
}

export interface CrossContextSubscriptionData {
  id: string;
  organizationId: string;
  plan: string;
  status: string;
  startDate: Date;
  endDate: Date;
}

// Collaboration to HR Anticorruption Layer
export class CollaborationToHRLayer {
  public static translateUserToEmployeeData(user: User): Partial<CrossContextEmployeeData> {
    return {
      email: user.email,
      name: user.name,
      department: this.mapUserRoleToDepartment(user.role),
      position: this.mapUserRoleToPosition(user.role),
      status: user.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'
    };
  }

  private static mapUserRoleToDepartment(role: UserRole): string {
    switch (role) {
      case UserRole.PRODUCT_OWNER:
      case UserRole.PRODUCT_MANAGER:
        return 'PRODUCT';
      case UserRole.DEVELOPER:
      case UserRole.TECH_LEAD:
        return 'ENGINEERING';
      case UserRole.DESIGNER:
        return 'DESIGN';
      case UserRole.ADMIN:
        return 'OPERATIONS';
      default:
        return 'OPERATIONS';
    }
  }

  private static mapUserRoleToPosition(role: UserRole): string {
    switch (role) {
      case UserRole.PRODUCT_OWNER:
        return 'Product Owner';
      case UserRole.PRODUCT_MANAGER:
        return 'Product Manager';
      case UserRole.DEVELOPER:
        return 'Software Developer';
      case UserRole.TECH_LEAD:
        return 'Technical Lead';
      case UserRole.DESIGNER:
        return 'UX/UI Designer';
      case UserRole.ADMIN:
        return 'System Administrator';
      default:
        return 'Team Member';
    }
  }
}

// HR to Collaboration Anticorruption Layer
export class HRToCollaborationLayer {
  public static translateEmployeeToUserData(employee: Employee): Partial<CrossContextUserData> {
    return {
      email: employee.email,
      name: employee.name,
      role: this.mapDepartmentToUserRole(employee.department, employee.position),
      status: employee.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'
    };
  }

  private static mapDepartmentToUserRole(department: Department, position: string): string {
    // Simple mapping based on department and position
    if (department === Department.PRODUCT) {
      return position.toLowerCase().includes('owner') ? 'PRODUCT_OWNER' : 'PRODUCT_MANAGER';
    }
    if (department === Department.ENGINEERING) {
      return position.toLowerCase().includes('lead') ? 'TECH_LEAD' : 'DEVELOPER';
    }
    if (department === Department.DESIGN) {
      return 'DESIGNER';
    }
    return 'TEAM_MEMBER';
  }
}

// Agile PM to Collaboration Anticorruption Layer
export class AgilePMToCollaborationLayer {
  public static translateProductToDiscussionContext(product: Product): CrossContextProductData {
    return {
      id: product.id,
      name: product.name,
      vision: product.vision,
      ownerId: product.ownerId,
      createdAt: product.createdAt
    };
  }

  public static createDiscussionTitle(productName: string, context: string): string {
    return `${productName} - ${context}`;
  }
}

// Billing to All Contexts Anticorruption Layer
export class BillingToAllContextsLayer {
  public static translateSubscriptionData(subscription: Subscription): CrossContextSubscriptionData {
    return {
      id: subscription.id,
      organizationId: subscription.organizationId,
      plan: subscription.plan,
      status: subscription.status,
      startDate: subscription.startDate,
      endDate: subscription.endDate
    };
  }

  public static getFeatureAccessLevel(plan: SubscriptionPlan): {
    maxUsers: number;
    maxProjects: number;
    advancedFeatures: boolean;
    prioritySupport: boolean;
  } {
    switch (plan) {
      case SubscriptionPlan.FREE:
        return {
          maxUsers: 5,
          maxProjects: 1,
          advancedFeatures: false,
          prioritySupport: false
        };
      case SubscriptionPlan.BASIC:
        return {
          maxUsers: 25,
          maxProjects: 5,
          advancedFeatures: false,
          prioritySupport: false
        };
      case SubscriptionPlan.PREMIUM:
        return {
          maxUsers: 100,
          maxProjects: 25,
          advancedFeatures: true,
          prioritySupport: true
        };
      case SubscriptionPlan.ENTERPRISE:
        return {
          maxUsers: -1, // unlimited
          maxProjects: -1, // unlimited
          advancedFeatures: true,
          prioritySupport: true
        };
      default:
        return {
          maxUsers: 5,
          maxProjects: 1,
          advancedFeatures: false,
          prioritySupport: false
        };
    }
  }
}

// Generic translation utilities
export class TranslationUtils {
  public static sanitizeForCrossContext(data: any): any {
    // Remove internal domain-specific fields that shouldn't cross context boundaries
    const sanitized = { ...data };
    delete sanitized.domainEvents;
    delete sanitized.version;
    return sanitized;
  }

  public static validateCrossContextData(data: any, requiredFields: string[]): boolean {
    return requiredFields.every(field => data.hasOwnProperty(field) && data[field] !== undefined);
  }

  public static mapStatus(sourceStatus: string, statusMapping: Record<string, string>): string {
    return statusMapping[sourceStatus] || sourceStatus;
  }
}