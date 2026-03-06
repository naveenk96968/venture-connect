import { useState, useEffect } from 'react';
import { UploadCloud, FileText, Send, Lock, Loader2, Plus, Edit2, Trash2, Eye, Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function InnovatorDashboard() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [ideas, setIdeas] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        industry: '',
        description: '',
        ask: '',
        stage: '',
        phone: '',
        tags: []
    });
    const [pitchDeck, setPitchDeck] = useState(null);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        } else if (!loading && user?.role !== 'innovator') {
            // redirect investors trying to access innovator dash
            navigate('/investor');
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        if (user) {
            const fetchMyIdeas = async () => {
                try {
                    const response = await fetch(`https://venture-connect-backend-1.onrender.com/ideas?userId=${user.id}`);
                    if (response.ok) {
                        const data = await response.json();
                        setIdeas(data.reverse());
                        if (data.length === 0) setShowForm(true);
                    }
                } catch (error) {
                    console.error('Failed to fetch ideas:', error);
                } finally {
                    setIsFetching(false);
                }
            };
            fetchMyIdeas();
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({ name: '', industry: '', description: '', ask: '', stage: '', phone: '', tags: [] });
        setPitchDeck(null);
    };

    const handleEdit = (idea) => {
        setFormData({
            name: idea.name,
            industry: idea.industry,
            description: idea.description,
            ask: idea.ask ? idea.ask.replace(/[^0-9]/g, '') : '',
            stage: idea.stage,
            phone: idea.phone || '',
            tags: idea.tags || []
        });
        setPitchDeck({ name: idea.pitchDeckName || 'Existing Deck.pdf' }); // Mock existing deck
        setEditingId(idea.id);
        setShowForm(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            const fileReader = new FileReader();
            fileReader.onload = () => {
                setPitchDeck({
                    name: file.name,
                    base64: fileReader.result
                });
            };
            fileReader.readAsDataURL(file);
        } else if (file) {
            alert("Please upload a PDF file.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to withdraw this pitch? This action cannot be undone.')) return;

        setIsDeleting(id);
        try {
            const response = await fetch(`https://venture-connect-backend-1.onrender.com/ideas/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                setIdeas(ideas.filter(idea => idea.id !== id));
                if (ideas.length === 1) setShowForm(true); // show form if empty
            } else {
                console.error('Failed to delete');
            }
        } catch (error) {
            console.error('Error deleting idea:', error);
        } finally {
            setIsDeleting(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const autoTags = formData.industry ? [formData.industry, 'Innovation', 'Startup'] : ['Startup'];

        const pitchData = {
            ...formData,
            ask: `$${parseInt(formData.ask).toLocaleString()}`,
            tags: autoTags,
            userId: user.id, // Tag with logged in user
            pitchDeckName: pitchDeck ? pitchDeck.name : null,
            pitchDeckBase64: pitchDeck ? pitchDeck.base64 : null
        };

        try {
            if (editingId) {
                const response = await fetch(`https://venture-connect-backend-1.onrender.com/ideas/${editingId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(pitchData),
                });
                if (response.ok) {
                    const savedIdea = await response.json();
                    setIdeas(ideas.map(i => i.id === editingId ? savedIdea : i));
                    resetForm();
                } else {
                    console.error('Failed to update idea');
                }
            } else {
                const newPitchData = { ...pitchData, views: 0, saves: 0 };
                const response = await fetch('https://venture-connect-backend-1.onrender.com/ideas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newPitchData),
                });

                if (response.ok) {
                    const savedIdea = await response.json();
                    setIdeas([savedIdea, ...ideas]);
                    resetForm();
                } else {
                    console.error('Failed to submit idea');
                }
            }
        } catch (error) {
            console.error('Error with idea submission:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || isFetching) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <Loader2 className="animate-spin" size={48} color="var(--accent-neon)" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="container animate-fade-in delay-100" style={{ padding: '4rem 0' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                    <div>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Your Innovations</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                            Manage your submitted pitches for the investor network.
                        </p>
                    </div>
                    {!showForm && (
                        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                            <Plus size={18} /> New Pitch
                        </button>
                    )}
                </div>

                {!showForm && ideas.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
                        {ideas.map((idea, index) => (
                            <div key={idea.id} className="glass-panel" style={{ padding: '2rem', animation: `staggerFadeIn 0.5s ease-out ${index * 0.1}s forwards`, opacity: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--accent-neon)', letterSpacing: '1px' }}>{idea.industry}</span>
                                        <h3 style={{ fontSize: '1.5rem', marginTop: '0.25rem', marginBottom: '0.5rem' }}>{idea.name}</h3>
                                        <p style={{ color: 'var(--text-secondary)' }}>{idea.description}</p>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-end' }}>
                                        <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(59, 130, 246, 0.3)', color: 'var(--accent-neon)', fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Lock size={14} /> Live on Feed
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => handleEdit(idea)} className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)' }} title="Edit Pitch">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(idea.id)} className="btn btn-outline" style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', borderColor: 'var(--border-medium)', color: 'var(--text-secondary)' }} disabled={isDeleting === idea.id} title="Withdraw Pitch">
                                                {isDeleting === idea.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} title="Investor Views">
                                        <Eye size={16} /> {idea.views || 0}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} title="Investor Bookmarks">
                                        <Bookmark size={16} /> {idea.saves || 0}
                                    </div>
                                </div>

                                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: '1rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Funding Ask</div>
                                        <div style={{ fontWeight: 600 }}>{idea.ask}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Stage</div>
                                        <div style={{ fontWeight: 600 }}>{idea.stage}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Contact</div>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{idea.phone}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showForm && (
                    <div className="animate-fade-in">
                        {ideas.length > 0 && (
                            <button className="btn btn-secondary" style={{ marginBottom: '2rem' }} onClick={resetForm}>
                                ← Back to My Pitches
                            </button>
                        )}

                        <form className="glass-panel" style={{ padding: '3rem' }} onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label className="input-label">Project Name</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field" placeholder="e.g. NextGen AI Solutions" required />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Industry / Category</label>
                                <select name="industry" value={formData.industry} onChange={handleChange} className="input-field" required style={{ appearance: 'none' }}>
                                    <option value="">Select an industry...</option>
                                    <option value="FinTech">FinTech</option>
                                    <option value="HealthTech">HealthTech</option>
                                    <option value="EduTech">EduTech</option>
                                    <option value="GreenTech">GreenTech</option>
                                    <option value="AI">Artificial Intelligence</option>
                                </select>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Short Pitch (Elevator Pitch)</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} className="input-field" rows="3" placeholder="Describe your idea in a few sentences..." required></textarea>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Funding Required ($)</label>
                                    <input type="number" name="ask" value={formData.ask} onChange={handleChange} className="input-field" placeholder="e.g. 500000" required />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Current Stage</label>
                                    <select name="stage" value={formData.stage} onChange={handleChange} className="input-field" required style={{ appearance: 'none' }}>
                                        <option value="">Select stage...</option>
                                        <option value="Idea Stage">Idea Stage</option>
                                        <option value="Prototype / MVP">Prototype / MVP</option>
                                        <option value="Pre-Revenue">Pre-Revenue</option>
                                        <option value="Early Revenue / Growth">Early Revenue / Growth</option>
                                    </select>
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Contact Phone Number</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input-field" placeholder="e.g. +1 (555) 123-4567" required />
                            </div>

                            <div className="input-group" style={{ marginTop: '1rem' }}>
                                <label className="input-label">Pitch Deck (PDF only)</label>
                                <div style={{ position: 'relative', border: '2px dashed var(--border-hover)', borderRadius: 'var(--radius-md)', padding: '2rem', textAlign: 'center', cursor: 'pointer', transition: 'all var(--transition-fast)' }} onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-neon)'} onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-hover)'}>
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={handleFileChange}
                                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                                    />
                                    {pitchDeck ? (
                                        <>
                                            <FileText size={32} color="var(--accent-neon)" style={{ margin: '0 auto 1rem' }} />
                                            <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{pitchDeck.name}</p>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Click or drag to replace</p>
                                        </>
                                    ) : (
                                        <>
                                            <UploadCloud size={32} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
                                            <p style={{ color: 'var(--text-secondary)' }}>Click to upload or drag & drop</p>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Max size 10MB</p>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}><FileText size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.25rem' }} /> All details are kept strictly confidential</span>
                                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? 'Saving...' : (editingId ? 'Update Pitch' : 'Submit Pitch')} <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
