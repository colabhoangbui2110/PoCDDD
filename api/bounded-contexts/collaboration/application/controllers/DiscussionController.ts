import { Request, Response } from 'express';
import { DiscussionService } from '../services/DiscussionService';
import { InMemoryDiscussionRepository } from '../../infrastructure/repositories/InMemoryDiscussionRepository';
import { DomainEventPublisher } from '../../../../shared/domain/DomainEventPublisher';

export class DiscussionController {
  private discussionService: DiscussionService;

  constructor() {
    const discussionRepository = new InMemoryDiscussionRepository();
    const eventPublisher = DomainEventPublisher.getInstance();
    this.discussionService = new DiscussionService(discussionRepository, eventPublisher);
  }

  async createDiscussion(req: Request, res: Response): Promise<void> {
    try {
      const { title, content, authorId, type, contextId } = req.body;

      if (!title || !content || !authorId || !type) {
        res.status(400).json({ 
          error: 'Missing required fields: title, content, authorId, type' 
        });
        return;
      }

      const command = {
        title,
        content,
        authorId,
        type,
        contextId: contextId || null
      };

      const discussion = await this.discussionService.createDiscussion(command);
      res.status(201).json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error creating discussion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getDiscussion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const discussion = await this.discussionService.getDiscussionById(id);

      if (!discussion) {
        res.status(404).json({ error: 'Discussion not found' });
        return;
      }

      res.json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error getting discussion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getDiscussionsByAuthor(req: Request, res: Response): Promise<void> {
    try {
      const { authorId } = req.params;
      const discussions = await this.discussionService.getDiscussionsByAuthor(authorId);

      const discussionList = discussions.map(discussion => ({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      }));

      res.json(discussionList);
    } catch (error) {
      console.error('Error getting discussions by author:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getDiscussionsByType(req: Request, res: Response): Promise<void> {
    try {
      const { type } = req.params;
      const { contextId } = req.query;
      
      let discussions = await this.discussionService.getDiscussionsByType(type);
      
      // Filter by context if provided
      if (contextId) {
        discussions = discussions.filter(d => d.getContextId() === contextId);
      }

      const discussionList = discussions.map(discussion => ({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      }));

      res.json(discussionList);
    } catch (error) {
      console.error('Error getting discussions by type:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getDiscussionsByContext(req: Request, res: Response): Promise<void> {
    try {
      const { contextId } = req.params;
      const discussions = await this.discussionService.getDiscussionsByContext(contextId);

      const discussionList = discussions.map(discussion => ({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      }));

      res.json(discussionList);
    } catch (error) {
      console.error('Error getting discussions by context:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getActiveDiscussions(req: Request, res: Response): Promise<void> {
    try {
      const { type, contextId } = req.query;
      let discussions = await this.discussionService.getActiveDiscussions();
      
      // Apply filters if provided
      if (type) {
        discussions = discussions.filter(d => d.getType() === type);
      }
      if (contextId) {
        discussions = discussions.filter(d => d.getContextId() === contextId);
      }

      const discussionList = discussions.map(discussion => ({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      }));

      res.json(discussionList);
    } catch (error) {
      console.error('Error getting active discussions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateDiscussion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { title, content } = req.body;

      const command = {
        discussionId: id,
        title,
        content
      };

      const discussion = await this.discussionService.updateDiscussion(command);
      
      if (!discussion) {
        res.status(404).json({ error: 'Discussion not found' });
        return;
      }

      res.json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error updating discussion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async addComment(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { content, authorId } = req.body;

      if (!content || !authorId) {
        res.status(400).json({ error: 'Missing required fields: content, authorId' });
        return;
      }

      const discussion = await this.discussionService.addComment(id, content, authorId);

      if (!discussion) {
        res.status(404).json({ error: 'Discussion not found' });
        return;
      }

      res.json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async addParticipant(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { participantId } = req.body;

      if (!participantId) {
        res.status(400).json({ error: 'Missing required field: participantId' });
        return;
      }

      const discussion = await this.discussionService.addParticipant(id, participantId);

      if (!discussion) {
        res.status(404).json({ error: 'Discussion not found' });
        return;
      }

      res.json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error adding participant:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async closeDiscussion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const discussion = await this.discussionService.closeDiscussion(id);

      if (!discussion) {
        res.status(404).json({ error: 'Discussion not found' });
        return;
      }

      res.json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error closing discussion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async reopenDiscussion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const discussion = await this.discussionService.reopenDiscussion(id);

      if (!discussion) {
        res.status(404).json({ error: 'Discussion not found' });
        return;
      }

      res.json({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      });
    } catch (error) {
      console.error('Error reopening discussion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteDiscussion(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.discussionService.deleteDiscussion(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting discussion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllDiscussions(req: Request, res: Response): Promise<void> {
    try {
      const discussions = await this.discussionService.getAllDiscussions();

      const discussionList = discussions.map(discussion => ({
        id: discussion.getId(),
        title: discussion.getTitle(),
        content: discussion.getContent(),
        authorId: discussion.getAuthorId(),
        type: discussion.getType(),
        status: discussion.getStatus(),
        contextId: discussion.getContextId(),
        participantIds: discussion.getParticipantIds(),
        commentCount: discussion.getCommentCount(),
        createdAt: discussion.getCreatedAt(),
        updatedAt: discussion.getUpdatedAt()
      }));

      res.json(discussionList);
    } catch (error) {
      console.error('Error getting all discussions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}