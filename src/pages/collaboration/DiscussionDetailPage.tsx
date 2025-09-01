import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, ThumbsUp, ThumbsDown, Reply, Edit, Trash2, Flag, Clock, User } from 'lucide-react';

interface Discussion {
  id: string;
  title: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    role: string;
  };
  createdAt: string;
  updatedAt?: string;
  tags: string[];
  status: 'open' | 'closed' | 'resolved';
  upvotes: number;
  downvotes: number;
  viewCount: number;
}

interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    role: string;
  };
  createdAt: string;
  updatedAt?: string;
  upvotes: number;
  downvotes: number;
  isAccepted?: boolean;
  replies?: Comment[];
}

export function DiscussionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    // Mock data - in a real app, this would fetch from API
    const mockDiscussion: Discussion = {
      id: id || '1',
      title: 'Best practices for implementing Domain-Driven Design in microservices',
      content: `I'm working on a new microservices architecture and want to implement DDD principles properly. 

Specifically, I'm looking for guidance on:

1. How to define bounded contexts effectively
2. Managing domain events across service boundaries
3. Implementing aggregates and repositories
4. Handling cross-cutting concerns

Has anyone here successfully implemented DDD in a microservices environment? What were the main challenges you faced and how did you overcome them?

I'd appreciate any insights, resources, or code examples you can share.`,
      author: {
        id: '1',
        name: 'Sarah Chen',
        avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20female%20software%20architect%20named%20Sarah%20Chen&image_size=square',
        role: 'Senior Architect'
      },
      createdAt: '2024-01-18T14:30:00Z',
      updatedAt: '2024-01-18T15:45:00Z',
      tags: ['DDD', 'Microservices', 'Architecture', 'Best Practices'],
      status: 'open',
      upvotes: 15,
      downvotes: 2,
      viewCount: 127
    };

    const mockComments: Comment[] = [
      {
        id: '1',
        content: `Great question! I've been working with DDD in microservices for about 3 years now. Here are some key insights:

**Bounded Contexts:**
- Start with the business capabilities, not technical boundaries
- Use Event Storming sessions with domain experts
- Keep contexts as autonomous as possible

**Domain Events:**
- Use an event bus (like RabbitMQ or Kafka)
- Implement eventual consistency patterns
- Be careful about event versioning

I'd be happy to share some code examples if you're interested!`,
        author: {
          id: '2',
          name: 'Mike Rodriguez',
          avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20male%20software%20engineer%20named%20Mike%20Rodriguez&image_size=square',
          role: 'Lead Developer'
        },
        createdAt: '2024-01-18T15:15:00Z',
        upvotes: 8,
        downvotes: 0,
        isAccepted: true,
        replies: [
          {
            id: '1-1',
            content: 'Thanks Mike! Yes, I\'d love to see some code examples, especially around event handling.',
            author: {
              id: '1',
              name: 'Sarah Chen',
              avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20female%20software%20architect%20named%20Sarah%20Chen&image_size=square',
              role: 'Senior Architect'
            },
            createdAt: '2024-01-18T15:30:00Z',
            upvotes: 2,
            downvotes: 0
          }
        ]
      },
      {
        id: '2',
        content: `I\'d also recommend checking out the "Implementing Domain-Driven Design" book by Vaughn Vernon. It has excellent coverage of these topics.

One thing I\'ve learned is to be very careful about aggregate boundaries in a distributed system. Keep them small and focused.`,
        author: {
          id: '3',
          name: 'Emily Watson',
          avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20female%20software%20developer%20named%20Emily%20Watson&image_size=square',
          role: 'Software Engineer'
        },
        createdAt: '2024-01-18T16:00:00Z',
        upvotes: 5,
        downvotes: 0
      },
      {
        id: '3',
        content: `For cross-cutting concerns, I\'ve had good success with:

- Aspect-Oriented Programming for logging and monitoring
- Shared libraries for common utilities (but be careful not to create coupling)
- API gateways for authentication and rate limiting

The key is to keep the domain logic pure and handle infrastructure concerns at the boundaries.`,
        author: {
          id: '4',
          name: 'David Kim',
          avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20male%20software%20architect%20named%20David%20Kim&image_size=square',
          role: 'Principal Engineer'
        },
        createdAt: '2024-01-18T17:20:00Z',
        upvotes: 6,
        downvotes: 1
      }
    ];

    setDiscussion(mockDiscussion);
    setComments(mockComments);
    setLoading(false);
  }, [id]);

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: Date.now().toString(),
      content: newComment,
      author: {
        id: 'current-user',
        name: 'Current User',
        avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20software%20developer&image_size=square',
        role: 'Developer'
      },
      createdAt: new Date().toISOString(),
      upvotes: 0,
      downvotes: 0
    };

    setComments([...comments, comment]);
    setNewComment('');
  };

  const handleAddReply = (parentId: string) => {
    if (!replyContent.trim()) return;

    const reply: Comment = {
      id: `${parentId}-${Date.now()}`,
      content: replyContent,
      author: {
        id: 'current-user',
        name: 'Current User',
        avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20headshot%20of%20a%20software%20developer&image_size=square',
        role: 'Developer'
      },
      createdAt: new Date().toISOString(),
      upvotes: 0,
      downvotes: 0
    };

    setComments(comments.map(comment => {
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), reply]
        };
      }
      return comment;
    }));

    setReplyContent('');
    setReplyingTo(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-red-100 text-red-800';
      case 'resolved': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!discussion) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Discussion not found</h2>
        <p className="mt-2 text-gray-600">The discussion you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/discussions')}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Back to Discussions
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/discussions')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5 mr-1" />
          Back to Discussions
        </button>
        <div className="flex items-center space-x-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(discussion.status)}`}>
            {discussion.status.charAt(0).toUpperCase() + discussion.status.slice(1)}
          </span>
          <span className="text-sm text-gray-500 flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            {discussion.viewCount} views
          </span>
        </div>
      </div>

      {/* Discussion */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">{discussion.title}</h1>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-2">
                  <img
                    className="h-8 w-8 rounded-full"
                    src={discussion.author.avatar}
                    alt={discussion.author.name}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{discussion.author.name}</p>
                    <p className="text-xs text-gray-500">{discussion.author.role}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{formatDate(discussion.createdAt)}</span>
                {discussion.updatedAt && discussion.updatedAt !== discussion.createdAt && (
                  <span className="text-xs text-gray-400">(edited {formatDate(discussion.updatedAt)})</span>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Edit className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-yellow-600">
                <Flag className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="prose max-w-none mb-6">
            <div className="whitespace-pre-wrap text-gray-700">{discussion.content}</div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {discussion.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button className="flex items-center text-green-600 hover:text-green-700">
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  {discussion.upvotes}
                </button>
                <button className="flex items-center text-red-600 hover:text-red-700">
                  <ThumbsDown className="h-4 w-4 mr-1" />
                  {discussion.downvotes}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            {comments.length} {comments.length === 1 ? 'Answer' : 'Answers'}
          </h2>
        </div>

        <div className="divide-y divide-gray-200">
          {comments.map((comment) => (
            <div key={comment.id} className="p-6">
              <div className="flex items-start space-x-4">
                <img
                  className="h-8 w-8 rounded-full flex-shrink-0"
                  src={comment.author.avatar}
                  alt={comment.author.name}
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <p className="text-sm font-medium text-gray-900">{comment.author.name}</p>
                    <p className="text-xs text-gray-500">{comment.author.role}</p>
                    <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                    {comment.isAccepted && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        ✓ Accepted Answer
                      </span>
                    )}
                  </div>
                  <div className="prose max-w-none mb-3">
                    <div className="whitespace-pre-wrap text-gray-700">{comment.content}</div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <button className="flex items-center text-green-600 hover:text-green-700 text-sm">
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        {comment.upvotes}
                      </button>
                      <button className="flex items-center text-red-600 hover:text-red-700 text-sm">
                        <ThumbsDown className="h-3 w-3 mr-1" />
                        {comment.downvotes}
                      </button>
                    </div>
                    <button
                      onClick={() => setReplyingTo(comment.id)}
                      className="flex items-center text-blue-600 hover:text-blue-700 text-sm"
                    >
                      <Reply className="h-3 w-3 mr-1" />
                      Reply
                    </button>
                  </div>

                  {/* Replies */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="mt-4 pl-4 border-l-2 border-gray-200 space-y-4">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="flex items-start space-x-3">
                          <img
                            className="h-6 w-6 rounded-full flex-shrink-0"
                            src={reply.author.avatar}
                            alt={reply.author.name}
                          />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <p className="text-sm font-medium text-gray-900">{reply.author.name}</p>
                              <span className="text-xs text-gray-400">{formatDate(reply.createdAt)}</span>
                            </div>
                            <p className="text-sm text-gray-700">{reply.content}</p>
                            <div className="flex items-center space-x-2 mt-2">
                              <button className="flex items-center text-green-600 hover:text-green-700 text-xs">
                                <ThumbsUp className="h-3 w-3 mr-1" />
                                {reply.upvotes}
                              </button>
                              <button className="flex items-center text-red-600 hover:text-red-700 text-xs">
                                <ThumbsDown className="h-3 w-3 mr-1" />
                                {reply.downvotes}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Form */}
                  {replyingTo === comment.id && (
                    <div className="mt-4 pl-4 border-l-2 border-blue-200">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Write your reply..."
                        className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                      />
                      <div className="flex justify-end space-x-2 mt-2">
                        <button
                          onClick={() => setReplyingTo(null)}
                          className="px-3 py-1 text-gray-600 hover:text-gray-800 text-sm"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleAddReply(comment.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Comment */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Answer</h3>
        </div>
        <div className="p-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your knowledge and help the community..."
            className="w-full p-4 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            rows={6}
          />
          <div className="flex justify-end mt-4">
            <button
              onClick={handleAddComment}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 flex items-center"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Post Answer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}