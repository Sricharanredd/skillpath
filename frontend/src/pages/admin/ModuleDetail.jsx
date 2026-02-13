import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { adminService, userService } from '../../services/api';
import { ArrowLeft, Plus, Edit, Trash, Save, X, GripVertical, Layers, ArrowRight } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import PageLayout from '../../components/PageLayout';
import GlassCard from '../../components/GlassCard';
import NeonButton from '../../components/NeonButton';

// --- Sortable Topic Component ---
const SortableTopic = ({ topic, onEdit, onDelete, onBuilder }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: topic.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} className="mb-3">
            <GlassCard className="flex items-center justify-between p-4 border-white/5 hover:border-white/20 transition-colors group">
                <div className="flex items-center flex-1 overflow-hidden">
                    <button {...listeners} className="cursor-grab active:cursor-grabbing mr-4 p-2 hover:bg-white/5 rounded-lg transition-colors shrink-0">
                        <GripVertical className="h-5 w-5 text-gray-500" />
                    </button>
                    <div className="mr-4 shrink-0 p-2 bg-white/5 rounded-lg text-neon-blue">
                        <Layers className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-bold text-white truncate">{topic.title}</h4>
                        <p className="text-sm text-gray-400 truncate">{topic.description || "No description"}</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2 shrink-0 ml-4">
                     <button 
                        onClick={() => onBuilder(topic)} 
                        className="px-3 py-1.5 rounded-lg bg-neon-blue/10 text-neon-blue hover:bg-neon-blue/20 text-xs font-bold transition-colors mr-2 border border-neon-blue/20 flex items-center"
                    >
                        Content Builder <ArrowRight className="w-3 h-3 ml-1" />
                    </button>
                    <button onClick={() => onEdit(topic)} className="p-2 rounded-lg bg-white/5 hover:bg-neon-blue/20 text-gray-400 hover:text-neon-blue transition-colors">
                        <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => onDelete(topic.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash className="h-4 w-4" />
                    </button>
                </div>
            </GlassCard>
        </div>
    );
};

const AdminModuleDetail = () => {
    const { moduleId } = useParams();
    const navigate = useNavigate();
    
    // Data State
    const [moduleData, setModuleData] = useState(null);
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [currentTopic, setCurrentTopic] = useState({ title: '', description: '', slug: '' });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => {
        if (moduleId) fetchData();
    }, [moduleId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [moduleRes, topicsRes] = await Promise.all([
                 userService.getModule(moduleId), // Fetch module details
                 adminService.getTopics(moduleId)  // Fetch topics in module
            ]);
            setModuleData(moduleRes.data);
            setTopics(topicsRes.data);
        } catch (error) {
            console.error("Error fetching data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveTopic = async (e) => {
        e.preventDefault();
        try {
            // Auto generate slug if empty
            let payload = { ...currentTopic, module_id: parseInt(moduleId) };
            if (!payload.slug) {
                payload.slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            }

            if (modalMode === 'edit') {
                await adminService.updateTopic(currentTopic.id, payload);
            } else {
                await adminService.createTopic(moduleId, payload);
            }
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            console.error("Error saving topic", error);
            alert("Failed to save topic.");
        }
    };

    const handleDeleteTopic = async (id) => {
        if (!window.confirm("Delete this topic? All content inside it will be lost.")) return;
        try {
            await adminService.deleteTopic(id);
            fetchData();
        } catch (error) {
            console.error("Error deleting topic", error);
        }
    };

    const handleDragEnd = async (event) => {
        // Reordering logic if needed. 
        // Need to implement `reorderTopics` API endpoint later if strictly required.
        // For now just UI reorder.
        const { active, over } = event;
        if (active.id !== over.id) {
            setTopics((items) => {
                const oldIndex = items.findIndex((i) => i.id === active.id);
                const newIndex = items.findIndex((i) => i.id === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
            // TODO: Call API to save order
        }
    };

    const openModal = (topic = null) => {
        setModalMode(topic ? 'edit' : 'create');
        if (topic) {
            setCurrentTopic(topic);
        } else {
            setCurrentTopic({ title: '', description: '', slug: '' });
        }
        setIsModalOpen(true);
    };

    if (loading) return <div className="text-center py-10 text-white">Loading...</div>;

    return (
        <PageLayout>
             <div className="mb-8">
                <button onClick={() => navigate('/admin/roadmaps')} className="flex items-center text-gray-400 hover:text-white mb-4 transition-colors">
                    <ArrowLeft className="h-5 w-5 mr-1" /> Back to Roadmaps
                </button>
                <div className="flex justify-between items-end">
                    <div>
                        <div className="text-xs font-bold text-neon-blue uppercase tracking-wider mb-2">Module Management</div>
                        <h1 className="text-3xl font-display font-bold text-white mb-2">{moduleData?.title}</h1>
                        <p className="text-gray-400 max-w-2xl">{moduleData?.description}</p>
                    </div>
                    <NeonButton variant="primary" onClick={() => openModal()} className="flex items-center">
                        <Plus className="h-5 w-5 mr-2" /> New Topic
                    </NeonButton>
                </div>
            </div>

            <div className="space-y-4">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={topics.map(t => t.id)} strategy={verticalListSortingStrategy}>
                        {topics.map(topic => (
                            <SortableTopic 
                                key={topic.id} 
                                topic={topic} 
                                onEdit={openModal} 
                                onDelete={handleDeleteTopic}
                                onBuilder={(t) => navigate(`/admin/topics/${t.id}/builder`)}
                            />
                        ))}
                    </SortableContext>
                </DndContext>
                
                {topics.length === 0 && (
                    <div className="text-center py-16 text-gray-500 bg-white/5 rounded-xl border border-dashed border-white/10">
                        No topics in this module yet. <br/>
                        Click "New Topic" to start building the curriculum.
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <GlassCard className="max-w-md w-full relative border-neon-blue/30 shadow-2xl">
                         <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-2xl font-bold text-white mb-6">{modalMode === 'edit' ? 'Edit Topic' : 'New Topic'}</h2>
                        
                        <form onSubmit={handleSaveTopic} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                    value={currentTopic.title}
                                    onChange={(e) => setCurrentTopic({ ...currentTopic, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Slug (Optional)</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 font-mono text-sm"
                                    value={currentTopic.slug || ''}
                                    onChange={(e) => setCurrentTopic({ ...currentTopic, slug: e.target.value })}
                                    placeholder="auto-generated-slug"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                                <textarea
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 min-h-[100px]"
                                    value={currentTopic.description || ''}
                                    onChange={(e) => setCurrentTopic({ ...currentTopic, description: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end pt-4">
                                <NeonButton type="submit" variant="primary">
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Topic
                                </NeonButton>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}
        </PageLayout>
    );
};

export default AdminModuleDetail;
