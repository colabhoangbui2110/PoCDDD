import { Employee, EmployeeStatus, Department } from '../aggregates/Employee';

export interface EmployeeRepository {
  save(employee: Employee): Promise<void>;
  findById(id: string): Promise<Employee | null>;
  findByOrganizationId(organizationId: string): Promise<Employee[]>;
  findByEmail(email: string): Promise<Employee | null>;
  findByDepartment(department: Department): Promise<Employee[]>;
  findByStatus(status: EmployeeStatus): Promise<Employee[]>;
  findByManagerId(managerId: string): Promise<Employee[]>;
  findActiveEmployees(): Promise<Employee[]>;
  findByPosition(position: string): Promise<Employee[]>;
  findAll(): Promise<Employee[]>;
  delete(id: string): Promise<void>;
}