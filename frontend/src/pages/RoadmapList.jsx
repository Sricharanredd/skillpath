import React, { useEffect, useState } from 'react';
import { userService } from '../services/api';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';
import { ArrowRight, Map, Compass } from 'lucide-react';
import { motion } from 'framer-motion';

const RoadmapList = () => {
    const [roadmaps, setRoadmaps] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRoadmaps = async () => {
            try {
                const response = await userService.getRoadmaps();
                setRoadmaps(response.data);
            } catch (error) {
                console.error("Error fetching roadmaps", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRoadmaps();
    }, []);

    return (
        <PageLayout>
            <div className="text-center mb-16 relative">
                 <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="inline-flex items-center justify-center p-3 mb-6 rounded-2xl bg-neon-cyan/10 text-neon-cyan ring-1 ring-neon-cyan/50 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                        <Compass className="w-6 h-6 mr-2" />
                        <span className="font-semibold tracking-wide uppercase text-sm">Explore Paths</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 text-white tracking-tight">
                        Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-blue">Trajectory</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Select a specialized learning path designed to take you from beginner to expert with industry-relevant skills.
                    </p>
                </motion.div>
                
                {/* Decorative line */}
                <div className="absolute left-1/2 -bottom-8 w-px h-16 bg-gradient-to-b from-neon-cyan/50 to-transparent transform -translate-x-1/2 opacity-50"></div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-cyan"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                     {roadmaps.map((roadmap, index) => (
                        <motion.div
                            key={roadmap.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Link to={`/roadmaps/${roadmap.slug}`}>
                                <GlassCard hoverEffect={true} className="h-full flex flex-col group border-white/5 hover:border-neon-cyan/40 transition-colors duration-300">
                                    <div className="mb-6 relative">
                                        <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/20 to-neon-blue/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                        <div className="w-16 h-16 rounded-2xl bg-dark-800 border border-white/10 flex items-center justify-center text-neon-cyan group-hover:scale-110 transition-transform duration-300 relative z-10 shadow-lg">
                                            <Map className="w-8 h-8" />
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-neon-cyan transition-colors">{roadmap.title}</h3>
                                    <div className="flex items-center text-xs font-mono text-neon-cyan/80 mb-4 bg-neon-cyan/5 px-2 py-1 rounded w-fit border border-neon-cyan/20">
                                        {roadmap.modules?.length || 0} Modules
                                    </div>
                                    <p className="text-gray-400 mb-8 line-clamp-3 leading-relaxed flex-grow">{roadmap.description || "Start your journey here."}</p>
                                    
                                    <div className="flex items-center text-sm font-bold text-neon-cyan uppercase tracking-wider">
                                        Start Learning 
                                        <div className="ml-2 w-8 h-8 rounded-full bg-neon-cyan/10 flex items-center justify-center group-hover:bg-neon-cyan group-hover:text-black transition-all duration-300">
                                            <ArrowRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </GlassCard>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            )}
        </PageLayout>
    );
};

export default RoadmapList;
