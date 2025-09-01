import { Router } from 'express';
import { EmployeeController } from './controllers/EmployeeController';

const router = Router();

// Initialize controllers
const employeeController = new EmployeeController();

// Employee routes
router.post('/employees', (req, res) => employeeController.hireEmployee(req, res));
router.get('/employees/:id', (req, res) => employeeController.getEmployee(req, res));
router.get('/employees/organization/:organizationId', (req, res) => employeeController.getEmployeesByOrganization(req, res));
router.get('/employees/department/:department', (req, res) => employeeController.getEmployeesByDepartment(req, res));
router.get('/employees/active', (req, res) => employeeController.getActiveEmployees(req, res));
router.put('/employees/:id/promote', (req, res) => employeeController.promoteEmployee(req, res));
router.put('/employees/:id/transfer', (req, res) => employeeController.transferEmployee(req, res));
router.put('/employees/:id/terminate', (req, res) => employeeController.terminateEmployee(req, res));
router.put('/employees/:id/profile', (req, res) => employeeController.updateEmployeeProfile(req, res));
router.put('/employees/:id/salary', (req, res) => employeeController.updateSalary(req, res));
router.put('/employees/:id/manager', (req, res) => employeeController.assignManager(req, res));
router.delete('/employees/:id', (req, res) => employeeController.deleteEmployee(req, res));
router.get('/employees', (req, res) => employeeController.getAllEmployees(req, res));

export default router;