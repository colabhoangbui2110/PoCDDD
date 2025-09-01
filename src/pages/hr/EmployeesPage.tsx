import React, { useState, useEffect } from 'react';
import { Plus, Search, User, Calendar, DollarSign, Building, Phone, Mail, MapPin } from 'lucide-react';

interface Employee {
  id: string;
  organizationId: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    dateOfBirth: string;
  };
  employmentInfo: {
    employeeId: string;
    position: string;
    department: string;
    hireDate: string;
    employmentType: 'full_time' | 'part_time' | 'contract' | 'intern';
    status: 'active' | 'terminated' | 'on_leave';
  };
  compensation: {
    salary: number;
    currency: string;
    payFrequency: 'monthly' | 'bi_weekly' | 'weekly';
  };
  managerId?: string;
  createdAt: string;
  updatedAt: string;
}

export const EmployeesPage: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterEmploymentType, setFilterEmploymentType] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    organizationId: '',
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      dateOfBirth: ''
    },
    employmentInfo: {
      employeeId: '',
      position: '',
      department: '',
      employmentType: 'full_time' as const
    },
    compensation: {
      salary: 0,
      currency: 'USD',
      payFrequency: 'monthly' as const
    },
    managerId: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/hr/employees');
      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const employeeData = {
        ...newEmployee,
        managerId: newEmployee.managerId || undefined
      };
      
      const response = await fetch('/api/hr/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employeeData),
      });
      
      if (response.ok) {
        setShowCreateModal(false);
        setNewEmployee({
          organizationId: '',
          personalInfo: {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            address: '',
            dateOfBirth: ''
          },
          employmentInfo: {
            employeeId: '',
            position: '',
            department: '',
            employmentType: 'full_time'
          },
          compensation: {
            salary: 0,
            currency: 'USD',
            payFrequency: 'monthly'
          },
          managerId: ''
        });
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error creating employee:', error);
    }
  };

  const handlePromoteEmployee = async (employeeId: string, newPosition: string) => {
    try {
      const response = await fetch(`/api/hr/employees/${employeeId}/promote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newPosition }),
      });
      
      if (response.ok) {
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error promoting employee:', error);
    }
  };

  const handleTransferEmployee = async (employeeId: string, newDepartment: string) => {
    try {
      const response = await fetch(`/api/hr/employees/${employeeId}/transfer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newDepartment }),
      });
      
      if (response.ok) {
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error transferring employee:', error);
    }
  };

  const handleTerminateEmployee = async (employeeId: string) => {
    if (!confirm('Are you sure you want to terminate this employee?')) return;
    
    try {
      const response = await fetch(`/api/hr/employees/${employeeId}/terminate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ terminationDate: new Date().toISOString(), reason: 'Administrative' }),
      });
      
      if (response.ok) {
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error terminating employee:', error);
    }
  };

  const handleUpdateSalary = async (employeeId: string, newSalary: number) => {
    try {
      const response = await fetch(`/api/hr/employees/${employeeId}/salary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newSalary, effectiveDate: new Date().toISOString() }),
      });
      
      if (response.ok) {
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error updating salary:', error);
    }
  };

  const getEmploymentTypeColor = (type: string) => {
    switch (type) {
      case 'full_time': return 'bg-green-100 text-green-800';
      case 'part_time': return 'bg-blue-100 text-blue-800';
      case 'contract': return 'bg-yellow-100 text-yellow-800';
      case 'intern': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'terminated': return 'bg-red-100 text-red-800';
      case 'on_leave': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatEmploymentType = (type: string) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getUniqueDepartments = () => {
    const departments = employees.map(emp => emp.employmentInfo.department);
    return [...new Set(departments)].filter(Boolean);
  };

  const filteredEmployees = employees.filter(employee => {
    const fullName = `${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
                         employee.personalInfo.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.employmentInfo.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.employmentInfo.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || employee.employmentInfo.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || employee.employmentInfo.status === filterStatus;
    const matchesEmploymentType = filterEmploymentType === 'all' || employee.employmentInfo.employmentType === filterEmploymentType;
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesEmploymentType;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage employee information and HR operations
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="-ml-1 mr-2 h-4 w-4" />
          Hire Employee
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Departments</option>
            {getUniqueDepartments().map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="terminated">Terminated</option>
            <option value="on_leave">On Leave</option>
          </select>
          <select
            value={filterEmploymentType}
            onChange={(e) => setFilterEmploymentType(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Types</option>
            <option value="full_time">Full Time</option>
            <option value="part_time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="intern">Intern</option>
          </select>
        </div>
      </div>

      {/* Employees Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEmployees.map((employee) => (
          <div key={employee.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="h-6 w-6 text-gray-600" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {employee.personalInfo.firstName} {employee.personalInfo.lastName}
                  </h3>
                  <p className="text-sm text-gray-500">{employee.employmentInfo.position}</p>
                </div>
              </div>
              <div className="flex flex-col space-y-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEmploymentTypeColor(employee.employmentInfo.employmentType)}`}>
                  {formatEmploymentType(employee.employmentInfo.employmentType)}
                </span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.employmentInfo.status)}`}>
                  {formatStatus(employee.employmentInfo.status)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Mail className="h-4 w-4" />
                <span>{employee.personalInfo.email}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="h-4 w-4" />
                <span>{employee.personalInfo.phone}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Building className="h-4 w-4" />
                <span>{employee.employmentInfo.department}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <DollarSign className="h-4 w-4" />
                <span>{formatCurrency(employee.compensation.salary, employee.compensation.currency)} / {employee.compensation.payFrequency}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>Hired: {new Date(employee.employmentInfo.hireDate).toLocaleDateString()}</span>
              </div>
              
              <div className="text-sm text-gray-600">
                <span className="font-medium">Employee ID:</span> {employee.employmentInfo.employeeId}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setSelectedEmployee(employee);
                  setShowDetailModal(true);
                }}
                className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-blue-300 text-xs font-medium rounded text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                View Details
              </button>
              
              {employee.employmentInfo.status === 'active' && (
                <>
                  <button
                    onClick={() => {
                      const newPosition = prompt('Enter new position:', employee.employmentInfo.position);
                      if (newPosition && newPosition !== employee.employmentInfo.position) {
                        handlePromoteEmployee(employee.id, newPosition);
                      }
                    }}
                    className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-green-300 text-xs font-medium rounded text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Promote
                  </button>
                  
                  <button
                    onClick={() => {
                      const newSalary = prompt('Enter new salary:', employee.compensation.salary.toString());
                      if (newSalary && !isNaN(Number(newSalary)) && Number(newSalary) !== employee.compensation.salary) {
                        handleUpdateSalary(employee.id, Number(newSalary));
                      }
                    }}
                    className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-yellow-300 text-xs font-medium rounded text-yellow-700 bg-yellow-50 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                  >
                    Update Salary
                  </button>
                  
                  <button
                    onClick={() => handleTerminateEmployee(employee.id)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-1 border border-red-300 text-xs font-medium rounded text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Terminate
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredEmployees.length === 0 && (
        <div className="text-center py-12">
          <User className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            {searchTerm || filterDepartment !== 'all' || filterStatus !== 'all' || filterEmploymentType !== 'all'
              ? 'No employees found'
              : 'No employees yet'
            }
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || filterDepartment !== 'all' || filterStatus !== 'all' || filterEmploymentType !== 'all'
              ? 'Try adjusting your filters'
              : 'Get started by hiring your first employee'
            }
          </p>
          {!searchTerm && filterDepartment === 'all' && filterStatus === 'all' && filterEmploymentType === 'all' && (
            <div className="mt-6">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="-ml-1 mr-2 h-4 w-4" />
                Hire Employee
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Employee Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowCreateModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleCreateEmployee}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Hire New Employee
                      </h3>
                      <div className="mt-4 space-y-6">
                        {/* Personal Information */}
                        <div>
                          <h4 className="text-md font-medium text-gray-900 mb-3">Personal Information</h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">First Name</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.personalInfo.firstName}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  personalInfo: { ...newEmployee.personalInfo, firstName: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Last Name</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.personalInfo.lastName}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  personalInfo: { ...newEmployee.personalInfo, lastName: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Email</label>
                              <input
                                type="email"
                                required
                                value={newEmployee.personalInfo.email}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  personalInfo: { ...newEmployee.personalInfo, email: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Phone</label>
                              <input
                                type="tel"
                                required
                                value={newEmployee.personalInfo.phone}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  personalInfo: { ...newEmployee.personalInfo, phone: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div className="col-span-2">
                              <label className="block text-sm font-medium text-gray-700">Address</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.personalInfo.address}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  personalInfo: { ...newEmployee.personalInfo, address: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                              <input
                                type="date"
                                required
                                value={newEmployee.personalInfo.dateOfBirth}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  personalInfo: { ...newEmployee.personalInfo, dateOfBirth: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Employment Information */}
                        <div>
                          <h4 className="text-md font-medium text-gray-900 mb-3">Employment Information</h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Organization ID</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.organizationId}
                                onChange={(e) => setNewEmployee({ ...newEmployee, organizationId: e.target.value })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.employmentInfo.employeeId}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  employmentInfo: { ...newEmployee.employmentInfo, employeeId: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Position</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.employmentInfo.position}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  employmentInfo: { ...newEmployee.employmentInfo, position: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Department</label>
                              <input
                                type="text"
                                required
                                value={newEmployee.employmentInfo.department}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  employmentInfo: { ...newEmployee.employmentInfo, department: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Employment Type</label>
                              <select
                                value={newEmployee.employmentInfo.employmentType}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  employmentInfo: { ...newEmployee.employmentInfo, employmentType: e.target.value as any }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="full_time">Full Time</option>
                                <option value="part_time">Part Time</option>
                                <option value="contract">Contract</option>
                                <option value="intern">Intern</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Manager ID (Optional)</label>
                              <input
                                type="text"
                                value={newEmployee.managerId}
                                onChange={(e) => setNewEmployee({ ...newEmployee, managerId: e.target.value })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Manager's employee ID"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Compensation */}
                        <div>
                          <h4 className="text-md font-medium text-gray-900 mb-3">Compensation</h4>
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Salary</label>
                              <input
                                type="number"
                                min="0"
                                required
                                value={newEmployee.compensation.salary}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  compensation: { ...newEmployee.compensation, salary: Number(e.target.value) }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Currency</label>
                              <select
                                value={newEmployee.compensation.currency}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  compensation: { ...newEmployee.compensation, currency: e.target.value }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                                <option value="GBP">GBP</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Pay Frequency</label>
                              <select
                                value={newEmployee.compensation.payFrequency}
                                onChange={(e) => setNewEmployee({
                                  ...newEmployee,
                                  compensation: { ...newEmployee.compensation, payFrequency: e.target.value as any }
                                })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="weekly">Weekly</option>
                                <option value="bi_weekly">Bi-weekly</option>
                                <option value="monthly">Monthly</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Hire Employee
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Employee Detail Modal */}
      {showDetailModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowDetailModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Employee Details
                    </h3>
                    <div className="mt-4 space-y-6">
                      {/* Personal Information */}
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">Personal Information</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">Name:</span>
                            <p>{selectedEmployee.personalInfo.firstName} {selectedEmployee.personalInfo.lastName}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Email:</span>
                            <p>{selectedEmployee.personalInfo.email}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Phone:</span>
                            <p>{selectedEmployee.personalInfo.phone}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Date of Birth:</span>
                            <p>{new Date(selectedEmployee.personalInfo.dateOfBirth).toLocaleDateString()}</p>
                          </div>
                          <div className="col-span-2">
                            <span className="font-medium text-gray-700">Address:</span>
                            <p>{selectedEmployee.personalInfo.address}</p>
                          </div>
                        </div>
                      </div>

                      {/* Employment Information */}
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">Employment Information</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">Employee ID:</span>
                            <p>{selectedEmployee.employmentInfo.employeeId}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Position:</span>
                            <p>{selectedEmployee.employmentInfo.position}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Department:</span>
                            <p>{selectedEmployee.employmentInfo.department}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Employment Type:</span>
                            <p>{formatEmploymentType(selectedEmployee.employmentInfo.employmentType)}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Status:</span>
                            <p>{formatStatus(selectedEmployee.employmentInfo.status)}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Hire Date:</span>
                            <p>{new Date(selectedEmployee.employmentInfo.hireDate).toLocaleDateString()}</p>
                          </div>
                          {selectedEmployee.managerId && (
                            <div>
                              <span className="font-medium text-gray-700">Manager ID:</span>
                              <p>{selectedEmployee.managerId}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Compensation */}
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">Compensation</h4>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">Salary:</span>
                            <p>{formatCurrency(selectedEmployee.compensation.salary, selectedEmployee.compensation.currency)}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Currency:</span>
                            <p>{selectedEmployee.compensation.currency}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Pay Frequency:</span>
                            <p>{selectedEmployee.compensation.payFrequency}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};