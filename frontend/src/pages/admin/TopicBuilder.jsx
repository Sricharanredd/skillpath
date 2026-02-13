import React, { useState, useEffect } from 'react';
import { adminService, userService } from '../../services/api';
import { Reorder } from 'framer-motion';
import { Plus, ArrowLeft, GripVertical, Edit2, Trash2, Save, Layers, BookOpen, FileText, Layout, ChevronRight, Home, Video, Code, HelpCircle, X, ExternalLink } from 'lucide-react';
import BlockEditor from '../../components/admin/BlockEditor';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import GlassCard from '../../components/GlassCard';
import NeonButton from '../../components/NeonButton';

const TopicBuilder = () => {
    const { topicId } = useParams();
    const navigate = useNavigate();

    // Data State
    const [topic, setTopic] = useState(null);
    const [content, setContent] = useState({ blocks: [], articles: [], videos: [], problems: [], interview_questions: [] });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('blocks');

    // Builder State (Blocks)
    const [editingBlock, setEditingBlock] = useState(null);
    const [isCreatingBlock, setIsCreatingBlock] = useState(false);

    // Modal State (Articles/Videos/Problems)
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [itemModalMode, setItemModalMode] = useState('create');
    const [currentItem, setCurrentItem] = useState(null);

    useEffect(() => {
        if (topicId) {
            fetchData();
        }
    }, [topicId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Topic Details and Content
            // We need topic details (title) and content.
            // userService.getTopicContent returns { topic: {...}, articles: [], ... } ?
            // Let's check user.py in backend. 
            // It returns { "id": topic.id, "title": ..., "blocks": [], "articles": [], ... }
            const response = await userService.getTopicContent(topicId);
            const data = response.data;
            setTopic({ id: data.id, title: data.title, description: data.description });
            setContent({
                blocks: data.blocks || [],
                articles: data.articles || [],
                videos: data.videos || [],
                problems: data.problems || [],
                interview_questions: data.interview_questions || []
            });
        } catch (error) {
            console.error("Error fetching topic content", error);
            // Handle error (redirect?)
        } finally {
            setLoading(false);
        }
    };

    // --- Block Handlers ---
    const handleAddBlock = (type) => {
        const newBlock = {
            topic_id: parseInt(topicId),
            type: type,
            title: `New ${type} Block`,
            content_json: {},
            order_index: content.blocks.length
        };
        setEditingBlock(newBlock);
        setIsCreatingBlock(true);
    };

    const handleSaveBlock = async (blockData) => {
        try {
            if (isCreatingBlock) {
                const response = await adminService.createTopicBlock(blockData);
                setContent(prev => ({ ...prev, blocks: [...prev.blocks, response.data] }));
            } else {
                const response = await adminService.updateTopicBlock(blockData.id, blockData);
                setContent(prev => ({ ...prev, blocks: prev.blocks.map(b => b.id === blockData.id ? response.data : b) }));
            }
            setEditingBlock(null);
            setIsCreatingBlock(false);
        } catch (error) {
            console.error("Error saving block", error);
            alert("Failed to save block");
        }
    };

    const handleDeleteBlock = async (id) => {
        if (!window.confirm("Delete this block?")) return;
        try {
            await adminService.deleteTopicBlock(id);
            setContent(prev => ({ ...prev, blocks: prev.blocks.filter(b => b.id !== id) }));
        } catch (error) {
            console.error("Error deleting block", error);
        }
    };

    const handleReorderBlocks = async (newOrder) => {
        setContent(prev => ({ ...prev, blocks: newOrder }));
        try {
             // Backend expects { items: [{id, order_index}] }
             // But checking API Step 269: `reorderTopicBlocks: (items) => api.put(..., { items })`
            const reorderItems = newOrder.map((b, index) => ({
                id: b.id,
                order_index: index
            }));
            await adminService.reorderTopicBlocks(reorderItems);
        } catch (error) {
            console.error("Error reordering blocks", error);
        }
    };

    // --- Item Handlers (Articles/Videos/Problems) ---
    const openItemModal = (item = null) => {
        setItemModalMode(item ? 'edit' : 'create');
        if (item) {
            setCurrentItem(item);
        } else {
             // Defaults based on tab
             switch (activeTab) {
                case 'articles': setCurrentItem({ title: '', content: '', is_published: true }); break;
                case 'videos': setCurrentItem({ title: '', youtube_url: '' }); break;
                case 'problems': setCurrentItem({ title: '', description: '', difficulty: 'medium', link: '', is_active: true }); break;
                case 'interview': setCurrentItem({ question: '', answer: '' }); break;
                default: break;
            }
        }
        setIsItemModalOpen(true);
    };

    const handleSaveItem = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...currentItem, topic_id: parseInt(topicId) };
            let response;
            
            // Map tab to API calls
            if (activeTab === 'articles') {
                if (itemModalMode === 'edit') response = await adminService.updateArticle(currentItem.id, payload);
                else response = await adminService.createArticle(topicId, payload);
            } else if (activeTab === 'videos') {
                 if (itemModalMode === 'edit') response = await adminService.updateVideo(currentItem.id, payload);
                else response = await adminService.createVideo(topicId, payload);
            } else if (activeTab === 'problems') {
                 if (itemModalMode === 'edit') response = await adminService.updateProblem(currentItem.id, payload);
                else response = await adminService.createProblemInTopic(topicId, payload); // Note: explicit topic create
            } else if (activeTab === 'interview') {
                 if (itemModalMode === 'edit') response = await adminService.updateInterviewQuestion(currentItem.id, payload);
                else response = await adminService.createInterviewQuestion(topicId, payload);
            }

            // Optimize: Just refetch or manually update state. Fetching is safer.
            fetchData();
            setIsItemModalOpen(false);
            setCurrentItem(null);
        } catch (error) {
            console.error("Error saving item", error);
            alert("Failed to save item");
        }
    };

    const handleDeleteItem = async (id) => {
        if (!window.confirm("Delete this item?")) return;
        try {
             if (activeTab === 'articles') await adminService.deleteArticle(id);
             else if (activeTab === 'videos') await adminService.deleteVideo(id);
             else if (activeTab === 'problems') await adminService.deleteProblem(id);
             else if (activeTab === 'interview') await adminService.deleteInterviewQuestion(id);
             fetchData();
        } catch (error) {
            console.error("Error deleting item", error);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-[var(--bg)] text-white">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    const currentList = activeTab === 'interview' ? content.interview_questions : content[activeTab];

    return (
        <div className="flex flex-col h-screen bg-[var(--bg)] text-[var(--text)] overflow-hidden font-sans">
             {/* HEADER */}
             <header className="h-16 flex items-center px-6 border-b border-[var(--border)] bg-[var(--surface)] sticky top-0 z-50 shrink-0 shadow-sm justify-between">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => topic?.module_id ? navigate(`/admin/modules/${topic.module_id}`) : navigate('/admin/roadmaps')} 
                        className="text-[var(--muted)] hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-white flex items-center gap-2">
                            <Layers className="w-5 h-5 text-primary" />
                            {topic?.title || 'Topic Builder'}
                        </h1>
                        <p className="text-xs text-[var(--muted)]">Content Builder</p>
                    </div>
                </div>
                <div>
                     <NeonButton variant="secondary" onClick={() => navigate('/admin/dashboard')}>
                        Exit to Dashboard
                     </NeonButton>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                 {/* SIDEBAR TABS */}
                 <div className="w-64 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col shrink-0 p-4 space-y-2">
                    <div className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider mb-2">Content Types</div>
                    {[
                        { id: 'blocks', icon: Layout, label: 'Learning Blocks' },
                        { id: 'articles', icon: FileText, label: 'Articles' },
                        { id: 'videos', icon: Video, label: 'Videos' },
                        { id: 'problems', icon: Code, label: 'Practice Problems' },
                        { id: 'interview', icon: HelpCircle, label: 'Interview Qs' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setEditingBlock(null); setIsCreatingBlock(false); }}
                            className={clsx(
                                "w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center gap-3",
                                activeTab === tab.id 
                                    ? "bg-primary/10 text-primary border border-primary/20" 
                                    : "text-[var(--muted)] hover:bg-white/5 hover:text-white border border-transparent"
                            )}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                            <span className="ml-auto bg-white/10 text-xs px-2 py-0.5 rounded-full text-[var(--muted)]">
                                {tab.id === 'blocks' ? content.blocks.length : (
                                    tab.id === 'interview' ? content.interview_questions.length : content[tab.id]?.length || 0
                                )}
                            </span>
                        </button>
                    ))}
                 </div>

                 {/* MAIN CONTENT AREA */}
                 <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[var(--bg-primary)]/50 relative">
                    
                    {/* --- BLOCKS TAB --- */}
                    {activeTab === 'blocks' && (
                        <div className="max-w-4xl mx-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-white">Learning Blocks</h2>
                                <div className="relative group">
                                     <NeonButton variant="primary" className="flex items-center gap-2">
                                        <Plus className="w-4 h-4" /> Add Block
                                     </NeonButton>
                                     <div className="absolute right-0 top-full mt-2 w-48 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-50">
                                         {['concept', 'example', 'challenge', 'mistake', 'practice', 'interview'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => handleAddBlock(type)}
                                                className="w-full text-left px-4 py-2 hover:bg-primary/10 text-sm text-[var(--muted)] hover:text-white capitalize transition-colors"
                                            >
                                                {type}
                                            </button>
                                         ))}
                                     </div>
                                </div>
                            </div>
                            
                            {editingBlock ? (
                                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-1 shadow-2xl">
                                    <BlockEditor 
                                        block={editingBlock} 
                                        onSave={handleSaveBlock} 
                                        onCancel={() => { setEditingBlock(null); setIsCreatingBlock(false); }} 
                                    />
                                </div>
                            ) : (
                                <Reorder.Group axis="y" values={content.blocks} onReorder={handleReorderBlocks} className="space-y-4">
                                    {content.blocks.length === 0 && (
                                        <div className="text-center py-16 border-2 border-dashed border-[var(--border)] rounded-xl text-[var(--muted)]">
                                            No blocks yet. Add one to start building the flow.
                                        </div>
                                    )}
                                    {content.blocks.map(block => (
                                        <Reorder.Item key={block.id} value={block}>
                                            <GlassCard className="p-4 flex items-center gap-4 cursor-grab active:cursor-grabbing hover:border-primary/50 group">
                                                <GripVertical className="w-5 h-5 text-[var(--muted)]" />
                                                <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center text-xs font-bold uppercase border border-white/10 text-[var(--muted)]">
                                                    {block.type[0]}
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-white">{block.title}</h3>
                                                    <span className="text-xs text-[var(--muted)] uppercase">{block.type}</span>
                                                </div>
                                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => setEditingBlock(block)} className="p-2 hover:bg-white/10 rounded-lg text-white"><Edit2 className="w-4 h-4"/></button>
                                                    <button onClick={() => handleDeleteBlock(block.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-500"><Trash2 className="w-4 h-4"/></button>
                                                </div>
                                            </GlassCard>
                                        </Reorder.Item>
                                    ))}
                                </Reorder.Group>
                            )}
                        </div>
                    )}

                    {/* --- OTHER TABS (Articles, Videos, etc.) --- */}
                    {activeTab !== 'blocks' && (
                        <div className="max-w-4xl mx-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-white capitalize">{activeTab === 'interview' ? 'Interview Questions' : activeTab}</h2>
                                <NeonButton variant="primary" onClick={() => openItemModal()} className="flex items-center gap-2">
                                    <Plus className="w-4 h-4" /> Add {activeTab === 'interview' ? 'Question' : 'Item'}
                                </NeonButton>
                            </div>

                            <div className="space-y-3">
                                {currentList && currentList.length > 0 ? currentList.map(item => (
                                    <GlassCard key={item.id} className="p-4 flex justify-between items-center group">
                                        <div className="truncate pr-4 flex-1">
                                            <h3 className="font-bold text-white truncate">{item.title || item.question}</h3>
                                            <p className="text-sm text-[var(--muted)] truncate">
                                                {item.description || item.answer || item.youtube_url || item.content?.substring(0, 50) || 'No details'}
                                            </p>
                                        </div>
                                         <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => openItemModal(item)} className="p-2 hover:bg-white/10 rounded-lg text-white"><Edit2 className="w-4 h-4"/></button>
                                            <button onClick={() => handleDeleteItem(item.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-500"><Trash2 className="w-4 h-4"/></button>
                                        </div>
                                    </GlassCard>
                                )) : (
                                    <div className="text-center py-16 border-2 border-dashed border-[var(--border)] rounded-xl text-[var(--muted)]">
                                        No items found.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                 </div>
            </div>

            {/* --- ITEM MODAL --- */}
            {isItemModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <GlassCard className="max-w-lg w-full relative border-primary/30 shadow-2xl">
                         <button onClick={() => setIsItemModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-2xl font-bold text-white mb-6 capitalize">
                            {itemModalMode} {activeTab === 'interview' ? 'Question' : activeTab.slice(0, -1)}
                        </h2>
                        
                        <form onSubmit={handleSaveItem} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">
                                    {activeTab === 'interview' ? 'Question' : 'Title'}
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                    value={currentItem.title || currentItem.question || ''}
                                    onChange={(e) => setCurrentItem({ ...currentItem, [activeTab === 'interview' ? 'question' : 'title']: e.target.value })}
                                />
                            </div>

                             {activeTab === 'articles' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Content (Markdown)</label>
                                    <textarea
                                        required
                                        className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 min-h-[150px] font-mono text-xs"
                                        value={currentItem.content || ''}
                                        onChange={(e) => setCurrentItem({ ...currentItem, content: e.target.value })}
                                    />
                                </div>
                            )}

                             {activeTab === 'videos' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">YouTube URL</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                        value={currentItem.youtube_url || ''}
                                        onChange={(e) => setCurrentItem({ ...currentItem, youtube_url: e.target.value })}
                                    />
                                </div>
                            )}

                             {activeTab === 'problems' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                                        <textarea
                                            className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                            value={currentItem.description || ''}
                                            onChange={(e) => setCurrentItem({ ...currentItem, description: e.target.value })}
                                        />
                                    </div>
                                     <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Difficulty</label>
                                        <select
                                            className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 bg-glass-black"
                                            value={currentItem.difficulty}
                                            onChange={(e) => setCurrentItem({ ...currentItem, difficulty: e.target.value })}
                                        >
                                            <option value="easy">Easy</option>
                                            <option value="medium">Medium</option>
                                            <option value="hard">Hard</option>
                                        </select>
                                    </div>
                                </>
                            )}

                             {activeTab === 'interview' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Answer</label>
                                    <textarea
                                        required
                                        className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 min-h-[100px]"
                                        value={currentItem.answer || ''}
                                        onChange={(e) => setCurrentItem({ ...currentItem, answer: e.target.value })}
                                    />
                                </div>
                            )}

                            <div className="flex justify-end pt-4">
                                <NeonButton type="submit" variant="primary">
                                    <Save className="w-4 h-4 mr-2" /> Save
                                </NeonButton>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}
        </div>
    );
};

export default TopicBuilder;
