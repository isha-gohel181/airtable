import React, { memo } from 'react';
import { AuthProvider } from './context/AuthContext.jsx';
import Route, { Router } from './components/Router.jsx';
import LoginPage from './pages/LoginPage.jsx';
import OAuthCallbackPage from './pages/OAuthCallbackPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import FormViewerPage from './pages/FormViewerPage.jsx';
import ResponsesPage from './pages/ResponsesPage.jsx';

const App = memo(() => {
  return (
    <AuthProvider>
      <Router>
        <Route path="/login" component={LoginPage} exact />
        <Route path="/oauth/callback" component={OAuthCallbackPage} exact />
        <Route path="/dashboard" component={DashboardPage} exact />
        <Route path="/form" component={FormViewerPage} />
        <Route path="/responses" component={ResponsesPage} />
        <Route path="/" component={LoginPage} exact />
      </Router>
    </AuthProvider>
  );
});

App.displayName = 'App';

export default App;