import { AggregateRoot } from '../../../shared/domain/AggregateRoot';
import { DomainEvent } from '../../../shared/domain/DomainEvent';

export enum EmployeeStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  TERMINATED = 'TERMINATED',
  ON_LEAVE = 'ON_LEAVE'
}

export enum Department {
  ENGINEERING = 'ENGINEERING',
  PRODUCT = 'PRODUCT',
  DESIGN = 'DESIGN',
  MARKETING = 'MARKETING',
  SALES = 'SALES',
  HR = 'HR',
  FINANCE = 'FINANCE',
  OPERATIONS = 'OPERATIONS'
}

export interface EmployeeHiredEvent extends DomainEvent {
  type: 'EmployeeHired';
  data: {
    employeeId: string;
    organizationId: string;
    email: string;
    name: string;
    department: Department;
    position: string;
    hireDate: Date;
  };
}

export interface EmployeePromotedEvent extends DomainEvent {
  type: 'EmployeePromoted';
  data: {
    employeeId: string;
    oldPosition: string;
    newPosition: string;
    promotionDate: Date;
  };
}

export interface EmployeeTransferredEvent extends DomainEvent {
  type: 'EmployeeTransferred';
  data: {
    employeeId: string;
    oldDepartment: Department;
    newDepartment: Department;
    transferDate: Date;
  };
}

export interface EmployeeTerminatedEvent extends DomainEvent {
  type: 'EmployeeTerminated';
  data: {
    employeeId: string;
    organizationId: string;
    terminationDate: Date;
    reason?: string;
  };
}

export class Employee extends AggregateRoot {
  public readonly id: string;
  public readonly organizationId: string;
  public readonly email: string;
  public name: string;
  public department: Department;
  public position: string;
  public status: EmployeeStatus;
  public salary?: number;
  public managerId?: string;
  public hireDate: Date;
  public terminationDate?: Date;
  public terminationReason?: string;
  public readonly createdAt: Date;
  public updatedAt: Date;

  private constructor(
    id: string,
    organizationId: string,
    email: string,
    name: string,
    department: Department,
    position: string,
    status: EmployeeStatus,
    hireDate: Date,
    salary?: number,
    managerId?: string,
    terminationDate?: Date,
    terminationReason?: string,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super();
    this.id = id;
    this.organizationId = organizationId;
    this.email = email;
    this.name = name;
    this.department = department;
    this.position = position;
    this.status = status;
    this.salary = salary;
    this.managerId = managerId;
    this.hireDate = hireDate;
    this.terminationDate = terminationDate;
    this.terminationReason = terminationReason;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  public static create(data: {
    organizationId: string;
    email: string;
    name: string;
    department: Department;
    position: string;
    hireDate: Date;
    salary?: number;
    managerId?: string;
  }): Employee {
    const id = crypto.randomUUID();
    const employee = new Employee(
      id,
      data.organizationId,
      data.email,
      data.name,
      data.department,
      data.position,
      EmployeeStatus.ACTIVE,
      data.hireDate,
      data.salary,
      data.managerId
    );

    employee.addDomainEvent({
      type: 'EmployeeHired',
      aggregateId: id,
      occurredOn: new Date(),
      data: {
        employeeId: id,
        organizationId: data.organizationId,
        email: data.email,
        name: data.name,
        department: data.department,
        position: data.position,
        hireDate: data.hireDate
      }
    } as EmployeeHiredEvent);

    return employee;
  }

  public static fromPersistence(data: {
    id: string;
    organizationId: string;
    email: string;
    name: string;
    department: Department;
    position: string;
    status: EmployeeStatus;
    salary?: number;
    managerId?: string;
    hireDate: Date;
    terminationDate?: Date;
    terminationReason?: string;
    createdAt: Date;
    updatedAt: Date;
  }): Employee {
    return new Employee(
      data.id,
      data.organizationId,
      data.email,
      data.name,
      data.department,
      data.position,
      data.status,
      data.hireDate,
      data.salary,
      data.managerId,
      data.terminationDate,
      data.terminationReason,
      data.createdAt,
      data.updatedAt
    );
  }

  public promote(newPosition: string, newSalary?: number): void {
    if (this.status !== EmployeeStatus.ACTIVE) {
      throw new Error('Cannot promote a non-active employee');
    }

    const oldPosition = this.position;
    this.position = newPosition;
    if (newSalary !== undefined) {
      this.salary = newSalary;
    }
    this.updatedAt = new Date();

    this.addDomainEvent({
      type: 'EmployeePromoted',
      aggregateId: this.id,
      occurredOn: new Date(),
      data: {
        employeeId: this.id,
        oldPosition,
        newPosition,
        promotionDate: new Date()
      }
    } as EmployeePromotedEvent);
  }

  public transfer(newDepartment: Department, newPosition?: string): void {
    if (this.status !== EmployeeStatus.ACTIVE) {
      throw new Error('Cannot transfer a non-active employee');
    }

    const oldDepartment = this.department;
    this.department = newDepartment;
    if (newPosition) {
      this.position = newPosition;
    }
    this.updatedAt = new Date();

    this.addDomainEvent({
      type: 'EmployeeTransferred',
      aggregateId: this.id,
      occurredOn: new Date(),
      data: {
        employeeId: this.id,
        oldDepartment,
        newDepartment,
        transferDate: new Date()
      }
    } as EmployeeTransferredEvent);
  }

  public terminate(reason?: string): void {
    if (this.status === EmployeeStatus.TERMINATED) {
      throw new Error('Employee is already terminated');
    }

    this.status = EmployeeStatus.TERMINATED;
    this.terminationDate = new Date();
    this.terminationReason = reason;
    this.updatedAt = new Date();

    this.addDomainEvent({
      type: 'EmployeeTerminated',
      aggregateId: this.id,
      occurredOn: new Date(),
      data: {
        employeeId: this.id,
        organizationId: this.organizationId,
        terminationDate: this.terminationDate,
        reason
      }
    } as EmployeeTerminatedEvent);
  }

  public updateProfile(name: string): void {
    this.name = name;
    this.updatedAt = new Date();
  }

  public updateSalary(newSalary: number): void {
    if (this.status !== EmployeeStatus.ACTIVE) {
      throw new Error('Cannot update salary for a non-active employee');
    }

    this.salary = newSalary;
    this.updatedAt = new Date();
  }

  public assignManager(managerId: string): void {
    this.managerId = managerId;
    this.updatedAt = new Date();
  }

  public goOnLeave(): void {
    if (this.status !== EmployeeStatus.ACTIVE) {
      throw new Error('Only active employees can go on leave');
    }

    this.status = EmployeeStatus.ON_LEAVE;
    this.updatedAt = new Date();
  }

  public returnFromLeave(): void {
    if (this.status !== EmployeeStatus.ON_LEAVE) {
      throw new Error('Employee is not on leave');
    }

    this.status = EmployeeStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  public isActive(): boolean {
    return this.status === EmployeeStatus.ACTIVE;
  }
}