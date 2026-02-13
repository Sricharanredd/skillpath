import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService, adminService } from '../services/api';
import { CheckCircle, PlayCircle, HelpCircle, Code, Trash, Layers, BookOpen, ChevronRight, AlertTriangle, FileText, Terminal, MessageSquare } from 'lucide-react';
import clsx from 'clsx';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import BlockRenderer from '../components/content/BlockRenderer';

// Tab Definitions
const TABS = [
    { id: 'concept', label: 'Concept', icon: FileText },
    { id: 'example', label: 'Examples', icon: Code },
    { id: 'practice', label: 'Practice', icon: Terminal },
    { id: 'mistake', label: 'Mistakes', icon: AlertTriangle },
    { id: 'interview', label: 'Interview', icon: MessageSquare },
];

const TopicDetail = () => {
    const { slug } = useParams();
    const { user } = useAuth();
    const [roadmap, setRoadmap] = useState(null);
    const [activeTopicId, setActiveTopicId] = useState(null);
    const [activeTab, setActiveTab] = useState('concept');
    const [progress, setProgress] = useState({}); // Problem progress
    const [topicProgress, setTopicProgress] = useState({}); // Block progress key: topicId, value: [blockIds]
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoadmap();
        fetchProgress();
    }, [slug]);

    useEffect(() => {
        if (activeTopicId) {
            fetchTopicProgress(activeTopicId);
            setActiveTab('concept'); // Reset tab on topic change
        }
    }, [activeTopicId]);

    const fetchRoadmap = async () => {
        try {
            const response = await userService.getRoadmap(slug);
            setRoadmap(response.data);
            if (response.data.topics.length > 0) {
                setActiveTopicId(response.data.topics[0].id);
            }
            
            if (user && user.role !== 'admin') {
                 userService.enrollRoadmap(response.data.id).catch(err => console.log("Enrollment check:", err));
            }
        } catch (error) {
            console.error("Error fetching roadmap", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProgress = async () => {
        try {
            const response = await userService.getProgress();
            const progressMap = {};
            response.data.forEach(p => {
                progressMap[p.problem_id] = p.status;
            });
            setProgress(progressMap);
        } catch (error) {
            console.error("Error fetching progress", error);
        }
    };

    const fetchTopicProgress = async (topicId) => {
        try {
            const response = await userService.getTopicProgress(topicId);
            setTopicProgress(prev => ({
                ...prev,
                [topicId]: response.data.completed_blocks_json || []
            }));
        } catch (error) {
             console.error("Error fetching topic progress", error);
        }
    };

    const handleStatusUpdate = async (problemId, currentStatus) => {
        const newStatus = currentStatus === 'SOLVED' ? 'NOT_STARTED' : 'SOLVED';
        setProgress(prev => ({ ...prev, [problemId]: newStatus }));
        
        try {
            await userService.updateProgress({ problem_id: problemId, status: newStatus });
        } catch (error) {
            console.error("Error updating progress", error);
            setProgress(prev => ({ ...prev, [problemId]: currentStatus }));
        }
    };

    const handleBlockComplete = async (topicId, blockId) => {
        const currentCompleted = topicProgress[topicId] || [];
        if (currentCompleted.includes(blockId)) return; // Already completed

        const newCompleted = [...currentCompleted, blockId];
        setTopicProgress(prev => ({
            ...prev,
            [topicId]: newCompleted
        }));

        try {
            await userService.updateTopicProgress(topicId, {
                topic_id: topicId,
                completed_blocks_json: newCompleted
            });
        } catch (error) {
            console.error("Error updating block progress", error);
             setTopicProgress(prev => ({
                ...prev,
                [topicId]: currentCompleted
            }));
        }
    };

    const handleDeleteProblem = async (problemId) => {
        if (window.confirm("Are you sure you want to delete this problem?")) {
            try {
                await adminService.deleteProblem(problemId);
                fetchRoadmap(); 
            } catch (error) {
                console.error("Error deleting problem", error);
                alert("Failed to delete problem");
            }
        }
    };

    // --- Tab Content Filtering Logic ---
    const getFilteredBlocks = (topic) => {
        if (!topic || !topic.blocks) return [];
        return topic.blocks.filter(block => {
            if (activeTab === 'concept') return block.type === 'concept';
            if (activeTab === 'example') return block.type === 'example';
            if (activeTab === 'practice') return block.type === 'practice' || block.type === 'challenge';
            if (activeTab === 'mistake') return block.type === 'mistake';
            if (activeTab === 'interview') return block.type === 'interview';
            return false;
        });
    };

    if (loading) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (!roadmap) return <div className="text-text-primary text-center p-10 bg-background min-h-screen">Roadmap not found</div>;

    const currentTopic = roadmap.topics.find(t => t.id === activeTopicId);
    const filteredBlocks = getFilteredBlocks(currentTopic);
    const completedBlocks = currentTopic ? (topicProgress[currentTopic.id] || []) : [];

    return (
        <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans">
            <Navbar />
            
            <div className="flex flex-1 h-[calc(100vh-64px)] relative overflow-hidden">
                
                {/* Left Sidebar (Module List) */}
                <div className="w-80 bg-surface border-r border-border overflow-y-auto z-10 hidden md:flex flex-col">
                    <div className="p-6 border-b border-border bg-surface sticky top-0 z-20">
                        <Link to="/" className="flex items-center gap-2 mb-4 text-text-muted hover:text-primary transition-colors text-xs font-bold uppercase tracking-wider">
                            <ChevronRight className="w-4 h-4 rotate-180" />
                            Back to All Roadmaps
                        </Link>
                        <h2 className="text-xl font-bold text-text-primary leading-tight mb-1">{roadmap.title}</h2>
                        <div className="flex items-center mt-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary mr-2"></span>
                            {roadmap.topics.length} MODULES
                        </div>
                    </div>
                    <ul className="flex-1 py-4 space-y-1 px-3">
                        {roadmap.topics.map((topic, index) => {
                            const isActive = activeTopicId === topic.id;
                            return (
                                <li key={topic.id}>
                                    <button
                                        onClick={() => setActiveTopicId(topic.id)}
                                        className={clsx(
                                            "w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-start group relative border border-transparent",
                                            isActive 
                                                ? "bg-primary/10 text-primary border-primary/20" 
                                                : "text-text-muted hover:bg-white/5 hover:text-text-primary"
                                        )}
                                    >
                                        <span className={clsx(
                                            "mr-3 mt-0.5 text-sm font-mono font-medium",
                                            isActive ? "text-primary" : "text-gray-600 group-hover:text-gray-500"
                                        )}>
                                            {(index + 1).toString().padStart(2, '0')}
                                        </span>
                                        <span className={clsx("text-sm font-medium leading-normal", isActive ? "font-semibold" : "")}>
                                            {topic.title}
                                        </span>
                                        {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-l-full" />}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col bg-background min-w-0">
                    {currentTopic && (
                        <>
                            {/* Topic Header & Tabs */}
                            <div className="bg-surface border-b border-border p-8 pb-0 pt-8 sticky top-0 z-30 shadow-sm">
                                <div className="max-w-4xl mx-auto">
                                    <div className="flex items-center gap-2 mb-2 text-primary font-bold text-xs tracking-widest uppercase">
                                        <span>Module {roadmap.topics.findIndex(t => t.id === currentTopic.id) + 1}</span>
                                    </div>
                                    <h1 className="text-3xl font-bold text-text-primary leading-tight mb-4">{currentTopic.title}</h1>
                                    {currentTopic.description && (
                                        <p className="text-text-muted leading-relaxed max-w-2xl mb-8 line-clamp-2 hover:line-clamp-none transition-all">
                                            {currentTopic.description}
                                        </p>
                                    )}

                                    {/* Tabs */}
                                    <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar -mb-[1px]">
                                        {TABS.map(tab => {
                                            const Icon = tab.icon;
                                            const isActive = activeTab === tab.id;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={clsx(
                                                        "px-5 py-3 rounded-t-lg flex items-center gap-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                                                        isActive 
                                                            ? "border-primary text-primary bg-background" 
                                                            : "border-transparent text-text-muted hover:text-text-primary hover:bg-white/5"
                                                    )}
                                                >
                                                    <Icon className="w-4 h-4" />
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Tab Content */}
                            <div className="flex-1 overflow-y-auto bg-background scroll-smooth custom-scrollbar p-8">
                                <div className="max-w-4xl mx-auto pb-20">
                                    <AnimatePresence mode='wait'>
                                        <motion.div
                                            key={`${currentTopic.id}-${activeTab}`}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ duration: 0.3, ease: "easeOut" }}
                                            className="space-y-8"
                                        >
                                            {/* Render Blocks */}
                                            {filteredBlocks.length > 0 ? (
                                                filteredBlocks.map((block) => (
                                                    <BlockRenderer 
                                                        key={block.id}
                                                        block={block} 
                                                        isCompleted={completedBlocks.includes(block.id)}
                                                        onComplete={() => handleBlockComplete(currentTopic.id, block.id)}
                                                    />
                                                ))
                                            ) : (
                                                <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
                                                    <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4 text-text-muted">
                                                        {React.createElement(TABS.find(t => t.id === activeTab)?.icon || FileText, { className: "w-8 h-8" })}
                                                    </div>
                                                    <h3 className="text-lg font-bold text-text-primary mb-2">No {TABS.find(t => t.id === activeTab)?.label} Content</h3>
                                                    <p className="text-text-muted">This module current doesn't have any content for this category.</p>
                                                </div>
                                            )}

                                                    {/* Fallback Legacy Content (Only on specific tabs) */}
                                            {activeTab === 'practice' && currentTopic.problems && currentTopic.problems.length > 0 && (
                                                <div className="mt-12 pt-10 border-t border-border">
                                                    <h3 className="text-xl font-bold text-text-primary mb-6 flex items-center gap-2">
                                                        <Code className="w-5 h-5 text-secondary" />
                                                        Legacy Practice Problems
                                                    </h3>
                                                    <div className="space-y-4">
                                                        {currentTopic.problems.filter(p => user?.role === 'admin' || p.is_active !== false).map(problem => {
                                                            const status = progress[problem.id] || 'NOT_STARTED';
                                                            const isSolved = status === 'SOLVED';
                                                            return (
                                                                <div key={problem.id} className={clsx("group p-4 rounded-xl border transition-all duration-200 flex items-center justify-between", isSolved ? "border-secondary/30 bg-secondary/10" : "bg-surface border-border hover:border-primary/50")}>
                                                                    <div className="flex items-center gap-4">
                                                                        <button onClick={() => handleStatusUpdate(problem.id, status)} className={clsx("w-6 h-6 rounded-full flex items-center justify-center border-2", isSolved ? "bg-secondary border-secondary text-white" : "border-text-muted text-transparent hover:border-secondary")}>
                                                                            <CheckCircle className="w-4 h-4" />
                                                                        </button>
                                                                        <a href={problem.link} target="_blank" rel="noopener noreferrer" className={clsx("font-semibold hover:underline", isSolved ? "text-text-muted" : "text-text-primary")}>{problem.title}</a>
                                                                    </div>
                                                                    {user?.role === 'admin' && ( <button onClick={() => handleDeleteProblem(problem.id)} className="p-2 text-text-muted hover:text-red-500"><Trash className="w-4 h-4" /></button> )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            {activeTab === 'interview' && currentTopic.interview_questions && (
                                                <div className="mt-12">
                                                     {/* Render legacy interview questions if any */}
                                                     {Array.isArray(currentTopic.interview_questions) && currentTopic.interview_questions.length > 0 && (
                                                         <div className="space-y-4">
                                                             <h3 className="text-xl font-bold text-text-primary mb-6">Legacy Interview Questions</h3>
                                                             {currentTopic.interview_questions.map((q, idx) => (
                                                                <div key={q.id || idx} className="bg-surface p-6 rounded-xl border border-border">
                                                                    <p className="font-bold text-text-primary mb-3 text-lg">{q.question}</p>
                                                                    <div className="bg-background p-4 rounded-lg text-text-muted font-mono text-sm border-l-2 border-primary">
                                                                        {q.answer}
                                                                    </div>
                                                                </div>
                                                             ))}
                                                         </div>
                                                     )}
                                                </div>
                                            )}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TopicDetail;
