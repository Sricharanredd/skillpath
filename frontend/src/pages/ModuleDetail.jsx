import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { ChevronRight, Layers, ArrowRight, BookOpen } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';
import BackToRoadmapButton from '../components/BackToRoadmapButton';

const ModuleDetail = () => {
    const { moduleId } = useParams();
    const navigate = useNavigate();
    const [moduleData, setModuleData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchModule();
    }, [moduleId]);

    const fetchModule = async () => {
        try {
            const response = await userService.getModule(moduleId);
            setModuleData(response.data);
            console.log("Module Data:", response.data);
        } catch (error) {
            console.error("Error fetching module", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (!moduleData) return <div className="text-white text-center p-10">Module not found</div>;

    return (
        <PageLayout>
            <div className="mb-8">
                <BackToRoadmapButton 
                    roadmapId={moduleData.roadmap_slug || moduleData.roadmap_id} 
                    className="mb-4"
                    useChevron={true} 
                />
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-neon-blue/10 rounded-lg text-neon-blue">
                        <Layers className="w-6 h-6" />
                    </div>
                    <h1 className="text-3xl font-display font-bold text-white">{moduleData.title}</h1>
                </div>
                <p className="text-gray-400 max-w-2xl ml-12">{moduleData.description}</p>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-bold text-white mb-4 border-b border-light-dark pb-2">Topics in this Module</h2>
                {moduleData.topics && moduleData.topics.length > 0 ? (
                    moduleData.topics.map((topic, index) => (
                        <GlassCard 
                            key={topic.id} 
                            className="p-5 hover:bg-white/5 transition-colors cursor-pointer group" 
                            onClick={() => {
                                const roadmapIdentifier = moduleData.roadmap_slug || moduleData.roadmap_id;
                                const url = `/roadmaps/${roadmapIdentifier}/modules/${moduleData.id}/topics/${topic.id}`;
                                console.log("Navigating to topic URL:", url);
                                console.log("Values:", { roadmapId: moduleData.roadmap_id, roadmapSlug: moduleData.roadmap_slug, moduleId: moduleData.id, topicId: topic.id });
                                navigate(url);
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-light-dark flex items-center justify-center text-gray-400 font-bold group-hover:bg-neon-pink group-hover:text-black transition-colors">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white group-hover:text-neon-pink transition-colors">{topic.title}</h3>
                                        <p className="text-sm text-gray-400">{topic.description || "Start learning this topic..."}</p>
                                    </div>
                                </div>
                                <ArrowRight className="w-5 h-5 text-gray-500 group-hover:text-neon-pink transition-colors opacity-0 group-hover:opacity-100" />
                            </div>
                        </GlassCard>
                    ))
                ) : (
                    <div className="text-center py-10 text-gray-500 border border-dashed border-gray-700 rounded-xl">
                        No topics yet.
                    </div>
                )}
            </div>
        </PageLayout>
    );
};

export default ModuleDetail;
