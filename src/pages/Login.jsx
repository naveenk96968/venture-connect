import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, AlertCircle } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Find user that matches email and password
            const response = await fetch(`https://venture-connect-backend-1.onrender.com/users?email=${email}&password=${password}`);
            const users = await response.json();

            if (users.length > 0) {
                const user = users[0];
                login({ id: user.id, name: user.name, email: user.email, role: user.role });

                // Redirect based on role
                if (user.role === 'innovator') navigate('/innovator');
                else navigate('/investor');
            } else {
                setError('Invalid email or password');
            }
        } catch {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '6rem 0', display: 'flex', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '3.5rem 2.5rem' }}>

                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <h2 className="serif" style={{ fontSize: '2.25rem', marginBottom: '0.5rem', color: 'var(--accent-gold)' }}>Welcome Back</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Sign in to elegant wealth management</p>
                    <div className="divider" style={{ margin: '1.5rem auto 1rem' }}></div>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <AlertCircle size={18} />
                        <span style={{ fontSize: '0.875rem' }}>{error}</span>
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <label className="input-label">Email Address</label>
                        <input
                            type="email"
                            className="input-field"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group" style={{ marginBottom: '2rem' }}>
                        <label className="input-label">Password</label>
                        <input
                            type="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isLoading}>
                        {isLoading ? 'Authenticating...' : 'Secure Sign In'} <LogIn size={18} />
                    </button>
                </form>

                <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Don't have an account? <Link to="/register" style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>Create one</Link>
                </div>

                {/* Helper for demo */}
                <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <div style={{ marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Demo Accounts</div>
                    <div style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-light)', marginBottom: '0.5rem' }}>Innovator: jane@tech.com / password123</div>
                    <div>Investor: alpha@vc.com / password123</div>
                </div>            </div>
        </div>
    );
}
