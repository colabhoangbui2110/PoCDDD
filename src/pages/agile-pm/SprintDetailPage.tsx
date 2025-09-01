import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Users, Target, Clock, Play, Square, CheckCircle } from 'lucide-react';

interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'completed';
  productId: string;
  productName: string;
  capacity: number;
  velocity?: number;
}

interface BacklogItem {
  id: string;
  title: string;
  description: string;
  type: 'story' | 'bug' | 'task' | 'epic';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'todo' | 'in_progress' | 'done';
  storyPoints?: number;
  assigneeId?: string;
  assigneeName?: string;
}

export function SprintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sprint, setSprint] = useState<Sprint | null>(null);
  const [backlogItems, setBacklogItems] = useState<BacklogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - in a real app, this would fetch from API
    const mockSprint: Sprint = {
      id: id || '1',
      name: 'Sprint 1 - User Authentication',
      goal: 'Implement user authentication and basic user management features',
      startDate: '2024-01-15',
      endDate: '2024-01-29',
      status: 'active',
      productId: '1',
      productName: 'Task Management System',
      capacity: 40,
      velocity: 32
    };

    const mockBacklogItems: BacklogItem[] = [
      {
        id: '1',
        title: 'User Registration',
        description: 'Allow users to create new accounts',
        type: 'story',
        priority: 'high',
        status: 'done',
        storyPoints: 8,
        assigneeId: '1',
        assigneeName: 'John Doe'
      },
      {
        id: '2',
        title: 'User Login',
        description: 'Allow users to log into their accounts',
        type: 'story',
        priority: 'high',
        status: 'in_progress',
        storyPoints: 5,
        assigneeId: '2',
        assigneeName: 'Jane Smith'
      },
      {
        id: '3',
        title: 'Password Reset',
        description: 'Allow users to reset their passwords',
        type: 'story',
        priority: 'medium',
        status: 'todo',
        storyPoints: 3
      }
    ];

    setSprint(mockSprint);
    setBacklogItems(mockBacklogItems);
    setLoading(false);
  }, [id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planned': return 'bg-gray-100 text-gray-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getItemStatusColor = (status: string) => {
    switch (status) {
      case 'todo': return 'bg-gray-100 text-gray-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'done': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!sprint) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Sprint not found</h2>
        <p className="mt-2 text-gray-600">The sprint you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/sprints')}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Back to Sprints
        </button>
      </div>
    );
  }

  const completedPoints = backlogItems
    .filter(item => item.status === 'done')
    .reduce((sum, item) => sum + (item.storyPoints || 0), 0);

  const totalPoints = backlogItems
    .reduce((sum, item) => sum + (item.storyPoints || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/sprints')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back to Sprints
          </button>
        </div>
        <div className="flex space-x-3">
          {sprint.status === 'planned' && (
            <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center">
              <Play className="h-4 w-4 mr-2" />
              Start Sprint
            </button>
          )}
          {sprint.status === 'active' && (
            <button className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center">
              <Square className="h-4 w-4 mr-2" />
              Complete Sprint
            </button>
          )}
        </div>
      </div>

      {/* Sprint Overview */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{sprint.name}</h1>
            <p className="mt-2 text-gray-600">{sprint.goal}</p>
            <div className="mt-4 flex items-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {sprint.startDate} - {sprint.endDate}
              </div>
              <div className="flex items-center">
                <Target className="h-4 w-4 mr-1" />
                Product: {sprint.productName}
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                Capacity: {sprint.capacity}h
              </div>
              {sprint.velocity && (
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  Velocity: {sprint.velocity}
                </div>
              )}
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(sprint.status)}`}>
            {sprint.status.charAt(0).toUpperCase() + sprint.status.slice(1)}
          </span>
        </div>

        {/* Progress */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Sprint Progress</span>
            <span>{completedPoints} / {totalPoints} story points</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${totalPoints > 0 ? (completedPoints / totalPoints) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Sprint Backlog */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Sprint Backlog</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {backlogItems.map((item) => (
            <div key={item.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-sm font-medium text-gray-900">{item.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                      {item.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getItemStatusColor(item.status)}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{item.description}</p>
                  <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                    <span>Type: {item.type}</span>
                    {item.storyPoints && <span>Points: {item.storyPoints}</span>}
                    {item.assigneeName && <span>Assignee: {item.assigneeName}</span>}
                  </div>
                </div>
                {item.status === 'done' && (
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}