import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Lightbulb, LogOut, User, Mail } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import InnovatorDashboard from './pages/InnovatorDashboard';
import InvestorDashboard from './pages/InvestorDashboard';
import Messages from './pages/Messages';
import Login from './pages/Login';
import Register from './pages/Register';

function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-panel" style={{
      position: 'sticky', top: 0, zIndex: 50,
      borderBottom: '1px solid var(--border-medium)',
      borderLeft: 'none', borderRight: 'none', borderTop: 'none',
      borderRadius: 0,
      background: 'rgba(10, 10, 12, 0.8)',
      backdropFilter: 'blur(24px)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '5rem' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.25rem', fontWeight: 'bold', textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <img src="/logo.jpeg" alt="VentureConnect Logo" style={{ height: '52px', width: '52px', objectFit: 'contain', mixBlendMode: 'screen', filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.3))' }} />
          </div>
          <span className="serif text-gradient" style={{ letterSpacing: '0.05em' }}>VentureConnect</span>
        </Link>

        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          {user ? (
            <>
              <Link to="/messages" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: '1.5rem', textDecoration: 'none', transition: 'color var(--transition-fast)' }} onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-primary)'} onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
                <Mail size={16} /> Inbox
              </Link>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginRight: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={16} />
                <span>{user.name}</span>
                <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', textTransform: 'uppercase' }}>
                  {user.role}
                </span>
              </div>
              <Link to={user.role === 'innovator' ? '/innovator' : '/investor'} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderColor: 'transparent' }}>
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderColor: 'transparent' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <Navigation />

        {/* Main Content Area */}
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/innovator" element={<InnovatorDashboard />} />
            <Route path="/investor" element={<InvestorDashboard />} />
            <Route path="/messages" element={<Messages />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
