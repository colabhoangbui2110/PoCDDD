import { Employee, EmployeeStatus, Department } from '../../domain/aggregates/Employee';
import { EmployeeRepository } from '../../domain/repositories/EmployeeRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';
import { Money } from '../../../../shared/domain/ValueObjects';

export interface HireEmployeeCommand {
  organizationId: string;
  email: string;
  name: string;
  department: Department;
  position: string;
  salary: Money;
  managerId?: string;
}

export interface PromoteEmployeeCommand {
  employeeId: string;
  newPosition: string;
  newSalary: Money;
}

export interface TransferEmployeeCommand {
  employeeId: string;
  newDepartment: Department;
  newPosition?: string;
}

export interface TerminateEmployeeCommand {
  employeeId: string;
  reason: string;
}

export interface UpdateEmployeeProfileCommand {
  employeeId: string;
  name?: string;
  email?: string;
}

export interface UpdateSalaryCommand {
  employeeId: string;
  newSalary: Money;
}

export class EmployeeService {
  constructor(
    private employeeRepository: EmployeeRepository,
    private eventPublisher: DomainEventPublisher
  ) {}

  async hireEmployee(command: HireEmployeeCommand): Promise<Employee> {
    // Check if employee with email already exists
    const existingEmployee = await this.employeeRepository.findByEmail(command.email);
    if (existingEmployee) {
      throw new Error('Employee with this email already exists');
    }

    // Validate manager exists if provided
    if (command.managerId) {
      const manager = await this.employeeRepository.findById(command.managerId);
      if (!manager || !manager.isActive()) {
        throw new Error('Invalid or inactive manager');
      }
    }

    const employee = Employee.hire(
      command.organizationId,
      command.email,
      command.name,
      command.department,
      command.position,
      command.salary,
      command.managerId
    );

    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();

    return employee;
  }

  async promoteEmployee(command: PromoteEmployeeCommand): Promise<void> {
    const employee = await this.employeeRepository.findById(command.employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    if (!employee.isActive()) {
      throw new Error('Cannot promote inactive employee');
    }

    employee.promote(command.newPosition, command.newSalary);
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async transferEmployee(command: TransferEmployeeCommand): Promise<void> {
    const employee = await this.employeeRepository.findById(command.employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    if (!employee.isActive()) {
      throw new Error('Cannot transfer inactive employee');
    }

    employee.transfer(command.newDepartment, command.newPosition);
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async terminateEmployee(command: TerminateEmployeeCommand): Promise<void> {
    const employee = await this.employeeRepository.findById(command.employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    if (!employee.isActive()) {
      throw new Error('Employee is already terminated');
    }

    employee.terminate(command.reason);
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async updateEmployeeProfile(command: UpdateEmployeeProfileCommand): Promise<void> {
    const employee = await this.employeeRepository.findById(command.employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    employee.updateProfile(command.name, command.email);
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async updateSalary(command: UpdateSalaryCommand): Promise<void> {
    const employee = await this.employeeRepository.findById(command.employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    if (!employee.isActive()) {
      throw new Error('Cannot update salary for inactive employee');
    }

    employee.updateSalary(command.newSalary);
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async assignManager(employeeId: string, managerId: string): Promise<void> {
    const employee = await this.employeeRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    const manager = await this.employeeRepository.findById(managerId);
    if (!manager || !manager.isActive()) {
      throw new Error('Invalid or inactive manager');
    }

    employee.assignManager(managerId);
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async putEmployeeOnLeave(employeeId: string): Promise<void> {
    const employee = await this.employeeRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    employee.goOnLeave();
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async returnEmployeeFromLeave(employeeId: string): Promise<void> {
    const employee = await this.employeeRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    employee.returnFromLeave();
    await this.employeeRepository.save(employee);
    
    // Publish domain events
    employee.getUncommittedEvents().forEach(event => {
      this.eventPublisher.publish(event);
    });
    employee.markEventsAsCommitted();
  }

  async getEmployeeById(id: string): Promise<Employee | null> {
    return this.employeeRepository.findById(id);
  }

  async getEmployeesByOrganization(organizationId: string): Promise<Employee[]> {
    return this.employeeRepository.findByOrganizationId(organizationId);
  }

  async getEmployeesByDepartment(department: Department): Promise<Employee[]> {
    return this.employeeRepository.findByDepartment(department);
  }

  async getEmployeesByManager(managerId: string): Promise<Employee[]> {
    return this.employeeRepository.findByManagerId(managerId);
  }

  async getActiveEmployees(): Promise<Employee[]> {
    return this.employeeRepository.findActiveEmployees();
  }
}