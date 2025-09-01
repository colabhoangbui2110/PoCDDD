import { Request, Response } from 'express';
import { EmployeeService } from '../services/EmployeeService';
import { InMemoryEmployeeRepository } from '../../infrastructure/repositories/InMemoryEmployeeRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class EmployeeController {
  private employeeService: EmployeeService;

  constructor() {
    const employeeRepository = new InMemoryEmployeeRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.employeeService = new EmployeeService(employeeRepository, eventPublisher);
  }

  async hireEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { 
        firstName, 
        lastName, 
        email, 
        organizationId, 
        department, 
        position, 
        salary, 
        managerId, 
        startDate 
      } = req.body;

      if (!firstName || !lastName || !email || !organizationId || !department || !position || !salary) {
        res.status(400).json({ 
          error: 'Missing required fields: firstName, lastName, email, organizationId, department, position, salary' 
        });
        return;
      }

      const command = {
        firstName,
        lastName,
        email,
        organizationId,
        department,
        position,
        salary,
        managerId: managerId || null,
        startDate: startDate ? new Date(startDate) : new Date()
      };

      const employee = await this.employeeService.hireEmployee(command);
      res.status(201).json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error hiring employee:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const employee = await this.employeeService.getEmployeeById(id);

      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting employee:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getEmployeesByOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const employees = await this.employeeService.getEmployeesByOrganization(organizationId);

      const employeeList = employees.map(employee => ({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      }));

      res.json(employeeList);
    } catch (error) {
      console.error('Error getting employees by organization:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getEmployeesByDepartment(req: Request, res: Response): Promise<void> {
    try {
      const { department } = req.params;
      const { organizationId } = req.query;
      
      let employees = await this.employeeService.getEmployeesByDepartment(department);
      
      // Filter by organization if provided
      if (organizationId) {
        employees = employees.filter(e => e.getOrganizationId() === organizationId);
      }

      const employeeList = employees.map(employee => ({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      }));

      res.json(employeeList);
    } catch (error) {
      console.error('Error getting employees by department:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getActiveEmployees(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, department } = req.query;
      let employees = await this.employeeService.getActiveEmployees();
      
      // Apply filters if provided
      if (organizationId) {
        employees = employees.filter(e => e.getOrganizationId() === organizationId);
      }
      if (department) {
        employees = employees.filter(e => e.getDepartment() === department);
      }

      const employeeList = employees.map(employee => ({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      }));

      res.json(employeeList);
    } catch (error) {
      console.error('Error getting active employees:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async promoteEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newPosition, newSalary, effectiveDate } = req.body;

      if (!newPosition || !newSalary) {
        res.status(400).json({ error: 'Missing required fields: newPosition, newSalary' });
        return;
      }

      const command = {
        employeeId: id,
        newPosition,
        newSalary,
        effectiveDate: effectiveDate ? new Date(effectiveDate) : new Date()
      };

      const employee = await this.employeeService.promoteEmployee(command);
      
      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error promoting employee:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async transferEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newDepartment, newPosition, newManagerId, effectiveDate } = req.body;

      if (!newDepartment) {
        res.status(400).json({ error: 'Missing required field: newDepartment' });
        return;
      }

      const command = {
        employeeId: id,
        newDepartment,
        newPosition,
        newManagerId,
        effectiveDate: effectiveDate ? new Date(effectiveDate) : new Date()
      };

      const employee = await this.employeeService.transferEmployee(command);
      
      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error transferring employee:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async terminateEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason, terminationDate, lastWorkingDay } = req.body;

      if (!reason) {
        res.status(400).json({ error: 'Missing required field: reason' });
        return;
      }

      const command = {
        employeeId: id,
        reason,
        terminationDate: terminationDate ? new Date(terminationDate) : new Date(),
        lastWorkingDay: lastWorkingDay ? new Date(lastWorkingDay) : new Date()
      };

      const employee = await this.employeeService.terminateEmployee(command);

      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error terminating employee:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateEmployeeProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { firstName, lastName, email } = req.body;

      const command = {
        employeeId: id,
        firstName,
        lastName,
        email
      };

      const employee = await this.employeeService.updateEmployeeProfile(command);
      
      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating employee profile:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateSalary(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newSalary, effectiveDate, reason } = req.body;

      if (!newSalary) {
        res.status(400).json({ error: 'Missing required field: newSalary' });
        return;
      }

      const command = {
        employeeId: id,
        newSalary,
        effectiveDate: effectiveDate ? new Date(effectiveDate) : new Date(),
        reason: reason || 'Salary adjustment'
      };

      const employee = await this.employeeService.updateSalary(command);
      
      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating salary:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async assignManager(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { managerId } = req.body;

      if (!managerId) {
        res.status(400).json({ error: 'Missing required field: managerId' });
        return;
      }

      const employee = await this.employeeService.assignManager(id, managerId);
      
      if (!employee) {
        res.status(404).json({ error: 'Employee not found' });
        return;
      }

      res.json({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error assigning manager:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.employeeService.deleteEmployee(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting employee:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllEmployees(req: Request, res: Response): Promise<void> {
    try {
      const employees = await this.employeeService.getAllEmployees();

      const employeeList = employees.map(employee => ({
        id: employee.getId(),
        firstName: employee.getFirstName(),
        lastName: employee.getLastName(),
        email: employee.getEmail(),
        organizationId: employee.getOrganizationId(),
        department: employee.getDepartment(),
        position: employee.getPosition(),
        status: employee.getStatus(),
        salary: employee.getSalary(),
        managerId: employee.getManagerId(),
        hireDate: employee.getHireDate(),
        terminationDate: employee.getTerminationDate(),
        lastWorkingDay: employee.getLastWorkingDay(),
        createdAt: employee.getCreatedAt(),
        updatedAt: employee.getUpdatedAt()
      }));

      res.json(employeeList);
    } catch (error) {
      console.error('Error getting all employees:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}