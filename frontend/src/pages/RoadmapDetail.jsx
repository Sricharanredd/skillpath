import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { ChevronRight, Layers, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';

const RoadmapDetail = () => {
    const { slug } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    console.log("RoadmapDetail mounted with slug:", slug);
    const [roadmap, setRoadmap] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoadmap();
    }, [slug]);

    const fetchRoadmap = async () => {
        try {
            const response = await userService.getRoadmap(slug);
            setRoadmap(response.data);
            
            if (user && user.role !== 'admin') {
                 userService.enrollRoadmap(response.data.id).catch(err => console.log("Enrollment check:", err));
            }
        } catch (error) {
            console.error("Error fetching roadmap", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (!roadmap) return <div className="text-white text-center p-10">Roadmap not found</div>;

    return (
        <PageLayout>
            <div className="mb-8">
                <Link to="/roadmaps" className="flex items-center text-gray-400 hover:text-white mb-4 transition-colors">
                    <ChevronRight className="h-5 w-5 mr-1 rotate-180" /> Back to Roadmaps
                </Link>
                <h1 className="text-4xl font-display font-bold text-white mb-2">{roadmap.title}</h1>
                <p className="text-gray-400 max-w-2xl">{roadmap.description}</p>
            </div>

            <div className="grid gap-6">
                {roadmap.modules.map((module, index) => (
                    <GlassCard key={module.id} className="p-6 hover:border-neon-blue/50 transition-all group">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs font-bold text-neon-blue uppercase tracking-wider mb-2">
                                    Module {index + 1}
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">{module.title}</h3>
                                <p className="text-gray-400 max-w-xl">{module.description}</p>
                            </div>
                            <button 
                                onClick={() => navigate(`/modules/${module.id}`)}
                                className="flex items-center gap-2 px-6 py-3 bg-white/5 rounded-xl text-white font-bold group-hover:bg-neon-blue group-hover:text-black transition-all"
                            >
                                Start Module <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </GlassCard>
                ))}
            </div>
            
            {roadmap.modules.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    No modules found for this roadmap.
                </div>
            )}
        </PageLayout>
    );
};

export default RoadmapDetail;
