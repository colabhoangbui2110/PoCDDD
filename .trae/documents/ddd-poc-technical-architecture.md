# Domain-Driven Design PoC - Technical Architecture Document

## 1. Architecture Design

```mermaid
  graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Express.js API Gateway]
    C --> D[Bounded Context Router]
    
    D --> E[Agile PM Context]
    D --> F[Collaboration Context]
    D --> G[Billing Context]
    D --> H[HR Context]
    
    E --> I[Product Aggregate]
    E --> J[BacklogItem Aggregate]
    E --> K[Sprint Aggregate]
    
    F --> L[User Aggregate]
    F --> M[Discussion Aggregate]
    
    G --> N[Subscription Aggregate]
    H --> O[Employee Aggregate]
    
    P[Domain Event Publisher] --> Q[Event Integration System]
    Q --> R[Cross-Context Event Handlers]
    Q --> S[Anti-Corruption Layers]
    
    T[Supabase Database] --> U[Context-Specific Schemas]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "API Layer"
        C
        D
    end
    
    subgraph "Bounded Contexts"
        E
        F
        G
        H
    end
    
    subgraph "Domain Aggregates"
        I
        J
        K
        L
        M
        N
        O
    end
    
    subgraph "Event-Driven Integration"
        P
        Q
        R
        S
    end
    
    subgraph "Data Layer"
        T
        U
    end
```

## 2. Technology Description

**Core Architecture:**
- Frontend: React@18 + TypeScript + Tailwind CSS + Vite
- Backend: Express.js@4 + TypeScript + Node.js
- Database: Supabase (PostgreSQL) with bounded context schemas

**Domain-Driven Design Implementation:**
- Bounded Contexts: 4 distinct contexts with clear boundaries
- Tactical Patterns: Aggregates, Repositories, Domain Events, Application Services
- Strategic Patterns: Context Mapping, Anti-Corruption Layers, Event Integration
- Event System: Custom DomainEventPublisher with EventIntegration orchestration

**Cross-Context Integration:**
- Event-driven architecture with domain events
- Anti-corruption layers for context protection
- Eventual consistency between bounded contexts
- Type-safe event contracts with TypeScript

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| /dashboard | Product dashboard with cross-context overview |
| /backlog | Backlog management within Agile PM context |
| /sprint/:id | Sprint execution board and ceremonies |
| /releases | Release planning and deployment tracking |
| /discussions | Discussion forums from Collaboration context |
| /calendar | Shared calendar and event management |
| /users | User management and permissions |
| /billing | Subscription and billing management |
| /support | Support portal and ticket system |
| /resources | HR resource utilization and analytics |
| /login | Authentication entry point |
| /context-map | DDD context mapping visualization (dev tool) |

## 4. API Definitions

### 4.1 Bounded Context APIs

**Agile PM Context - Domain Aggregates**
```
# Product Aggregate
POST /api/agile-pm/products          # Create product (publishes ProductCreated event)
GET /api/agile-pm/products           # List products
GET /api/agile-pm/products/:id       # Get product details
PUT /api/agile-pm/products/:id/vision # Update vision (publishes ProductVisionUpdated event)

# BacklogItem Aggregate
POST /api/agile-pm/backlog-items     # Create backlog item
GET /api/agile-pm/backlog-items      # List backlog items
PUT /api/agile-pm/backlog-items/:id/commit # Commit to sprint (publishes BacklogItemCommitted event)

# Sprint Aggregate
POST /api/agile-pm/sprints           # Create sprint
PUT /api/agile-pm/sprints/:id/start  # Start sprint (publishes SprintStarted event)
PUT /api/agile-pm/sprints/:id/complete # Complete sprint (publishes SprintCompleted event)
```

**Detailed API Specifications**

```
POST /api/agile-pm/products
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| name | string | true | Product name |
| vision | string | true | Product vision statement |
| ownerId | string | true | Product Owner user ID |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Product UUID |
| name | string | Product name |
| createdAt | string | ISO timestamp |

```
POST /api/agile-pm/backlog-items
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| productId | string | true | Product UUID |
| title | string | true | User story title |
| description | string | true | Detailed description |
| storyPoints | number | false | Estimation points |
| acceptanceCriteria | string[] | true | Acceptance criteria list |

```
PUT /api/agile-pm/backlog-items/{itemId}/commit
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| sprintId | string | true | Sprint UUID |
| commitment | object | true | Team commitment details |

Response: Triggers `BacklogItemCommitted` domain event

**Cross-Context Integration APIs**

```
GET /api/integration/discussions/by-backlog-item/{itemId}
```
Anticorruption Layer endpoint that translates between Agile PM and Collaboration contexts

```
POST /api/integration/events/domain-event
```
Published Language endpoint for cross-context domain events

### 4.2 Domain Events Schema

```typescript
interface BacklogItemCommitted {
  eventId: string;
  aggregateId: string;
  eventType: 'BacklogItemCommitted';
  payload: {
    backlogItemId: string;
    sprintId: string;
    productId: string;
    committedBy: string;
    storyPoints: number;
    committedAt: string;
  };
  version: number;
  occurredAt: string;
}

interface SprintStarted {
  eventId: string;
  aggregateId: string;
  eventType: 'SprintStarted';
  payload: {
    sprintId: string;
    productId: string;
    startDate: string;
    endDate: string;
    goal: string;
    teamMembers: string[];
  };
  version: number;
  occurredAt: string;
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
  A[React Frontend] --> B[Express API Gateway]
  B --> C[Bounded Context Router]
  
  C --> D[Agile PM Context]
  C --> E[Collaboration Context]
  C --> F[Billing Context]
  C --> G[HR Context]
  
  subgraph "Agile PM Context"
    D --> D1[Application Services]
    D1 --> D2[Product Aggregate]
    D1 --> D3[BacklogItem Aggregate]
    D1 --> D4[Sprint Aggregate]
    D2 --> D5[Product Repository]
    D3 --> D6[BacklogItem Repository]
    D4 --> D7[Sprint Repository]
  end
  
  subgraph "Collaboration Context"
    E --> E1[Application Services]
    E1 --> E2[User Aggregate]
    E1 --> E3[Discussion Aggregate]
    E2 --> E4[User Repository]
    E3 --> E5[Discussion Repository]
  end
  
  subgraph "Event Integration System"
    H[Domain Event Publisher]
    I[Event Integration]
    J[Cross-Context Handlers]
    K[Anti-Corruption Layers]
    H --> I
    I --> J
    I --> K
  end
  
  D2 --> H
  D3 --> H
  D4 --> H
  E2 --> H
  E3 --> H
  
  D5 --> L[(Supabase Database)]
  D6 --> L
  D7 --> L
  E4 --> L
  E5 --> L
  
  J --> M[HR Event Handlers]
  J --> N[Billing Event Handlers]
  K --> O[Agile PM ACL]
  K --> P[HR ACL]
```

## 6. Data Model

### 6.1 Domain Aggregate Model

```mermaid
erDiagram
    %% Agile PM Context - Core Domain
    PRODUCT ||--o{ BACKLOG_ITEM : "owns"
    PRODUCT ||--o{ SPRINT : "contains"
    SPRINT ||--o{ SPRINT_COMMITMENT : "has"
    BACKLOG_ITEM ||--o{ SPRINT_COMMITMENT : "committed in"
    
    %% Collaboration Context - Supporting Domain
    USER ||--o{ DISCUSSION : "creates"
    DISCUSSION ||--o{ COMMENT : "contains"
    USER ||--o{ COMMENT : "authors"
    
    %% Billing Context - Generic Domain
    SUBSCRIPTION ||--o{ INVOICE : "generates"
    SUBSCRIPTION ||--o{ USAGE_METRIC : "tracks"
    
    %% HR Context - Supporting Domain
    EMPLOYEE ||--o{ PERFORMANCE_REVIEW : "receives"
    EMPLOYEE ||--o{ TIME_OFF_REQUEST : "submits"
    
    %% Event Store for Cross-Context Integration
    DOMAIN_EVENT {
        uuid id PK
        string event_type
        string aggregate_id
        string context_name
        jsonb event_data
        timestamp occurred_at
        string version
    }

    %% Agile PM Aggregates
    PRODUCT {
        uuid id PK "Aggregate Root"
        string name
        string vision
        string description
        timestamp created_at
        timestamp updated_at
        int version "Optimistic Locking"
    }
    
    BACKLOG_ITEM {
        uuid id PK "Aggregate Root"
        uuid product_id
        string title
        text description
        string status
        int story_points
        string priority
        timestamp created_at
        timestamp updated_at
        int version
    }
    
    SPRINT {
        uuid id PK "Aggregate Root"
        uuid product_id
        string name
        text goal
        date start_date
        date end_date
        string status
        timestamp created_at
        timestamp updated_at
        int version
    }
    
    SPRINT_COMMITMENT {
        uuid id PK
        uuid sprint_id
        uuid backlog_item_id
        timestamp committed_at
    }
```

### 6.2 Domain-Driven Design Implementation Patterns

**Tactical Patterns Implemented:**

1. **Aggregate Roots**: Each domain aggregate (Product, BacklogItem, Sprint, User, Discussion, Subscription, Employee) extends AggregateRoot base class
   - Enforces business invariants within consistency boundaries
   - Publishes domain events when state changes occur
   - Implements optimistic locking with version control

2. **Domain Events**: Event-driven architecture enables loose coupling
   - ProductCreated, ProductVisionUpdated, SprintStarted, SprintCompleted
   - EmployeeHired, UserCreated, SubscriptionCreated events
   - Events carry rich domain information for cross-context integration

3. **Repositories**: Abstract data access patterns
   - ProductRepository, BacklogItemRepository, SprintRepository
   - UserRepository, DiscussionRepository, SubscriptionRepository, EmployeeRepository
   - Clean separation between domain logic and data persistence

4. **Application Services**: Orchestrate use cases and coordinate aggregates
   - Handle command processing and domain event publishing
   - Manage transaction boundaries and cross-aggregate operations
   - Implement application-specific business workflows

5. **Anti-Corruption Layers**: Protect domain integrity during integration
   - AgilePMAntiCorruptionLayer, HRAntiCorruptionLayer, BillingAntiCorruptionLayer
   - Transform external events into domain-specific concepts
   - Prevent external changes from corrupting internal domain models

**Strategic Patterns Implemented:**

1. **Bounded Contexts**: Clear domain boundaries with explicit interfaces
   - Agile PM (Core Domain): Product development and sprint management
   - Collaboration (Supporting Domain): Team communication and knowledge sharing
   - Billing (Generic Domain): Subscription and payment processing
   - HR (Supporting Domain): Employee management and organizational structure

2. **Context Mapping**: Well-defined relationships between contexts
   - Event-driven integration with domain events
   - Anti-corruption layers for external system integration
   - Shared kernel for common domain concepts (User identity)

3. **Event Integration**: Cross-context communication through domain events
   - EventIntegration system manages event routing and handler registration
   - DomainEventPublisher collects and dispatches events from aggregates
   - Eventual consistency between bounded contexts

### 6.3 Data Definition Language

**Agile Project Management Context Schema**

```sql
-- Products table (Aggregate Root)
CREATE TABLE agile_pm.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    vision TEXT NOT NULL,
    owner_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Backlog Items table (Aggregate Root)
CREATE TABLE agile_pm.backlog_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES agile_pm.products(id),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    story_points INTEGER,
    status VARCHAR(50) DEFAULT 'NEW',
    priority_order INTEGER NOT NULL,
    acceptance_criteria JSONB NOT NULL DEFAULT '[]',
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sprints table (Aggregate Root)
CREATE TABLE agile_pm.sprints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES agile_pm.products(id),
    name VARCHAR(255) NOT NULL,
    goal TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'PLANNED',
    capacity INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sprint Backlog Items (Association Entity)
CREATE TABLE agile_pm.sprint_backlog_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sprint_id UUID NOT NULL REFERENCES agile_pm.sprints(id),
    backlog_item_id UUID NOT NULL REFERENCES agile_pm.backlog_items(id),
    committed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    committed_by UUID NOT NULL,
    UNIQUE(sprint_id, backlog_item_id)
);

-- Domain Events table
CREATE TABLE agile_pm.domain_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB NOT NULL,
    version INTEGER NOT NULL,
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes
CREATE INDEX idx_backlog_items_product_id ON agile_pm.backlog_items(product_id);
CREATE INDEX idx_backlog_items_priority ON agile_pm.backlog_items(product_id, priority_order);
CREATE INDEX idx_sprint_backlog_items_sprint ON agile_pm.sprint_backlog_items(sprint_id);
CREATE INDEX idx_domain_events_aggregate ON agile_pm.domain_events(aggregate_id);
CREATE INDEX idx_domain_events_type ON agile_pm.domain_events(event_type);
CREATE INDEX idx_domain_events_occurred ON agile_pm.domain_events(occurred_at);

-- Initial data
INSERT INTO agile_pm.products (name, vision, owner_id) VALUES 
('DDD PoC Platform', 'Demonstrate Domain-Driven Design principles in a real-world agile project management context', '00000000-0000-0000-0000-000000000001');
```

**Collaboration Context Schema**

```sql
-- Users table (Aggregate Root)
CREATE TABLE collaboration.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100) NOT NULL,
    skills JSONB DEFAULT '[]',
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Discussions table (Aggregate Root)
CREATE TABLE collaboration.discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    context_type VARCHAR(50), -- 'backlog_item', 'sprint', 'product'
    context_id UUID, -- Reference to external aggregate
    created_by UUID NOT NULL REFERENCES collaboration.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Discussion Posts (Entity within Discussion Aggregate)
CREATE TABLE collaboration.discussion_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discussion_id UUID NOT NULL REFERENCES collaboration.discussions(id),
    content TEXT NOT NULL,
    author_id UUID NOT NULL REFERENCES collaboration.users(id),
    parent_post_id UUID REFERENCES collaboration.discussion_posts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_discussions_context ON collaboration.discussions(context_type, context_id);
CREATE INDEX idx_discussion_posts_discussion ON collaboration.discussion_posts(discussion_id);
CREATE INDEX idx_users_tenant ON collaboration.users(tenant_id);
```

**Event Store Schema**

```sql
-- Cross-context event store
CREATE TABLE event_store.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stream_id VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB NOT NULL,
    metadata JSONB DEFAULT '{}',
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(stream_id, version)
);

CREATE INDEX idx_events_stream ON event_store.events(stream_id);
CREATE INDEX idx_events_type ON event_store.events(event_type);
CREATE INDEX idx_events_created ON event_store.events(created_at);
```
