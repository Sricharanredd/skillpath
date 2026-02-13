import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import PageLayout from '../../components/PageLayout';
import NeonButton from '../../components/NeonButton';
import GlassCard from '../../components/GlassCard';
import { Link as LinkIcon, List, Plus, Edit, Trash, X, Save } from 'lucide-react';

const ManageTopics = () => {
    const [topics, setTopics] = useState([]);
    const [roadmaps, setRoadmaps] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [currentTopic, setCurrentTopic] = useState({ title: '', description: '', video_links: '', interview_questions: '' });
    const [assignmentData, setAssignmentData] = useState({ topic_id: '', roadmap_id: '', order_index: 0 });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [topicsRes, roadmapsRes] = await Promise.all([
                adminService.getTopics(),
                adminService.getRoadmaps()
            ]);
            setTopics(topicsRes.data);
            setRoadmaps(roadmapsRes.data);
        } catch (error) {
            console.error("Error fetching data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await adminService.updateTopic(currentTopic.id, currentTopic);
            } else {
                await adminService.createTopic(currentTopic);
            }
            setIsModalOpen(false);
            setCurrentTopic({ title: '', description: '', video_links: '', interview_questions: '' });
            setIsEditing(false);
            fetchData();
        } catch (error) {
            console.error("Error saving topic", error);
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
             await adminService.assignTopic(assignmentData.roadmap_id, assignmentData.topic_id, assignmentData.order_index);
             alert("Topic assigned successfully!");
             setIsAssignModalOpen(false);
        } catch (error) {
            console.error("Error assigning topic", error);
            alert("Failed to assign topic. It might already be assigned.");
        }
    };

    const openEditModal = (topic) => {
        setCurrentTopic(topic);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const openAssignModal = (topic) => {
        setAssignmentData({ topic_id: topic.id, roadmap_id: roadmaps[0]?.id || '', order_index: 0 });
        setIsAssignModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this topic?")) {
            try {
                await adminService.deleteTopic(id);
                fetchData();
            } catch (error) {
                console.error("Error deleting topic", error);
                alert("Failed to delete topic");
            }
        }
    };

    return (
         <PageLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-display font-bold text-white flex items-center">
                    <List className="w-8 h-8 mr-3 text-neon-violet" />
                    Manage Topics
                </h1>
                <NeonButton 
                    variant="primary" 
                    onClick={() => { setCurrentTopic({ title: '', description: '', video_links: '', interview_questions: '' }); setIsEditing(false); setIsModalOpen(true); }}
                    className="flex items-center"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    New Topic
                </NeonButton>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {topics.map((topic) => (
                        <GlassCard key={topic.id} className="flex items-center justify-between p-6 border-white/5 hover:border-white/20 transition-colors">
                            <div>
                                <h3 className="text-xl font-bold text-white">{topic.title}</h3>
                                <p className="text-gray-400 text-sm mt-2 line-clamp-1">{topic.description}</p>
                            </div>
                            <div className="flex space-x-2">
                                <button onClick={() => openAssignModal(topic)} className="p-2 rounded-lg bg-white/5 hover:bg-neon-cyan/20 text-gray-400 hover:text-neon-cyan transition-colors" title="Assign to Roadmap">
                                    <LinkIcon className="h-5 w-5" />
                                </button>
                                <button onClick={() => openEditModal(topic)} className="p-2 rounded-lg bg-white/5 hover:bg-neon-violet/20 text-gray-400 hover:text-neon-violet transition-colors">
                                    <Edit className="h-5 w-5" />
                                </button>
                                <button onClick={() => handleDelete(topic.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-colors">
                                    <Trash className="h-5 w-5" />
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                    {topics.length === 0 && <div className="text-center text-gray-500 py-10">No topics found</div>}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <GlassCard className="max-w-lg w-full relative border-neon-violet/30 shadow-2xl shadow-neon-violet/10">
                         <button 
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        
                        <h2 className="text-2xl font-bold text-white mb-6 pr-8">{isEditing ? 'Edit Topic' : 'New Topic'}</h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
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
                                <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                                <textarea
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 min-h-[80px]"
                                    value={currentTopic.description || ''}
                                    onChange={(e) => setCurrentTopic({ ...currentTopic, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Video Links (JSON/Text)</label>
                                <textarea
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 font-mono text-xs h-20"
                                    value={currentTopic.video_links || ''}
                                    onChange={(e) => setCurrentTopic({ ...currentTopic, video_links: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Interview Questions (JSON/Text)</label>
                                <textarea
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 font-mono text-xs h-20"
                                    value={currentTopic.interview_questions || ''}
                                    onChange={(e) => setCurrentTopic({ ...currentTopic, interview_questions: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-white/5">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <NeonButton
                                    type="submit"
                                    variant="primary"
                                    className="px-6"
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Topic
                                </NeonButton>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}

            {isAssignModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <GlassCard className="max-w-md w-full relative border-neon-cyan/30 shadow-2xl shadow-neon-cyan/10">
                         <button 
                            onClick={() => setIsAssignModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        
                        <h2 className="text-2xl font-bold text-white mb-6 pr-8">Assign to Roadmap</h2>
                        
                        <form onSubmit={handleAssign} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Select Roadmap</label>
                                <select
                                    required
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 bg-glass-black appearance-none"
                                    value={assignmentData.roadmap_id}
                                    onChange={(e) => setAssignmentData({ ...assignmentData, roadmap_id: e.target.value })}
                                >
                                    <option value="" disabled className="bg-dark-900 text-gray-500">Select a roadmap</option>
                                    {roadmaps.map(r => (
                                        <option key={r.id} value={r.id} className="bg-dark-900 text-white">{r.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Order Index</label>
                                <input
                                    type="number"
                                    required
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                    value={assignmentData.order_index}
                                    onChange={(e) => setAssignmentData({ ...assignmentData, order_index: parseInt(e.target.value) })}
                                />
                                <p className="text-xs text-gray-500 mt-1">Order in which the topic appears in the roadmap.</p>
                            </div>
                            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-white/5">
                                <button
                                    type="button"
                                    onClick={() => setIsAssignModalOpen(false)}
                                    className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <NeonButton
                                    type="submit"
                                    variant="primary"
                                    className="px-6"
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    Assign
                                </NeonButton>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}
        </PageLayout>
    );
};

export default ManageTopics;
