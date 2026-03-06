import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, AlertCircle } from 'lucide-react';

export default function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'innovator'
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Check if email already exists
            const checkRes = await fetch(`https://venture-connect-backend-1.onrender.com/users?email=${formData.email}`);
            const existing = await checkRes.json();

            if (existing.length > 0) {
                setError('Email is already registered');
                setIsLoading(false);
                return;
            }

            // Create new user
            const response = await fetch('https://venture-connect-backend-1.onrender.com/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                const user = await response.json();
                login({ id: user.id, name: user.name, email: user.email, role: user.role });

                // Redirect based on role
                if (user.role === 'innovator') navigate('/innovator');
                else navigate('/investor');
            } else {
                setError('Registration failed');
            }
        } catch {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '6rem 0', display: 'flex', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '3rem 2rem' }}>

                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Join VentureConnect</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Create an account to begin your journey</p>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <AlertCircle size={18} />
                        <span style={{ fontSize: '0.875rem' }}>{error}</span>
                    </div>
                )}

                <form onSubmit={handleRegister}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, role: 'innovator' })}
                            style={{
                                padding: '1rem',
                                border: '1px solid',
                                borderColor: formData.role === 'innovator' ? 'var(--accent-neon)' : 'var(--border-light)',
                                background: formData.role === 'innovator' ? 'var(--accent-glow)' : 'transparent',
                                borderRadius: 'var(--radius-md)',
                                color: 'white',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontWeight: formData.role === 'innovator' ? 600 : 400
                            }}
                        >
                            I'm an Innovator
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, role: 'investor' })}
                            style={{
                                padding: '1rem',
                                border: '1px solid',
                                borderColor: formData.role === 'investor' ? 'var(--accent-purple)' : 'var(--border-light)',
                                background: formData.role === 'investor' ? 'var(--accent-purple-glow)' : 'transparent',
                                borderRadius: 'var(--radius-md)',
                                color: 'white',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontWeight: formData.role === 'investor' ? 600 : 400
                            }}
                        >
                            I'm an Investor
                        </button>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Full Name or Company</label>
                        <input
                            type="text"
                            name="name"
                            className="input-field"
                            placeholder="e.g. Acme Corp"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            className="input-field"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group" style={{ marginBottom: '2rem' }}>
                        <label className="input-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={isLoading}>
                        {isLoading ? 'Creating Account...' : 'Create Account'} <UserPlus size={18} />
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}
