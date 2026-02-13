import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { Plus, Edit, FileText, Save, X } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import GlassCard from '../../components/GlassCard';
import NeonButton from '../../components/NeonButton';

const ManageProblems = () => {
    const [problems, setProblems] = useState([]);
    const [topics, setTopics] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProblem, setCurrentProblem] = useState({ title: '', description: '', difficulty: 'medium', link: '', topic_id: '', is_active: true });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [topicsRes, problemsRes] = await Promise.all([
                adminService.getTopics(),
                adminService.getProblems()
            ]);
            setTopics(topicsRes.data);
            setProblems(problemsRes.data);
        } catch (error) {
            console.error("Error fetching data", error);
        } finally {
            setLoading(false);
        }
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...currentProblem, topic_id: parseInt(currentProblem.topic_id) };
            if (isEditing) {
                await adminService.updateProblem(currentProblem.id, payload);
            } else {
                await adminService.createProblem(payload);
            }
            setIsModalOpen(false);
            setCurrentProblem({ title: '', description: '', difficulty: 'medium', link: '', topic_id: '', is_active: true });
            setIsEditing(false);
            fetchData();
        } catch (error) {
            console.error("Error saving problem", error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this problem?")) {
            try {
                await adminService.deleteProblem(id);
                fetchData();
            } catch (error) {
                console.error("Error deleting problem", error);
            }
        }
    };

    const openEditModal = (problem) => {
        setCurrentProblem(problem);
        setIsEditing(true);
        setIsModalOpen(true);
    };
    
     return (
        <PageLayout>
             <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-display font-bold text-white flex items-center">
                    <FileText className="w-8 h-8 mr-3 text-neon-pink" />
                    Manage Problems
                </h1>
                <NeonButton 
                    variant="primary" 
                    onClick={() => { setCurrentProblem({ title: '', description: '', difficulty: 'medium', link: '', topic_id: topics[0]?.id || '', is_active: true }); setIsEditing(false); setIsModalOpen(true); }}
                    className="flex items-center"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    New Problem
                </NeonButton>
            </div>
            
            {loading ? (
                <div className="text-center py-10">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {problems.map((problem) => (
                        <GlassCard key={problem.id} className="flex items-center justify-between p-6 border-white/5 hover:border-white/20 transition-colors">
                            <div>
                                <h3 className="text-xl font-bold text-white flex items-center">
                                    {problem.title}
                                    {!problem.is_active && <span className="ml-2 text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded">Inactive</span>}
                                </h3>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className={`text-xs px-2 py-0.5 rounded border ${
                                        problem.difficulty === 'hard' ? 'text-red-400 border-red-400/20 bg-red-400/10' :
                                        problem.difficulty === 'medium' ? 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10' :
                                        'text-green-400 border-green-400/20 bg-green-400/10'
                                    }`}>
                                        {problem.difficulty}
                                    </span>
                                    <span className="text-gray-500 text-sm">•</span>
                                    <span className="text-gray-400 text-sm">
                                        Topic: {topics.find(t => t.id === problem.topic_id)?.title || 'Unknown'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                <button onClick={() => openEditModal(problem)} className="p-2 rounded-lg bg-white/5 hover:bg-neon-pink/20 text-gray-400 hover:text-neon-pink transition-colors">
                                    <Edit className="h-5 w-5" />
                                </button>
                                <button onClick={() => handleDelete(problem.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                    {problems.length === 0 && <div className="text-center text-gray-500 py-10">No problems found</div>}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <GlassCard className="max-w-lg w-full relative border-neon-pink/30 shadow-2xl shadow-neon-pink/10">
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-6 pr-8">{isEditing ? 'Edit Problem' : 'New Problem'}</h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Topic</label>
                                <select
                                    required
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 bg-glass-black appearance-none"
                                    value={currentProblem.topic_id}
                                    onChange={(e) => setCurrentProblem({ ...currentProblem, topic_id: e.target.value })}
                                >
                                    <option value="" disabled className="bg-dark-900 text-gray-500">Select a topic</option>
                                    {topics.map(t => (
                                        <option key={t.id} value={t.id} className="bg-dark-900 text-white">{t.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                    value={currentProblem.title}
                                    onChange={(e) => setCurrentProblem({ ...currentProblem, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Link</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                                    value={currentProblem.link || ''}
                                    onChange={(e) => setCurrentProblem({ ...currentProblem, link: e.target.value })}
                                    placeholder="https://leetcode.com/..."
                                />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Difficulty</label>
                                <select
                                    className="w-full px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 bg-glass-black appearance-none"
                                    value={currentProblem.difficulty}
                                    onChange={(e) => setCurrentProblem({ ...currentProblem, difficulty: e.target.value })}
                                >
                                    <option value="easy" className="bg-dark-900 text-green-400">Easy</option>
                                    <option value="medium" className="bg-dark-900 text-yellow-400">Medium</option>
                                    <option value="hard" className="bg-dark-900 text-red-400">Hard</option>
                                </select>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="is_active_problem"
                                    className="w-4 h-4 rounded border-gray-300 text-neon-blue focus:ring-neon-blue bg-glass-black"
                                    checked={currentProblem.is_active ?? true}
                                    onChange={(e) => setCurrentProblem({ ...currentProblem, is_active: e.target.checked })}
                                />
                                <label htmlFor="is_active_problem" className="ml-2 block text-sm font-medium text-gray-300">
                                    Published (Visible to users)
                                </label>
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
                                    Save Problem
                                </NeonButton>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}
        </PageLayout>
    );
};

export default ManageProblems;
