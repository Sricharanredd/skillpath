import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, BarChart2, Star, Trophy, Activity, ArrowRight } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';
import NeonButton from '../components/NeonButton';
import { motion } from 'framer-motion';

const UserDashboard = () => {
    const { user } = useAuth();
    const [progress, setProgress] = useState([]);
    const [roadmaps, setRoadmaps] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [progRes, roadRes] = await Promise.all([
                    userService.getProgress(),
                    userService.getRoadmaps()
                ]);
                setProgress(progRes.data);
                setRoadmaps(roadRes.data);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const solvedCount = progress.filter(p => p.status === 'SOLVED').length;
    
    // Calculate real topics mastered
    // Calculate real topics mastered
    let topicsMastered = 0;
    roadmaps.forEach(roadmap => {
        if (roadmap.modules) {
            roadmap.modules.forEach(module => {
                if (module.topics) {
                    module.topics.forEach(topic => {
                        if (topic.problems && topic.problems.length > 0) {
                            const allSolved = topic.problems.every(problem => 
                                progress.some(p => p.problem_id === problem.id && p.status === 'SOLVED')
                            );
                            if (allSolved) topicsMastered++;
                        }
                    });
                }
            });
        }
    }); 

    const StatCard = ({ icon: Icon, label, value, color, delay }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
        >
            <GlassCard className="relative overflow-hidden group">
                {/* Background blob using color prop which is expected to be a class string like 'bg-primary/20' */}
                <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-20 group-hover:scale-110 transition-transform ${color.split(' ')[0]}`} />
                <div className="flex items-center justify-between relative z-10">
                    <div>
                        <p className="text-text-muted text-sm font-medium uppercase tracking-wider">{label}</p>
                        <h3 className="text-3xl font-bold text-text-primary mt-1 group-hover:text-primary transition-all">{value}</h3>
                    </div>
                    {/* Icon container */}
                    <div className={`p-3 rounded-xl bg-surface border border-border ${color.includes('secondary') ? 'text-secondary' : 'text-primary'}`}>
                        <Icon className="w-6 h-6" />
                    </div>
                </div>
            </GlassCard>
        </motion.div>
    );

    return (
        <PageLayout>
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <motion.h1 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-4xl font-display font-bold text-text-primary"
                    >
                        Hello, <span className="text-primary">{user?.email?.split('@')[0]}</span>
                    </motion.h1>
                    <p className="text-text-muted mt-2">Track your progress and continue learning.</p>
                </div>
                <NeonButton variant="primary" onClick={() => window.location.href='/roadmaps'}>
                    Resume Learning <ArrowRight className="ml-2 w-4 h-4" />
                </NeonButton>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-12">
                <StatCard 
                    icon={CheckCircle} 
                    label="Problems Solved" 
                    value={solvedCount} 
                    color="bg-primary/20 text-primary" 
                    delay={0.1} 
                />
                <StatCard 
                    icon={BookOpen} 
                    label="Topics Mastered" 
                    value={topicsMastered} 
                    color="bg-secondary/20 text-secondary" 
                    delay={0.2} 
                />
            </div>

            <div className="mb-8">
                <h2 className="text-2xl font-bold mb-6 font-display flex items-center text-text-primary">
                    <Map className="w-6 h-6 mr-3 text-secondary" /> 
                    Your Roadmaps
                </h2>
                
                {loading ? (
                    <div className="text-text-muted">Loading roadmaps...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {roadmaps.map((roadmap, index) => (
                            <Link key={roadmap.id} to={`/roadmaps/${roadmap.slug}`}>
                                <GlassCard hoverEffect={true} className="h-full flex flex-col justify-between group border-border hover:border-primary/30">
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 rounded-lg bg-primary/10 text-primary inline-flex">
                                                <BarChart2 className="w-5 h-5" />
                                            </div>
                                            {/* Dummy progress bar */}
                                            <div className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded">
                                                0% Complete
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-primary transition-colors">{roadmap.title}</h3>
                                        <p className="text-text-muted text-sm line-clamp-2">{roadmap.description || "Start your journey here."}</p>
                                    </div>
                                    
                                    <div className="mt-6 pt-4 border-t border-border flex items-center text-sm text-text-muted group-hover:text-text-primary transition-colors">
                                        Continue <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </GlassCard>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </PageLayout>
    );
};

// Start Icon helper
const Map = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
        <line x1="8" y1="2" x2="8" y2="18"></line>
        <line x1="16" y1="6" x2="16" y2="22"></line>
    </svg>
);

export default UserDashboard;
