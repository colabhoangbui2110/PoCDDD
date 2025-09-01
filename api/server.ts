import express from 'express';
import cors from 'cors';
import { DomainEventPublisher } from '../src/shared/events/DomainEventPublisher';
import { eventIntegration } from '../src/shared/events/EventIntegration';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize domain event publisher and event integration
const eventPublisher = DomainEventPublisher.getInstance();

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const eventIntegrationHealth = await eventIntegration.healthCheck();
    
    res.json({
      status: eventIntegrationHealth.status === 'healthy' ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      service: 'DDD PoC API',
      version: '1.0.0',
      boundedContexts: {
        agilePM: 'active',
        collaboration: 'active',
        billing: 'active',
        hr: 'active'
      },
      eventIntegration: {
        status: eventIntegrationHealth.status,
        details: eventIntegrationHealth.details,
        ...eventIntegration.getStatus()
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'DDD PoC API',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API routes for each bounded context - TODO: Implement route files
// app.use('/api/agile-pm', agilePmRoutes);
// app.use('/api/collaboration', collaborationRoutes);
// app.use('/api/billing', billingRoutes);
// app.use('/api/hr', hrRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'DDD PoC API Server',
    version: '1.0.0',
    boundedContexts: [
      'agile-pm',
      'collaboration', 
      'billing',
      'hr'
    ],
    endpoints: {
      health: '/health',
      agilePm: '/api/agile-pm',
      collaboration: '/api/collaboration',
      billing: '/api/billing',
      hr: '/api/hr'
    }
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Startup function to initialize all systems
async function startServer() {
  try {
    // Initialize cross-context event integration
    console.log('🔄 Initializing cross-context event integration...');
    await eventIntegration.initialize();
    
    // Start the HTTP server
    app.listen(PORT, () => {
      console.log(`🚀 DDD PoC API Server running on port ${PORT}`);
      console.log(`📊 Health check available at: http://localhost:${PORT}/health`);
      console.log(`🎯 API endpoints available at: http://localhost:${PORT}/api`);
      console.log('\n🏗️  Bounded Contexts:');
      console.log('   • Agile PM: /api/agile-pm');
      console.log('   • Collaboration: /api/collaboration');
      console.log('   • Billing: /api/billing');
      console.log('   • HR: /api/hr');
      
      // Log event integration status
      const integrationStatus = eventIntegration.getStatus();
      console.log(`\n🔗 Event Integration Status:`);
      console.log(`   • Initialized: ${integrationStatus.initialized}`);
      console.log(`   • Handlers: ${integrationStatus.handlerCount}`);
      console.log(`   • Queue Size: ${integrationStatus.queueSize}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  await eventIntegration.shutdown();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  await eventIntegration.shutdown();
  process.exit(0);
});

// Start the server
startServer();

export default app;