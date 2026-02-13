import React, { useState, useEffect } from 'react';
import { adminService, userService } from '../../services/api';
import { X, Save, FileText } from 'lucide-react';
import NeonButton from '../../components/NeonButton';

const EditModuleModal = ({ isOpen, onClose, moduleId, roadmapId, onSuccess }) => {
    // --- State ---
    const [moduleData, setModuleData] = useState({ title: '', description: '' });
    const [loading, setLoading] = useState(false);

    // --- Effects ---
    useEffect(() => {
        if (isOpen) {
            if (moduleId) {
                fetchData();
            } else {
                setModuleData({ title: '', description: '' });
                setLoading(false);
            }
        }
    }, [isOpen, moduleId]);

    // --- Data Fetching ---
    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await userService.getModule(moduleId);
            const data = response.data;
            setModuleData({ title: data.title, description: data.description });
        } catch (error) {
            console.error("Error fetching module", error);
        } finally {
            setLoading(false);
        }
    };

    // --- Handlers ---
    const handleModuleUpdate = async (e) => {
        e.preventDefault();
        try {
            if (moduleId) {
                await adminService.updateModule(moduleId, { title: moduleData.title, description: moduleData.description });
            } else {
                if (!roadmapId) {
                    alert("Error: No roadmap selected for new module.");
                    return;
                }
                await adminService.createModule(roadmapId, { ...moduleData, roadmap_id: roadmapId });
            }
            if (onSuccess) onSuccess(); 
            onClose();
        } catch (error) {
            console.error("Error saving module", error);
            alert("Failed to save module.");
        }
    };
    
    // Check if we need to support Creation here.
    // Ideally, ManageRoadmaps should probably create a "Draft Module" or pass roadmapId.
    // I'll add `roadmapId` prop.

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
             <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="w-5 h-5" /></button>
                
                <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">
                    {moduleId ? 'Edit Module' : 'New Module'}
                </h2>

                <form onSubmit={handleModuleUpdate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[var(--text-muted)] mb-1">Title</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 rounded-lg outline-none focus:ring-1 focus:ring-primary border border-[var(--border-color)] bg-[var(--bg-primary)]/50 text-[var(--text-primary)]"
                            value={moduleData.title}
                            onChange={(e) => setModuleData({ ...moduleData, title: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[var(--text-muted)] mb-1">Description</label>
                        <textarea
                            className="w-full px-4 py-2 rounded-lg outline-none focus:ring-1 focus:ring-primary border border-[var(--border-color)] bg-[var(--bg-primary)]/50 text-[var(--text-primary)] min-h-[100px]"
                            value={moduleData.description || ''}
                            onChange={(e) => setModuleData({ ...moduleData, description: e.target.value })}
                        />
                    </div>
                    
                    <div className="flex justify-end pt-4">
                        <NeonButton type="submit" variant="primary">
                            <Save className="w-4 h-4 mr-2" />
                            {moduleId ? 'Update Module' : 'Create Module'}
                        </NeonButton>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditModuleModal;
