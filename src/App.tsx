import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';

// Agile PM Pages
import { ProductsPage } from './pages/agile-pm/ProductsPage';
import { ProductDetailPage } from './pages/agile-pm/ProductDetailPage';
import { BacklogPage } from './pages/agile-pm/BacklogPage';
import { SprintsPage } from './pages/agile-pm/SprintsPage';
import { SprintDetailPage } from './pages/agile-pm/SprintDetailPage';

// Collaboration Pages
import { UsersPage } from './pages/collaboration/UsersPage';
import { UserDetailPage } from './pages/collaboration/UserDetailPage';
import { DiscussionsPage } from './pages/collaboration/DiscussionsPage';
import { DiscussionDetailPage } from './pages/collaboration/DiscussionDetailPage';

// Billing Pages
import { SubscriptionsPage } from './pages/billing/SubscriptionsPage';
import { SubscriptionDetailPage } from './pages/billing/SubscriptionDetailPage';

// HR Pages
import { EmployeesPage } from './pages/hr/EmployeesPage';
import { EmployeeDetailPage } from './pages/hr/EmployeeDetailPage';

// Dashboard
import { DashboardPage } from './pages/DashboardPage';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Dashboard */}
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          
          {/* Agile PM Routes */}
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/products/:productId/backlog" element={<BacklogPage />} />
          <Route path="/sprints" element={<SprintsPage />} />
          <Route path="/sprints/:id" element={<SprintDetailPage />} />
          
          {/* Collaboration Routes */}
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />
          <Route path="/discussions" element={<DiscussionsPage />} />
          <Route path="/discussions/:id" element={<DiscussionDetailPage />} />
          
          {/* Billing Routes */}
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/subscriptions/:id" element={<SubscriptionDetailPage />} />
          
          {/* HR Routes */}
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          
          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;