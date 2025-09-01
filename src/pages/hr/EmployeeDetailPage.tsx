import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Calendar, MapPin, Briefcase, DollarSign, Edit, Trash2, UserCheck, UserX, Award, Clock, Building } from 'lucide-react';

interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position: string;
  department: string;
  manager?: {
    id: string;
    name: string;
  };
  salary: number;
  currency: string;
  hireDate: string;
  status: 'active' | 'inactive' | 'terminated';
  location: string;
  avatar?: string;
  skills: string[];
  performanceRating?: number;
  lastReviewDate?: string;
}

interface PerformanceReview {
  id: string;
  period: string;
  rating: number;
  goals: string[];
  achievements: string[];
  feedback: string;
  reviewDate: string;
  reviewer: string;
}

interface TimeOffRequest {
  id: string;
  type: 'vacation' | 'sick' | 'personal' | 'maternity' | 'paternity';
  startDate: string;
  endDate: string;
  days: number;
  status: 'pending' | 'approved' | 'rejected';
  reason?: string;
}

export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [timeOffRequests, setTimeOffRequests] = useState<TimeOffRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'timeoff'>('overview');
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    // Mock data - in a real app, this would fetch from API
    const mockEmployee: Employee = {
      id: id || '1',
      employeeId: 'EMP-001',
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice.johnson@company.com',
      phone: '+1 (555) 987-6543',
      position: 'Senior Software Engineer',
      department: 'Engineering',
      manager: {
        id: 'mgr_1',
        name: 'Bob Wilson'
      },
      salary: 120000,
      currency: 'USD',
      hireDate: '2022-03-15',
      status: 'active',
      location: 'San Francisco, CA',
      avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20female%20software%20engineer%20named%20Alice%20Johnson&image_size=square',
      skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'Docker', 'Kubernetes'],
      performanceRating: 4.5,
      lastReviewDate: '2023-12-15'
    };

    const mockReviews: PerformanceReview[] = [
      {
        id: '1',
        period: '2023 Annual Review',
        rating: 4.5,
        goals: [
          'Lead the migration to microservices architecture',
          'Mentor 2 junior developers',
          'Improve system performance by 20%'
        ],
        achievements: [
          'Successfully led the API redesign project',
          'Mentored 3 junior developers',
          'Reduced system latency by 35%',
          'Implemented automated testing pipeline'
        ],
        feedback: 'Alice has consistently exceeded expectations this year. Her technical leadership and mentoring abilities have been exceptional. She has shown great initiative in driving architectural improvements and has been instrumental in the team\'s success.',
        reviewDate: '2023-12-15',
        reviewer: 'Bob Wilson'
      },
      {
        id: '2',
        period: '2023 Mid-Year Review',
        rating: 4.2,
        goals: [
          'Complete React migration project',
          'Improve code review process',
          'Enhance team collaboration'
        ],
        achievements: [
          'Completed React migration ahead of schedule',
          'Established new code review guidelines',
          'Organized weekly tech talks'
        ],
        feedback: 'Alice continues to demonstrate strong technical skills and leadership qualities. Her proactive approach to problem-solving and team collaboration is commendable.',
        reviewDate: '2023-06-15',
        reviewer: 'Bob Wilson'
      }
    ];

    const mockTimeOffRequests: TimeOffRequest[] = [
      {
        id: '1',
        type: 'vacation',
        startDate: '2024-02-15',
        endDate: '2024-02-19',
        days: 5,
        status: 'approved',
        reason: 'Family vacation'
      },
      {
        id: '2',
        type: 'sick',
        startDate: '2024-01-10',
        endDate: '2024-01-11',
        days: 2,
        status: 'approved',
        reason: 'Flu symptoms'
      },
      {
        id: '3',
        type: 'personal',
        startDate: '2024-03-01',
        endDate: '2024-03-01',
        days: 1,
        status: 'pending',
        reason: 'Personal appointment'
      }
    ];

    setEmployee(mockEmployee);
    setReviews(mockReviews);
    setTimeOffRequests(mockTimeOffRequests);
    setLoading(false);
  }, [id]);

  const handleToggleStatus = () => {
    if (employee) {
      setEmployee({
        ...employee,
        status: employee.status === 'active' ? 'inactive' : 'active'
      });
    }
  };

  const handleDeleteEmployee = () => {
    if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      console.log('Deleting employee:', employee?.id);
      navigate('/employees');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-yellow-100 text-yellow-800';
      case 'terminated': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeOffStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeOffTypeColor = (type: string) => {
    switch (type) {
      case 'vacation': return 'bg-blue-100 text-blue-800';
      case 'sick': return 'bg-red-100 text-red-800';
      case 'personal': return 'bg-purple-100 text-purple-800';
      case 'maternity': return 'bg-pink-100 text-pink-800';
      case 'paternity': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="text-yellow-400">★</span>);
    }
    if (hasHalfStar) {
      stars.push(<span key="half" className="text-yellow-400">☆</span>);
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push(<span key={i} className="text-gray-300">★</span>);
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Employee not found</h2>
        <p className="mt-2 text-gray-600">The employee you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/employees')}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Back to Employees
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/employees')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back to Employees
          </button>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowEditModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Employee
          </button>
          <button
            onClick={handleToggleStatus}
            className={`px-4 py-2 rounded-md flex items-center ${
              employee.status === 'active'
                ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {employee.status === 'active' ? (
              <><UserX className="h-4 w-4 mr-2" />Deactivate</>
            ) : (
              <><UserCheck className="h-4 w-4 mr-2" />Activate</>
            )}
          </button>
          <button
            onClick={handleDeleteEmployee}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Employee Profile */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-8">
          <div className="flex items-start space-x-6">
            <div className="flex-shrink-0">
              <img
                className="h-24 w-24 rounded-full object-cover"
                src={employee.avatar}
                alt={`${employee.firstName} ${employee.lastName}`}
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {employee.firstName} {employee.lastName}
                  </h1>
                  <p className="text-gray-600">{employee.position}</p>
                  <p className="text-sm text-gray-500">ID: {employee.employeeId}</p>
                </div>
                <div className="flex space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(employee.status)}`}>
                    {employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
                  </span>
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center text-gray-600">
                  <Mail className="h-4 w-4 mr-2" />
                  {employee.email}
                </div>
                {employee.phone && (
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    {employee.phone}
                  </div>
                )}
                <div className="flex items-center text-gray-600">
                  <Building className="h-4 w-4 mr-2" />
                  {employee.department}
                </div>
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  {employee.location}
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  Hired {formatDate(employee.hireDate)}
                </div>
                <div className="flex items-center text-gray-600">
                  <DollarSign className="h-4 w-4 mr-2" />
                  {formatCurrency(employee.salary, employee.currency)}
                </div>
              </div>
              
              {employee.manager && (
                <div className="mt-4 text-sm text-gray-600">
                  <span className="font-medium">Reports to:</span> {employee.manager.name}
                </div>
              )}

              {employee.performanceRating && (
                <div className="mt-4 flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-700">Performance Rating:</span>
                  <div className="flex items-center space-x-1">
                    {renderStars(employee.performanceRating)}
                    <span className="text-sm text-gray-600 ml-2">({employee.performanceRating}/5)</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Skills &amp; Expertise</h2>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-2">
            {employee.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('performance')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'performance'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Performance Reviews
            </button>
            <button
              onClick={() => setActiveTab('timeoff')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'timeoff'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Time Off
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Employment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                    <p className="mt-1 text-sm text-gray-900">{employee.employeeId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <p className="mt-1 text-sm text-gray-900">{employee.department}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Position</label>
                    <p className="mt-1 text-sm text-gray-900">{employee.position}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Hire Date</label>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(employee.hireDate)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Salary</label>
                    <p className="mt-1 text-sm text-gray-900">{formatCurrency(employee.salary, employee.currency)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`mt-1 inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(employee.status)}`}>
                      {employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">{review.period}</h3>
                    <div className="flex items-center space-x-2">
                      <Award className="h-5 w-5 text-yellow-500" />
                      <div className="flex items-center">
                        {renderStars(review.rating)}
                        <span className="ml-2 text-sm text-gray-600">({review.rating}/5)</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Goals</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {review.goals.map((goal, index) => (
                          <li key={index}>{goal}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Achievements</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {review.achievements.map((achievement, index) => (
                          <li key={index}>{achievement}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Feedback</h4>
                    <p className="text-sm text-gray-700">{review.feedback}</p>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                    <span>Reviewed by: {review.reviewer}</span>
                    <span>{formatDate(review.reviewDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'timeoff' && (
            <div className="space-y-4">
              {timeOffRequests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTimeOffTypeColor(request.type)}`}>
                        {request.type.charAt(0).toUpperCase() + request.type.slice(1)}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900">
                          {formatDate(request.startDate)} - {formatDate(request.endDate)}
                        </p>
                        <p className="text-sm text-gray-500">{request.days} day{request.days !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTimeOffStatusColor(request.status)}`}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </div>
                  {request.reason && (
                    <p className="mt-2 text-sm text-gray-600">Reason: {request.reason}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal Placeholder */}
      {showEditModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Employee</h3>
            <p className="text-gray-600 mb-4">Employee editing functionality would be implemented here.</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}