import { useState, useEffect } from 'react';
import { Filter, Bookmark, MessageSquare, ExternalLink, Loader2, Lock, Send, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function InvestorDashboard() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    const [filter, setFilter] = useState('All');
    const [ideas, setIdeas] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [messageModal, setMessageModal] = useState({ show: false, idea: null });
    const [messageBody, setMessageBody] = useState('');

    // Auth protection
    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        } else if (!loading && user?.role !== 'investor') {
            navigate('/innovator');
        }
    }, [user, loading, navigate]);

    const handleViewDeck = async (idea) => {
        const newViews = (idea.views || 0) + 1;
        setIdeas(ideas.map(i => i.id === idea.id ? { ...i, views: newViews } : i));

        try {
            await fetch(`https://venture-connect-backend-1.onrender.com/ideas/${idea.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ views: newViews })
            });

            if (idea.pitchDeckBase64) {
                // Decode base64 and trigger download
                const link = document.createElement('a');
                link.href = idea.pitchDeckBase64;
                link.download = idea.pitchDeckName || `${idea.name}_PitchDeck.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                alert("No confidential Pitch Deck has been uploaded for this startup.");
            }
        } catch {
            console.error('Failed to record view');
        }
    };

    const handleSave = async (idea) => {
        const newSaves = (idea.saves || 0) + 1;
        setIdeas(ideas.map(i => i.id === idea.id ? { ...i, saves: newSaves } : i));

        try {
            await fetch(`https://venture-connect-backend-1.onrender.com/ideas/${idea.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ saves: newSaves })
            });
        } catch {
            console.error('Failed to record save');
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!messageBody.trim()) return;

        const newMessage = {
            userId: user.id,
            recipientId: messageModal.idea.userId,
            subject: `Regarding: ${messageModal.idea.name}`,
            body: messageBody,
            timestamp: new Date().toISOString()
        };

        try {
            const response = await fetch('https://venture-connect-backend-1.onrender.com/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newMessage)
            });

            if (response.ok) {
                alert('Secure message sent!');
                setMessageModal({ show: false, idea: null });
                setMessageBody('');
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    useEffect(() => {
        const fetchIdeas = async () => {
            if (!user) return;
            try {
                // Embed the user (innovator) details in JSON server v1
                const response = await fetch('https://venture-connect-backend-1.onrender.com/ideas?_embed=user');
                if (response.ok) {
                    const data = await response.json();
                    // Sort so newest appear first
                    setIdeas(data.reverse());
                }
            } catch (error) {
                console.error('Failed to fetch ideas:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchIdeas();
    }, [user]);

    const filteredIdeas = filter === 'All' ? ideas : ideas.filter(idea => idea.industry === filter);

    if (loading || (!user && !loading)) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <Loader2 className="animate-spin" size={48} color="var(--accent-neon)" />
            </div>
        );
    }

    return (
        <div className="container animate-fade-in delay-200" style={{ padding: '4rem 0' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
                <div>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Deal Flow</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                        Discover and connect with vetted early-stage startups.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="input-group" style={{ marginBottom: 0, flexDirection: 'row', alignItems: 'center', background: 'var(--bg-card)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                        <Filter size={18} color="var(--text-muted)" />
                        <select
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', marginLeft: '0.5rem', cursor: 'pointer' }}
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="All">All Industries</option>
                            <option value="GreenTech">GreenTech</option>
                            <option value="HealthTech">HealthTech</option>
                            <option value="EduTech">EduTech</option>
                            <option value="FinTech">FinTech</option>
                            <option value="AI">Artificial Intelligence</option>
                        </select>
                    </div>
                </div>
            </div>

            {isLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                    <Loader2 className="animate-spin" size={48} color="var(--accent-neon)" />
                </div>
            ) : filteredIdeas.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                    <p>No startups found in this category.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
                    {filteredIdeas.map((idea, index) => (
                        // Added staggering animation delay
                        <div key={idea.id} className="glass-panel" style={{
                            display: 'flex', flexDirection: 'column', height: '100%',
                            transition: 'transform var(--transition-fast)',
                            animation: `staggerFadeIn 0.5s ease-out ${index * 0.1}s forwards`,
                            opacity: 0,
                            transform: 'translateY(10px)'
                        }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>

                            <div style={{ padding: '2rem', flexGrow: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--accent-neon)', letterSpacing: '1px' }}>
                                            {idea.industry}
                                        </span>
                                        <h3 style={{ fontSize: '1.5rem', marginTop: '0.25rem' }}>{idea.name}</h3>

                                        {/* Display Founder Name from expanded JSON join if available */}
                                        {idea.user && (
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                by {idea.user.name}
                                            </div>
                                        )}
                                    </div>
                                    <button onClick={() => handleSave(idea)} className="btn-secondary" style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)' }} title="Save Pitch">
                                        <Bookmark size={18} />
                                    </button>
                                </div>

                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                                    {idea.description}
                                </p>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                    {idea.tags?.map(tag => (
                                        <span key={tag} style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', padding: '0.25rem 0.75rem', borderRadius: '100px' }}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem 2rem', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid var(--border-light)', borderBottomLeftRadius: 'var(--radius-lg)', borderBottomRightRadius: 'var(--radius-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Required Funding</div>
                                        <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{idea.ask}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stage</div>
                                        <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{idea.stage}</div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                    <button onClick={() => handleViewDeck(idea)} className="btn btn-outline" style={{ padding: '0.75rem' }}>
                                        Deck <ExternalLink size={16} />
                                    </button>
                                    <button onClick={() => setMessageModal({ show: true, idea })} className="btn btn-primary" style={{ padding: '0.75rem' }}>
                                        Message <MessageSquare size={16} />
                                    </button>
                                </div>
                                <a href={`tel:${idea.phone}`} style={{ display: 'block', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                                    Or call direct: {idea.phone}
                                </a>

                                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                    <Lock size={10} /> Secure Platform Verified
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}

            {messageModal.show && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem', margin: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--accent-gold)' }}>Contact Founder</h3>
                            <button onClick={() => setMessageModal({ show: false, idea: null })} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                            Send a secure, direct message to the founder of <strong>{messageModal.idea.name}</strong>.
                        </p>
                        <form onSubmit={handleSendMessage}>
                            <textarea
                                className="input-field"
                                style={{ width: '100%', minHeight: '150px', marginBottom: '1.5rem', resize: 'vertical' }}
                                placeholder="Hi, I'd like to learn more about your recent seed round..."
                                value={messageBody}
                                onChange={(e) => setMessageBody(e.target.value)}
                                required
                            ></textarea>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Send Securely <Send size={16} />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
