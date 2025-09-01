import { Employee, EmployeeStatus, Department } from '../../domain/aggregates/Employee';
import { EmployeeRepository } from '../../domain/repositories/EmployeeRepository';

export class InMemoryEmployeeRepository implements EmployeeRepository {
  private employees: Map<string, Employee> = new Map();

  async save(employee: Employee): Promise<void> {
    this.employees.set(employee.id, employee);
  }

  async findById(id: string): Promise<Employee | null> {
    return this.employees.get(id) || null;
  }

  async findByOrganizationId(organizationId: string): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.organizationId === organizationId);
  }

  async findByEmail(email: string): Promise<Employee | null> {
    return Array.from(this.employees.values())
      .find(employee => employee.email === email) || null;
  }

  async findByDepartment(department: Department): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.department === department);
  }

  async findByStatus(status: EmployeeStatus): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.status === status);
  }

  async findByManagerId(managerId: string): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.managerId === managerId);
  }

  async findActiveEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.isActive());
  }

  async findByPosition(position: string): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.position.toLowerCase().includes(position.toLowerCase()));
  }

  async findAll(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async delete(id: string): Promise<void> {
    this.employees.delete(id);
  }

  // Additional helper methods for testing
  clear(): void {
    this.employees.clear();
  }

  size(): number {
    return this.employees.size;
  }

  // Helper method to find employees by name pattern
  async findByNamePattern(pattern: string): Promise<Employee[]> {
    const regex = new RegExp(pattern, 'i');
    return Array.from(this.employees.values())
      .filter(employee => regex.test(employee.name));
  }

  // Helper method to find employees hired in a date range
  async findByHireDateRange(startDate: Date, endDate: Date): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => 
        employee.hireDate >= startDate && employee.hireDate <= endDate
      );
  }

  // Helper method to find employees on leave
  async findEmployeesOnLeave(): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(employee => employee.status === EmployeeStatus.ON_LEAVE);
  }

  // Helper method to find senior employees (by hire date)
  async findSeniorEmployees(yearsOfService: number = 5): Promise<Employee[]> {
    const cutoffDate = new Date();
    cutoffDate.setFullYear(cutoffDate.getFullYear() - yearsOfService);
    
    return Array.from(this.employees.values())
      .filter(employee => employee.hireDate <= cutoffDate && employee.isActive());
  }
}