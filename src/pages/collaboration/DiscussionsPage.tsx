import React, { useState, useEffect } from 'react';
import { Plus, Search, MessageCircle, User, Calendar, Tag, Lock, Unlock } from 'lucide-react';

interface Discussion {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'technical' | 'feedback' | 'announcement';
  status: 'open' | 'closed';
  authorId: string;
  contextType?: 'product' | 'sprint' | 'backlog_item';
  contextId?: string;
  participantIds: string[];
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  discussionId: string;
  createdAt: string;
}

export const DiscussionsPage: React.FC = () => {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDiscussion, setSelectedDiscussion] = useState<Discussion | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    content: '',
    type: 'general' as const,
    contextType: '' as const,
    contextId: ''
  });

  useEffect(() => {
    fetchDiscussions();
  }, []);

  const fetchDiscussions = async () => {
    try {
      const response = await fetch('/api/collaboration/discussions');
      if (response.ok) {
        const data = await response.json();
        setDiscussions(data);
      }
    } catch (error) {
      console.error('Error fetching discussions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (discussionId: string) => {
    try {
      const response = await fetch(`/api/collaboration/discussions/${discussionId}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleCreateDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const discussionData = {
        ...newDiscussion,
        authorId: 'current-user-id', // In real app, get from auth context
        contextType: newDiscussion.contextType || undefined,
        contextId: newDiscussion.contextId || undefined
      };
      
      const response = await fetch('/api/collaboration/discussions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(discussionData),
      });
      
      if (response.ok) {
        setShowCreateModal(false);
        setNewDiscussion({
          title: '',
          content: '',
          type: 'general',
          contextType: '',
          contextId: ''
        });
        fetchDiscussions();
      }
    } catch (error) {
      console.error('Error creating discussion:', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDiscussion || !newComment.trim()) return;
    
    try {
      const response = await fetch(`/api/collaboration/discussions/${selectedDiscussion.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newComment,
          authorId: 'current-user-id' // In real app, get from auth context
        }),
      });
      
      if (response.ok) {
        setNewComment('');
        fetchComments(selectedDiscussion.id);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleToggleDiscussionStatus = async (discussionId: string, currentStatus: string) => {
    try {
      const endpoint = currentStatus === 'open' ? 'close' : 'reopen';
      const response = await fetch(`/api/collaboration/discussions/${discussionId}/${endpoint}`, {
        method: 'POST',
      });
      
      if (response.ok) {
        fetchDiscussions();
        if (selectedDiscussion?.id === discussionId) {
          setSelectedDiscussion(prev => prev ? { ...prev, status: currentStatus === 'open' ? 'closed' : 'open' } : null);
        }
      }
    } catch (error) {
      console.error('Error toggling discussion status:', error);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'announcement': return 'bg-purple-100 text-purple-800';
      case 'technical': return 'bg-blue-100 text-blue-800';
      case 'feedback': return 'bg-green-100 text-green-800';
      case 'general': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const filteredDiscussions = discussions.filter(discussion => {
    const matchesSearch = discussion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         discussion.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || discussion.type === filterType;
    const matchesStatus = filterStatus === 'all' || discussion.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const openDiscussion = (discussion: Discussion) => {
    setSelectedDiscussion(discussion);
    fetchComments(discussion.id);
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Discussions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Collaborate and communicate with your team
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="-ml-1 mr-2 h-4 w-4" />
          New Discussion
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search discussions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Types</option>
            <option value="general">General</option>
            <option value="technical">Technical</option>
            <option value="feedback">Feedback</option>
            <option value="announcement">Announcement</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Discussions List */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {filteredDiscussions.map((discussion) => (
              <div 
                key={discussion.id} 
                className={`bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer ${
                  selectedDiscussion?.id === discussion.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => openDiscussion(discussion)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{discussion.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(discussion.type)}`}>
                        <Tag className="w-3 h-3 mr-1" />
                        {formatType(discussion.type)}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(discussion.status)}`}>
                        {discussion.status === 'open' ? (
                          <Unlock className="w-3 h-3 mr-1" />
                        ) : (
                          <Lock className="w-3 h-3 mr-1" />
                        )}
                        {discussion.status}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3 line-clamp-2">{discussion.content}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span>Author: {discussion.authorId}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        <span>{discussion.participantIds.length} participants</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {discussion.contextType && discussion.contextId && (
                      <div className="mt-2 text-xs text-blue-600">
                        Related to {discussion.contextType}: {discussion.contextId}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredDiscussions.length === 0 && (
            <div className="text-center py-12">
              <MessageCircle className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                  ? 'No discussions found'
                  : 'No discussions yet'
                }
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Get started by creating your first discussion'
                }
              </p>
              {!searchTerm && filterType === 'all' && filterStatus === 'all' && (
                <div className="mt-6">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <Plus className="-ml-1 mr-2 h-4 w-4" />
                    New Discussion
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Discussion Detail Panel */}
        <div className="lg:col-span-1">
          {selectedDiscussion ? (
            <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Discussion Details</h3>
                <button
                  onClick={() => handleToggleDiscussionStatus(selectedDiscussion.id, selectedDiscussion.status)}
                  className={`inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded ${
                    selectedDiscussion.status === 'open'
                      ? 'text-red-700 bg-red-100 hover:bg-red-200'
                      : 'text-green-700 bg-green-100 hover:bg-green-200'
                  }`}
                >
                  {selectedDiscussion.status === 'open' ? 'Close' : 'Reopen'}
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">{selectedDiscussion.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{selectedDiscussion.content}</p>
                </div>
                
                <div className="border-t pt-4">
                  <h5 className="font-medium text-gray-900 mb-2">Comments</h5>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 p-3 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-gray-900">{comment.authorId}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                  
                  {selectedDiscussion.status === 'open' && (
                    <form onSubmit={handleAddComment} className="mt-3">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Add a comment..."
                        rows={3}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!newComment.trim()}
                        className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add Comment
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
              <MessageCircle className="mx-auto h-8 w-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">Select a discussion to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Discussion Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowCreateModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleCreateDiscussion}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Create New Discussion
                      </h3>
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Title
                          </label>
                          <input
                            type="text"
                            required
                            value={newDiscussion.title}
                            onChange={(e) => setNewDiscussion({ ...newDiscussion, title: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Discussion title"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Content
                          </label>
                          <textarea
                            required
                            rows={4}
                            value={newDiscussion.content}
                            onChange={(e) => setNewDiscussion({ ...newDiscussion, content: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="What would you like to discuss?"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Type
                          </label>
                          <select
                            value={newDiscussion.type}
                            onChange={(e) => setNewDiscussion({ ...newDiscussion, type: e.target.value as any })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="general">General</option>
                            <option value="technical">Technical</option>
                            <option value="feedback">Feedback</option>
                            <option value="announcement">Announcement</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Context Type (Optional)
                            </label>
                            <select
                              value={newDiscussion.contextType}
                              onChange={(e) => setNewDiscussion({ ...newDiscussion, contextType: e.target.value as any })}
                              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="">None</option>
                              <option value="product">Product</option>
                              <option value="sprint">Sprint</option>
                              <option value="backlog_item">Backlog Item</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Context ID (Optional)
                            </label>
                            <input
                              type="text"
                              value={newDiscussion.contextId}
                              onChange={(e) => setNewDiscussion({ ...newDiscussion, contextId: e.target.value })}
                              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Related item ID"
                            />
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
                    Create Discussion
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
    </div>
  );
};