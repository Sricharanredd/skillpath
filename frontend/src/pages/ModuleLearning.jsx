import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userService } from '../services/api';
import { 
    ArrowLeft, ExternalLink, CheckCircle2, Circle, AlertCircle, 
    BookOpen, Video, Code, HelpCircle, ChevronDown, ChevronUp, Play 
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';
import ProgressBar from '../components/ProgressBar';
import DifficultyBadge from '../components/DifficultyBadge';
import { motion, AnimatePresence } from 'framer-motion';
import BackToRoadmapButton from '../components/BackToRoadmapButton';

// --- Helper Components ---

const SectionHeader = ({ title, icon: Icon, count, isOpen, toggle }) => (
    <button 
        onClick={toggle}
        className={`w-full flex items-center justify-between p-4 rounded-xl transition-all border border-white/5 ${isOpen ? 'bg-white/10 shadow-lg' : 'bg-white/5 hover:bg-white/10'}`}
    >
        <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${isOpen ? 'bg-neon-blue text-black' : 'bg-white/10 text-neon-blue'}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="text-left">
                <h2 className="text-lg font-bold text-white">{title}</h2>
                <p className="text-xs text-gray-400">{count} Items</p>
            </div>
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
    </button>
);

const ArticleItem = ({ article }) => {
    const [expanded, setExpanded] = useState(false);
    return (
        <GlassCard className="p-5 border-l-4 border-l-neon-pink">
            <div className="flex justify-between items-start cursor-pointer" onClick={() => setExpanded(!expanded)}>
                <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-neon-pink mt-1" />
                    <h3 className="text-lg font-bold text-white">{article.title}</h3>
                </div>
                <button className="text-neon-pink text-sm hover:underline">
                    {expanded ? 'Collapse' : 'Read Article'}
                </button>
            </div>
            <AnimatePresence>
                {expanded && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }} 
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-white/10"
                    >
                        <div className="prose prose-invert max-w-none text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                            {article.content}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </GlassCard>
    );
};

const VideoItem = ({ video }) => {
    const [playing, setPlaying] = useState(false);
    
    const getEmbedUrl = (url) => {
        try {
            const videoId = url.split('v=')[1]?.split('&')[0];
            return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
        } catch (e) {
            return url;
        }
    };

    return (
        <GlassCard className="overflow-hidden p-0">
            {!playing ? (
                <div className="flex items-center justify-between p-5 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setPlaying(true)}>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500/20 rounded-full text-red-500">
                            <Video className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{video.title}</h3>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-red-600 rounded-lg text-white hover:bg-red-700 transition-colors">
                        <Play className="w-4 h-4 fill-white" /> Watch
                    </button>
                </div>
            ) : (
                <div className="relative pt-[56.25%] bg-black">
                    <iframe
                        src={getEmbedUrl(video.youtube_url)}
                        title={video.title}
                        className="absolute top-0 left-0 w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                    <button 
                        onClick={() => setPlaying(false)}
                        className="absolute top-2 right-2 bg-black/80 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                    >
                        <ChevronUp className="w-4 h-4" />
                    </button>
                </div>
            )}
        </GlassCard>
    );
};

const InterviewItem = ({ item }) => {
    const [showAnswer, setShowAnswer] = useState(false);
    return (
        <GlassCard className="p-0 overflow-hidden">
            <button 
                onClick={() => setShowAnswer(!showAnswer)}
                className="w-full flex items-start justify-between text-left p-5 hover:bg-white/5 transition-colors"
            >
                <div className="flex gap-3">
                    <HelpCircle className="w-5 h-5 text-neon-violet shrink-0 mt-0.5" />
                    <span className="font-bold text-white text-lg">{item.question}</span>
                </div>
                <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${showAnswer ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {showAnswer && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }} 
                        exit={{ opacity: 0, height: 0 }}
                        className="px-5 pb-5 pt-0"
                    >
                        <div className="p-4 bg-white/5 rounded-lg border border-white/5 text-gray-300 leading-relaxed whitespace-pre-wrap">
                            <div className="text-xs text-neon-violet font-bold mb-2 uppercase tracking-wider">Answer</div>
                            {item.answer}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </GlassCard>
    );
};

// --- Main Page Component ---

const ModuleLearning = () => {
    const { moduleId } = useParams();
    const [moduleData, setModuleData] = useState(null);
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Section Visibility States
    const [openSections, setOpenSections] = useState({
        articles: true,
        videos: true,
        problems: true,
        interview: false
    });

    useEffect(() => {
        fetchData();
    }, [moduleId]);

    const fetchData = async () => {
        try {
            const [contentRes, progressRes] = await Promise.all([
                userService.getModuleContent(moduleId),
                userService.getModuleProgress(moduleId)
            ]);
            setModuleData(contentRes.data);
            setProgress(progressRes.data);
        } catch (error) {
            console.error("Error fetching data", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleProblemStatusChange = async (problemId, newStatus) => {
        try {
            await userService.updateProblemStatus(problemId, newStatus);
            // Optimistic update or shallow refetch could be better, but fetching progress is fast
            const progressRes = await userService.getModuleProgress(moduleId);
            setProgress(progressRes.data);
            
            // Also need to update the problem specific status in the list
            setModuleData(prev => ({
                ...prev,
                problems: prev.problems.map(p => 
                    p.id === problemId ? { ...p, user_status: newStatus } : p
                )
            }));
        } catch (error) {
            console.error("Error updating status", error);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SOLVED': return <CheckCircle2 className="h-5 w-5 text-green-400" />;
            case 'REVISE': return <AlertCircle className="h-5 w-5 text-yellow-400" />;
            default: return <Circle className="h-5 w-5 text-gray-500" />;
        }
    };

    if (loading) {
        return (
            <PageLayout>
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-cyan"></div>
                </div>
            </PageLayout>
        );
    }

    return (
        <PageLayout>
            <div className="mb-8">
                <BackToRoadmapButton 
                    roadmapId={moduleData?.roadmap_slug || moduleData?.roadmap_id} 
                    className="mb-4"
                />


                    <h1 className="text-3xl font-display font-bold text-white mb-4">{moduleData?.title}</h1>
                    <p className="text-gray-400 mb-6 max-w-2xl">{moduleData?.description}</p>
                    
                    <GlassCard className="p-6">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-gray-400 text-sm">Problem Solving Progress</span>
                            <span className="text-sm text-gray-400 font-mono">{progress?.solved_problems} / {progress?.total_problems}</span>
                        </div>
                        <ProgressBar percentage={progress?.progress_percentage || 0} />
                    </GlassCard>
                </div>

            <div className="space-y-6">
                
                {/* 1. Articles Section */}
                {moduleData?.articles?.length > 0 && (
                    <div className="space-y-2">
                        <SectionHeader 
                            title="Concepts & Guides" 
                            icon={BookOpen} 
                            count={moduleData.articles.length} 
                            isOpen={openSections.articles}
                            toggle={() => toggleSection('articles')}
                        />
                        <AnimatePresence>
                            {openSections.articles && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }} 
                                    animate={{ height: 'auto', opacity: 1 }} 
                                    exit={{ height: 0, opacity: 0 }}
                                    className="space-y-3 overflow-hidden"
                                >
                                    {moduleData.articles.map(article => (
                                        <ArticleItem key={article.id} article={article} />
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* 2. Videos Section */}
                {moduleData?.videos?.length > 0 && (
                    <div className="space-y-2">
                        <SectionHeader 
                            title="Video Resources" 
                            icon={Video} 
                            count={moduleData.videos.length} 
                            isOpen={openSections.videos}
                            toggle={() => toggleSection('videos')}
                        />
                        <AnimatePresence>
                            {openSections.videos && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }} 
                                    animate={{ height: 'auto', opacity: 1 }} 
                                    exit={{ height: 0, opacity: 0 }}
                                    className="space-y-3 overflow-hidden"
                                >
                                    {moduleData.videos.map(video => (
                                        <VideoItem key={video.id} video={video} />
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* 3. Problems Section */}
                <div className="space-y-2">
                    <SectionHeader 
                        title="Practice Problems" 
                        icon={Code} 
                        count={moduleData?.problems?.length || 0} 
                        isOpen={openSections.problems}
                        toggle={() => toggleSection('problems')}
                    />
                    <AnimatePresence>
                        {openSections.problems && (
                            <motion.div 
                                initial={{ height: 0, opacity: 0 }} 
                                animate={{ height: 'auto', opacity: 1 }} 
                                exit={{ height: 0, opacity: 0 }}
                                className="space-y-3 overflow-hidden"
                            >
                                {moduleData?.problems.map(problem => (
                                    <GlassCard key={problem.id} className="p-6 border-white/5 hover:border-white/10 transition-all">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-3">
                                                    {getStatusIcon(problem.user_status)}
                                                    <h3 className="text-xl font-bold text-white">{problem.title}</h3>
                                                    <DifficultyBadge difficulty={problem.difficulty} />
                                                </div>
                                                {problem.description && <p className="text-gray-400 text-sm mb-3">{problem.description}</p>}
                                                {problem.link && (
                                                    <a href={problem.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-neon-cyan hover:text-neon-blue transition-colors">
                                                        <ExternalLink className="h-4 w-4" /> Open Problem
                                                    </a>
                                                )}
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <label className="text-xs text-gray-400 mb-1">Status</label>
                                                <select
                                                    value={problem.user_status || 'NOT_STARTED'}
                                                    onChange={(e) => handleProblemStatusChange(problem.id, e.target.value)}
                                                    className="px-4 py-2 rounded-lg glass-input outline-none focus:bg-glass-black/80 bg-glass-black appearance-none cursor-pointer min-w-[140px] text-sm"
                                                >
                                                    <option value="NOT_STARTED" className="bg-dark-900 text-gray-400">Not Started</option>
                                                    <option value="SOLVED" className="bg-dark-900 text-green-400">Solved</option>
                                                    <option value="REVISE" className="bg-dark-900 text-yellow-400">Revise</option>
                                                </select>
                                            </div>
                                        </div>
                                    </GlassCard>
                                ))}
                                {moduleData?.problems.length === 0 && (
                                    <div className="text-center text-gray-500 py-10 bg-white/5 rounded-xl border border-dashed border-white/10">
                                        No problems added yet.
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* 4. Interview Questions Section */}
                {moduleData?.interview_questions?.length > 0 && (
                    <div className="space-y-2">
                        <SectionHeader 
                            title="Interview Prep" 
                            icon={HelpCircle} 
                            count={moduleData.interview_questions.length} 
                            isOpen={openSections.interview}
                            toggle={() => toggleSection('interview')}
                        />
                        <AnimatePresence>
                            {openSections.interview && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }} 
                                    animate={{ height: 'auto', opacity: 1 }} 
                                    exit={{ height: 0, opacity: 0 }}
                                    className="space-y-3 overflow-hidden"
                                >
                                    {moduleData.interview_questions.map(item => (
                                        <InterviewItem key={item.id} item={item} />
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

            </div>
        </PageLayout>
    );
};

export default ModuleLearning;

