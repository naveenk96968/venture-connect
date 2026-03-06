import { useState, useEffect } from 'react';
import { Mail, Clock, ShieldCheck, Loader2, Send, CornerUpLeft, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Messages() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyBody, setReplyBody] = useState('');

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        if (user) {
            const fetchMessages = async () => {
                try {
                    // Fetch messages where the recipient is the logged in user
                    // Embed userId to get the sender details
                    const response = await fetch(`https://venture-connect-backend-1.onrender.com/messages?recipientId=${user.id}&_embed=user`);
                    if (response.ok) {
                        const data = await response.json();
                        setMessages(data.reverse()); // Newest first
                    }
                } catch (error) {
                    console.error('Failed to fetch messages:', error);
                } finally {
                    setIsFetching(false);
                }
            };
            fetchMessages();
        }
    }, [user]);

    const handleSendReply = async (e, originalMessage) => {
        e.preventDefault();
        if (!replyBody.trim()) return;

        const newMessage = {
            userId: user.id, // Current log in user (Innovator)
            recipientId: originalMessage.userId, // Sending back to original sender (Investor)
            subject: `Re: ${originalMessage.subject.replace('Re: ', '')}`,
            body: replyBody,
            timestamp: new Date().toISOString()
        };

        try {
            const response = await fetch('https://venture-connect-backend-1.onrender.com/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newMessage)
            });

            if (response.ok) {
                alert('Reply sent securely!');
                setReplyingTo(null);
                setReplyBody('');
            }
        } catch (error) {
            console.error('Error sending reply:', error);
        }
    };

    if (loading || isFetching) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <Loader2 className="animate-spin" size={48} color="var(--accent-gold)" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="container animate-fade-in" style={{ padding: '4rem 0' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                    <div>
                        <h2 className="serif" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Secure Inbox</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                            Direct communications and deal flow discussions.
                        </p>
                    </div>
                    <div style={{ background: 'rgba(212, 175, 55, 0.1)', padding: '0.5rem 1rem', borderRadius: '100px', border: '1px solid rgba(212, 175, 55, 0.3)', color: 'var(--accent-gold)', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShieldCheck size={16} /> End-to-End Encrypted Concept
                    </div>
                </div>

                {messages.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <Mail size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
                        <h3 className="serif" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Your inbox is empty</h3>
                        <p>No new inquiries or messages at this time.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {messages.map((msg, index) => (
                            <div key={msg.id} className="glass-panel" style={{ padding: '2rem', animation: `staggerFadeIn 0.5s ease-out ${index * 0.1}s forwards`, opacity: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--gradient-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111', fontWeight: 'bold' }}>
                                            {msg.user ? msg.user.name.charAt(0) : 'U'}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{msg.user ? msg.user.name : 'Unknown User'}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                                <Clock size={12} /> {new Date(msg.timestamp).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.75rem', borderRadius: '100px', border: '1px solid var(--border-medium)' }}>
                                        {msg.subject}
                                    </span>
                                </div>
                                <div style={{ color: 'var(--text-secondary)', lineHeight: '1.6', paddingLeft: '3.5rem' }}>
                                    {msg.body}
                                </div>
                                <div style={{ paddingLeft: '3.5rem', marginTop: '1.5rem' }}>
                                    {replyingTo === msg.id ? (
                                        <form onSubmit={(e) => handleSendReply(e, msg)} className="animate-fade-in" style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Replying to {msg.user ? msg.user.name : 'User'}</span>
                                                <button type="button" onClick={() => setReplyingTo(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                                    <X size={16} />
                                                </button>
                                            </div>
                                            <textarea
                                                className="input-field"
                                                style={{ width: '100%', minHeight: '100px', marginBottom: '1rem', resize: 'vertical', fontSize: '0.9rem' }}
                                                placeholder="Write your secure reply here..."
                                                value={replyBody}
                                                onChange={(e) => setReplyBody(e.target.value)}
                                                autoFocus
                                                required
                                            ></textarea>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                                                    Send Reply <Send size={14} style={{ marginLeft: '0.25rem' }} />
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <button
                                            onClick={() => setReplyingTo(msg.id)}
                                            className="btn btn-secondary"
                                            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                        >
                                            <CornerUpLeft size={14} /> Reply
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
