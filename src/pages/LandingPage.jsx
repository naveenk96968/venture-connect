import { Link } from 'react-router-dom';
import { Rocket, ShieldCheck, Activity, ArrowRight, TrendingUp } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="landing-page animate-fade-in">
            {/* Hero Section */}
            <section style={{
                padding: '6rem 0',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Background elegant lighting */}
                <div style={{
                    position: 'absolute', top: '-10%', left: '10%',
                    width: '600px', height: '600px',
                    background: 'var(--accent-glow)',
                    filter: 'blur(150px)', borderRadius: '50%', zIndex: -1
                }} />
                <div style={{
                    position: 'absolute', bottom: '-20%', right: '0%',
                    width: '700px', height: '700px',
                    background: 'rgba(255,255,255,0.03)',
                    filter: 'blur(100px)', borderRadius: '50%', zIndex: -1
                }} />

                <div className="container">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1.5rem', borderRadius: '100px', marginBottom: '2.5rem', border: '1px solid var(--border-medium)', backdropFilter: 'blur(10px)' }}>
                        <span style={{ width: '6px', height: '6px', background: 'var(--accent-gold)', borderRadius: '50%', boxShadow: 'var(--shadow-glow)' }}></span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>Exclusive Deal Flow Network</span>
                    </div>

                    <h1 style={{ marginBottom: '2rem', maxWidth: '850px', margin: '0 auto 1.5rem' }}>
                        Where <span className="text-gradient">Visionaries</span> Meet the Capital to Build Tomorrow.
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 3rem', lineHeight: '1.6' }}>
                        A streamlined, transparent platform connecting early-stage ideas directly with potential investors. Skip the noise. Get funded.
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link to="/innovator" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                            Submit Your Idea <Rocket size={20} />
                        </Link>
                        <Link to="/investor" className="btn btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                            Discover Startups <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '6rem 0', position: 'relative', zIndex: 1 }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 className="serif" style={{ marginBottom: '1rem' }}>The Gold Standard of Connecting</h2>
                        <div className="divider" style={{ width: '100px', margin: '0 auto' }}></div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem' }}>

                        <div className="glass-panel" style={{ padding: '3rem 2.5rem', textAlign: 'center' }}>
                            <div style={{ margin: '0 auto 2rem', color: 'var(--accent-gold)' }}>
                                <ShieldCheck size={36} strokeWidth={1.5} />
                            </div>
                            <h3 className="serif" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Vetted & Secure</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7' }}>Every pitch deck and financial plan is securely hosted. Investors are strictly vetted to ensure the highest quality connections.</p>
                        </div>

                        <div className="glass-panel" style={{ padding: '3rem 2.5rem', textAlign: 'center' }}>
                            <div style={{ margin: '0 auto 2rem', color: 'var(--text-primary)' }}>
                                <TrendingUp size={36} strokeWidth={1.5} />
                            </div>
                            <h3 className="serif" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Structured Pitches</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7' }}>Our platform guides innovators to create standardized, elegant profiles that provide investors precisely the metrics they meticulously look for.</p>
                        </div>

                        <div className="glass-panel" style={{ padding: '3rem 2.5rem', textAlign: 'center' }}>
                            <div style={{ margin: '0 auto 2rem', color: 'var(--text-muted)' }}>
                                <Activity size={36} strokeWidth={1.5} />
                            </div>
                            <h3 className="serif" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Direct Engagement</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7' }}>Seamlessly access direct contact channels, request vital meetings, and navigate early-stage investing with unprecedented ease.</p>
                        </div>

                    </div>

                </div>
            </section>
        </div>
    );
}
