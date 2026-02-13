import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/api';
import { Plus, Edit, Trash, Map, Save, X, ArrowLeft } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import GlassCard from '../../components/GlassCard';
import NeonButton from '../../components/NeonButton';
import EditModuleModal from './EditModuleModal';

const ManageRoadmaps = () => {
    const [roadmaps, setRoadmaps] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Form State
    const [selectedRoadmap, setSelectedRoadmap] = useState(null); // The original roadmap being edited (or null for new)
    const [formData, setFormData] = useState({ 
        title: '', 
        slug: '', 
        description: '', 
        is_active: true 
    });

    const [modules, setModules] = useState([]);
    const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
    const [currentModuleId, setCurrentModuleId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoadmaps();
    }, []);

    // Sync form data when selectedRoadmap changes
    useEffect(() => {
        if (selectedRoadmap) {
            setFormData({
                title: selectedRoadmap.title || '',
                slug: selectedRoadmap.slug || '',
                description: selectedRoadmap.description || '',
                is_active: selectedRoadmap.is_active ?? true
            });
            fetchModules(selectedRoadmap.id);
        } else {
            // Reset for new roadmap
            setFormData({ 
                title: '', 
                slug: '', 
                description: '', 
                is_active: true 
            });
            setModules([]);
        }
    }, [selectedRoadmap, isModalOpen]);

    const fetchRoadmaps = async () => {
        try {
            const response = await adminService.getRoadmaps();
            setRoadmaps(response.data);
        } catch (error) {
            console.error("Error fetching roadmaps", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchModules = async (roadmapId) => {
        try {
            const res = await adminService.getModules(roadmapId);
            setModules(res.data);
        } catch (error) {
            console.error("Error fetching modules", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (selectedRoadmap) {
                await adminService.updateRoadmap(selectedRoadmap.id, formData);
            } else {
                await adminService.createRoadmap(formData);
            }
            setIsModalOpen(false);
            fetchRoadmaps();
        } catch (error) {
            console.error("Error saving roadmap", error);
            alert("Failed to save roadmap. check console.");
        }
    };

    const openCreateModal = () => {
        setSelectedRoadmap(null);
        setIsModalOpen(true);
    };

    const openEditModal = (roadmap) => {
        setSelectedRoadmap(roadmap);
        setIsModalOpen(true);
    };

    const openModuleModal = (module = null) => {
        setCurrentModuleId(module ? module.id : null);
        setIsModuleModalOpen(true);
    };

    const handleModuleSuccess = () => {
        if (selectedRoadmap) {
            fetchModules(selectedRoadmap.id);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this roadmap?")) {
            try {
                await adminService.deleteRoadmap(id);
                fetchRoadmaps();
            } catch (error) {
                console.error("Error deleting roadmap", error);
                alert("Failed to delete roadmap");
            }
        }
    };

    const handleDeleteModule = async (moduleId) => {
        if (!window.confirm("Delete this module?")) return;
        try {
            await adminService.deleteModule(moduleId);
            if (selectedRoadmap) fetchModules(selectedRoadmap.id);
        } catch (error) {
            console.error("Error deleting module", error);
        }
    };

    const handleMoveModule = async (moduleId, direction) => {
        const index = modules.findIndex(m => m.id === moduleId);
        if (index === -1) return;
        
        const newModules = [...modules];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        
        if (swapIndex >= 0 && swapIndex < newModules.length) {
            [newModules[index], newModules[swapIndex]] = [newModules[swapIndex], newModules[index]];
            setModules(newModules);

            try {
                await Promise.all([
                    adminService.updateModule(newModules[index].id, { order_index: index }),
                    adminService.updateModule(newModules[swapIndex].id, { order_index: swapIndex })
                ]);
                if (selectedRoadmap) fetchModules(selectedRoadmap.id);
            } catch (error) {
                console.error("Reorder failed", error);
                if (selectedRoadmap) fetchModules(selectedRoadmap.id);
            }
        }
    };

    return (
        <PageLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-display font-bold text-[var(--text)] flex items-center">
                    <Map className="w-8 h-8 mr-3 text-primary" />
                    Manage Roadmaps
                </h1>
                <NeonButton 
                    variant="primary" 
                    onClick={openCreateModal}
                    className="flex items-center"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    New Roadmap
                </NeonButton>
            </div>

            {loading ? (
                <div className="text-center py-10 text-[var(--muted)]">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {roadmaps.map((roadmap) => (
                        <GlassCard key={roadmap.id} className="flex items-center justify-between p-6 border-white/5 hover:border-black/5 dark:hover:border-white/20 transition-colors bg-[var(--surface)]">
                            <div>
                                <h3 className="text-xl font-bold text-[var(--text)]">{roadmap.title}</h3>
                                <p className="text-sm text-primary font-mono mt-1">/{roadmap.slug}</p>
                                <p className="text-[var(--muted)] text-sm mt-2 line-clamp-1">{roadmap.description}</p>
                            </div>
                            <div className="flex space-x-2">
                                <button onClick={() => openEditModal(roadmap)} className="p-2 rounded-lg bg-[var(--bg)] hover:bg-primary/20 text-[var(--muted)] hover:text-primary transition-colors">
                                    <Edit className="h-5 w-5" />
                                </button>
                                <button onClick={() => handleDelete(roadmap.id)} className="p-2 rounded-lg bg-[var(--bg)] hover:bg-red-500/20 text-[var(--muted)] hover:text-red-500 transition-colors">
                                    <Trash className="h-5 w-5" />
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                    {roadmaps.length === 0 && <div className="text-center text-[var(--muted)] py-10">No roadmaps found</div>}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-hidden">
                    <div className="max-h-[85vh] w-full max-w-2xl flex flex-col relative bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl">
                        
                        {/* HEADER - Sticky */}
                        <div className="sticky top-0 z-10 bg-[var(--surface)] p-6 border-b border-[var(--border)] flex justify-between items-center shrink-0 rounded-t-xl">
                            <div className="flex items-center gap-3">
                                {selectedRoadmap && (
                                     <button onClick={() => setIsModalOpen(false)} className="text-[var(--muted)] hover:text-[var(--text)] mr-2">
                                        <ArrowLeft className="w-5 h-5" />
                                     </button>
                                )}
                                <h2 className="text-2xl font-bold text-[var(--text)]">{selectedRoadmap ? 'Edit Roadmap' : 'New Roadmap'}</h2>
                            </div>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* BODY - Scrollable */}
                        <div className="overflow-y-auto p-6 pr-4 custom-scrollbar flex-1">
                            <form id="roadmap-form" onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--muted)] mb-1">Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 rounded-lg outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
                                        value={formData.title}
                                        onChange={(e) => {
                                            const title = e.target.value;
                                            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                                            // Only auto-generate slug if we are creating a new roadmap or if the slug hasn't been manually edited yet (simplification: just auto-gen for now if creating)
                                            setFormData(prev => ({ 
                                                ...prev, 
                                                title, 
                                                slug: !selectedRoadmap ? slug : prev.slug 
                                            }));
                                        }}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--muted)] mb-1">Slug</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 rounded-lg outline-none focus:ring-1 focus:ring-primary focus:border-primary font-mono text-sm transition-all"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--muted)] mb-1">Description</label>
                                    <textarea
                                        className="w-full px-4 py-2 rounded-lg outline-none focus:ring-1 focus:ring-primary focus:border-primary min-h-[100px] transition-all"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        className="w-4 h-4 rounded border-[var(--border)] text-primary focus:ring-primary bg-[var(--bg)]"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                    />
                                    <label htmlFor="is_active" className="ml-2 block text-sm font-medium text-[var(--text)]">
                                        Published (Visible to users)
                                    </label>
                                </div>
                            </form>

                            {/* Modules Section (Only when editing) */}
                            {selectedRoadmap && (
                                <div className="mt-8 pt-8 border-t border-[var(--border)]">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-xl font-bold text-[var(--text)]">Modules</h3>
                                        <button
                                            type="button"
                                            onClick={() => openModuleModal()}
                                            className="text-sm text-primary hover:text-primary/80 flex items-center"
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Add Module
                                        </button>
                                    </div>

                                    <div className="space-y-2">
                                        {modules.map((module, index) => (
                                            <div key={module.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] hover:border-primary/30 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center">
                                                        <span className="text-[var(--muted)] font-mono text-xs mr-3">#{index + 1}</span>
                                                        <span className="text-[var(--text)] text-sm font-medium">{module.title}</span>
                                                    </div>
                                                    <Link 
                                                        to={`/admin/modules/${module.id}`} 
                                                        className="text-xs px-3 py-1 bg-primary/10 text-primary rounded-full hover:bg-primary/20 transition-colors flex items-center border border-primary/20"
                                                    >
                                                        Manage Topics & Content
                                                    </Link>
                                                </div>
                                                <div className="flex space-x-2">
                                                    <button onClick={() => handleMoveModule(module.id, 'up')} disabled={index === 0} className="text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-30">↑</button>
                                                    <button onClick={() => handleMoveModule(module.id, 'down')} disabled={index === modules.length - 1} className="text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-30">↓</button>
                                                    <button onClick={() => openModuleModal(module)} className="text-[var(--muted)] hover:text-primary"><Edit className="w-4 h-4" /></button>
                                                    <button onClick={() => handleDeleteModule(module.id)} className="text-[var(--muted)] hover:text-red-500"><Trash className="w-4 h-4" /></button>
                                                </div>
                                            </div>
                                        ))}
                                        {modules.length === 0 && <p className="text-[var(--muted)] text-sm text-center py-4">No modules added yet.</p>}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* FOOTER - Sticky */}
                        <div className="sticky bottom-0 bg-[var(--surface)] border-t border-[var(--border)] p-6 flex justify-end space-x-3 shrink-0 rounded-b-xl z-10">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--bg)] transition-colors"
                            >
                                Cancel
                            </button>
                            <NeonButton
                                type="submit"
                                form="roadmap-form"
                                variant="primary"
                                className="px-6"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                Save Roadmap
                            </NeonButton>
                        </div>
                    </div>
                </div>
            )}

            {isModuleModalOpen && (
                <EditModuleModal
                    isOpen={isModuleModalOpen}
                    onClose={() => setIsModuleModalOpen(false)}
                    moduleId={currentModuleId}
                    roadmapId={selectedRoadmap?.id}
                    onSuccess={handleModuleSuccess}
                />
            )}
        </PageLayout>
    );
};

export default ManageRoadmaps;
