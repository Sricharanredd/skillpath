import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { 
    BookOpen, Code, AlertTriangle, HelpCircle, 
    CheckCircle2, Circle, ChevronLeft, Menu, X,
    Play, Video, Lightbulb, Trophy
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';
import DifficultyBadge from '../components/DifficultyBadge';
import { motion, AnimatePresence } from 'framer-motion';
import BackToRoadmapButton from '../components/BackToRoadmapButton';

// --- Icons Map ---
const STEP_ICONS = {
    concept: BookOpen,
    example: Lightbulb,
    practice: Code,
    mistake: AlertTriangle,
    interview: HelpCircle,
    video: Video
};

const STEP_COLORS = {
    concept: 'text-neon-blue',
    example: 'text-neon-purple',
    practice: 'text-neon-pink',
    mistake: 'text-red-500',
    interview: 'text-green-400',
    video: 'text-red-500'
};

const TopicLearning = () => {
    const { roadmapId, moduleId, topicId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [topic, setTopic] = useState(null);
    const [progress, setProgress] = useState({}); // Problem progress
    const [topicProgress, setTopicProgress] = useState([]); // Completed block IDs
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState('concept');
    const [sidebarOpen, setSidebarOpen] = useState(true); // Mobile handling

    console.log("TopicLearning mounted", { roadmapId, moduleId, topicId });

    // Content Refs for scrolling
    const sectionRefs = useRef({});

    useEffect(() => {
        if (!topicId) {
            setLoading(false);
            return;
        }
        fetchData();
    }, [topicId]);

    const fetchData = async () => {
        try {
            const [contentRes, progressRes, topicProgressRes] = await Promise.all([
                userService.getTopicContent(topicId),
                userService.getProgress(), // Global problem progress
                userService.getTopicProgress(topicId)
            ]);
            
            setTopic(contentRes.data);
            
            // Map problem progress
            const progressMap = {};
            progressRes.data.forEach(p => {
                progressMap[p.problem_id] = p.status;
            });
            setProgress(progressMap);

            // Topic Block Progress
            setTopicProgress(topicProgressRes.data.completed_blocks_json || []);

        } catch (error) {
            console.error("Error fetching topic data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleProblemStatusChange = async (problemId, newStatus) => {
        // Optimistic Update
        setProgress(prev => ({ ...prev, [problemId]: newStatus }));
        try {
            await userService.updateProblemStatus(problemId, newStatus);
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const scrollToSection = (sectionId) => {
        setActiveSection(sectionId);
        sectionRefs.current[sectionId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // On mobile, close sidebar after click
        if (window.innerWidth < 768) setSidebarOpen(false);
    };

    // --- Content Aggregation ---
    // We group content into logical "Steps"
    const sections = [
        { id: 'concept', title: 'Concepts', icon: BookOpen, content: [
            ...(topic?.articles || []).map(a => ({ ...a, type: 'article' })),
            ...(topic?.blocks?.filter(b => b.type === 'concept') || [])
        ]},
        { id: 'video', title: 'Video Tutorials', icon: Video, content: [
            ...(topic?.videos || []).map(v => ({ ...v, type: 'video' }))
        ]},
        { id: 'example', title: 'Examples', icon: Lightbulb, content: [
            ...(topic?.blocks?.filter(b => b.type === 'example') || [])
        ]},
        { id: 'practice', title: 'Practice & Challenges', icon: Code, content: [
            ...(topic?.problems || []).map(p => ({ ...p, type: 'problem' })),
            ...(topic?.blocks?.filter(b => ['practice', 'challenge'].includes(b.type)) || [])
        ]},
        { id: 'mistake', title: 'Common Mistakes', icon: AlertTriangle, content: [
             ...(topic?.blocks?.filter(b => b.type === 'mistake') || [])
        ]},
        { id: 'interview', title: 'Interview Prep', icon: HelpCircle, content: [
            ...(topic?.interview_questions || []).map(q => ({ ...q, type: 'interview_question' })),
             ...(topic?.blocks?.filter(b => b.type === 'interview') || [])
        ]}
    ].filter(s => s.content.length > 0);

    if (loading) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (!topic) return <div className="text-white p-10">Topic not found</div>;

    return (
        <div className="flex h-screen bg-background text-text-primary overflow-hidden font-sans">
            {/* --- Left Sidebar (Navigation) --- */}
            <motion.div 
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-surface border-r border-border flex-shrink-0 flex flex-col transition-all duration-300 relative z-20`}
            >
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <BackToRoadmapButton 
                        roadmapId={roadmapId} 
                        className="text-gray-400 hover:text-white flex items-center gap-1 text-sm font-bold"
                        label={moduleId ? 'Back to Module' : 'Back to Roadmap'}
                        useChevron={true}
                    />
                    <div className="text-xs font-mono text-neon-blue uppercase tracking-widest">
                        Topic Learning
                    </div>
                </div>
                
                <div className="p-4 overflow-y-auto flex-1 space-y-2">
                    <h2 className="text-xl font-bold text-white mb-4 leading-tight">{topic.title}</h2>
                    
                    <div className="space-y-1">
                        {sections.map(section => {
                            const Icon = section.icon;
                            const isActive = activeSection === section.id;
                            
                            // Calculate simple progress for section (if needed)
                            // For simplicity, just checking if section is "visited" (clicked)
                            
                            return (
                                <button
                                    key={section.id}
                                    onClick={() => scrollToSection(section.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all text-sm font-medium ${
                                        isActive 
                                            ? 'bg-neon-blue/10 text-neon-blue border border-neon-blue/20' 
                                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                    }`}
                                >
                                    <Icon className={`w-4 h-4 ${isActive ? 'text-neon-blue' : 'text-gray-500'}`} />
                                    {section.title}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </motion.div>

            {/* --- Main Content --- */}
            <div className="flex-1 flex flex-col min-w-0 relative">
                 {/* Mobile Header */}
                 <div className="md:hidden p-4 border-b border-white/10 flex items-center justify-between bg-surface">
                    <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-white">
                        {sidebarOpen ? <X /> : <Menu />}
                    </button>
                    <span className="font-bold text-white truncate">{topic.title}</span>
                </div>

                <div className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-8 relative">
                    <div className="max-w-4xl mx-auto space-y-12 pb-20">
                        {sections.map(section => (
                            <div key={section.id} ref={el => sectionRefs.current[section.id] = el} className="scroll-mt-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className={`p-2 rounded-lg bg-white/5 ${STEP_COLORS[section.id] || 'text-white'}`}>
                                        <section.icon className="w-6 h-6" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                                </div>

                                <div className="space-y-6">
                                    {section.content.map((item, idx) => (
                                        <div key={`${item.type}-${item.id || idx}`}>
                                            {/* Render based on Type */}
                                            {item.type === 'article' && (
                                                <GlassCard className="p-6">
                                                     <h3 className="text-xl font-bold text-white mb-4">{item.title}</h3>
                                                     <div className="prose prose-invert max-w-none text-gray-300">
                                                        {item.content}
                                                     </div>
                                                </GlassCard>
                                            )}
                                            
                                            {item.type === 'video' && (
                                                <GlassCard className="p-4">
                                                    <h3 className="text-lg font-bold text-white mb-3">{item.title}</h3>
                                                    <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
                                                        <iframe 
                                                            src={item.youtube_url.replace("watch?v=", "embed/")} 
                                                            className="w-full h-full" 
                                                            title={item.title}
                                                            allowFullScreen
                                                        />
                                                    </div>
                                                </GlassCard>
                                            )}

                                            {item.type === 'problem' && (
                                                <GlassCard className="p-6 border-l-4 border-l-neon-pink">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                             <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                                                 {item.title} <DifficultyBadge difficulty={item.difficulty} />
                                                             </h3>
                                                             <p className="text-gray-400 mb-4">{item.description}</p>
                                                             {item.link && (
                                                                 <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-neon-cyan hover:underline text-sm font-bold">
                                                                     Solve Problem &rarr;
                                                                 </a>
                                                             )}
                                                        </div>
                                                        <select
                                                            value={progress[item.id] || 'NOT_STARTED'}
                                                            onChange={(e) => handleProblemStatusChange(item.id, e.target.value)}
                                                            className="bg-black/30 border border-white/10 rounded-lg px-3 py-1 text-sm text-white outline-none focus:border-neon-blue"
                                                        >
                                                            <option value="NOT_STARTED">Not Started</option>
                                                            <option value="SOLVED">Solved</option>
                                                            <option value="REVISE">Revise</option>
                                                        </select>
                                                    </div>
                                                </GlassCard>
                                            )}

                                            {item.type === 'interview_question' && (
                                                 <GlassCard className="p-6">
                                                     <div className="font-bold text-white text-lg mb-3">Q: {item.question}</div>
                                                     <div className="bg-white/5 p-4 rounded-lg text-gray-300 font-mono text-sm border-l-2 border-green-500">
                                                         A: {item.answer}
                                                     </div>
                                                 </GlassCard>
                                            )}
                                            
                                            {/* Generic Block Rendering */}
                                            {['concept', 'example', 'mistake', 'challenge', 'practice', 'interview'].includes(item.type) && !item.question && !item.link && !item.content && (
                                                <GlassCard className={`p-6 border-l-4 ${item.type === 'mistake' ? 'border-l-red-500' : 'border-l-neon-blue'}`}>
                                                    <h3 className="text-lg font-bold text-white mb-2 capitalize">{item.title}</h3>
                                                     {/* JSON Content Rendering would go here - simplified for now */}
                                                    <pre className="text-xs text-gray-500 overflow-x-auto">
                                                        {JSON.stringify(item.content_json, null, 2)}
                                                    </pre>
                                                </GlassCard>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- Right Sidebar (Progress) --- */}
            <div className="w-72 bg-surface border-l border-border hidden xl:flex flex-col p-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6">Your Progress</h3>
                
                <div className="space-y-6">
                    <div className="bg-white/5 rounded-xl p-4 text-center">
                        <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">
                            {Object.values(progress).filter(s => s === 'SOLVED').length}
                        </div>
                        <div className="text-xs text-gray-500">Problems Solved</div>
                    </div>

                    <div className="space-y-3">
                         <h4 className="text-xs font-bold text-gray-500">Topic Checklist</h4>
                         {sections.map(section => (
                             <div key={section.id} className="flex items-center justify-between text-sm text-gray-400">
                                 <span>{section.title}</span>
                                 {/* Logic for section completion check needed - strict or loose? */}
                                 <Circle className="w-4 h-4" /> 
                             </div>
                         ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopicLearning;
