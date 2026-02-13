import React from 'react';
import { Link } from 'react-router-dom';
import { Layout, FileText, List, Users, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageLayout from '../components/PageLayout';
import GlassCard from '../components/GlassCard';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
    const { logout } = useAuth();

    const AdminCard = ({ to, icon: Icon, title, desc, color, delay }) => (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay }}
        >
            <Link to={to}>
                <GlassCard hoverEffect={true} className="h-full flex flex-col items-center text-center p-8 group border-border hover:border-primary/30">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 group-hover:rotate-3 ${color} bg-opacity-20`}>
                        <Icon className={`w-8 h-8 ${color.replace('bg-', 'text-').split(' ')[0]}`} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-primary transition-colors">{title}</h3>
                    <p className="text-text-muted text-sm">{desc}</p>
                </GlassCard>
            </Link>
        </motion.div>
    );

    return (
        <PageLayout>
            <div className="flex justify-between items-center mb-12">
                <div>
                     <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="inline-flex items-center px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-mono font-bold tracking-widest uppercase mb-2 border border-red-500/20"
                    >
                        <Shield className="w-3 h-3 mr-2" />
                        Admin Access
                    </motion.div>
                    <h1 className="text-4xl font-display font-bold text-text-primary">System Control Center</h1>
                </div>
                {/* Logout is handled in Navbar, but adding a specific admin action here if needed */}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AdminCard 
                    to="/admin/roadmaps" 
                    icon={Layout} 
                    title="Manage Roadmaps" 
                    desc="Create, edit, and structure learning paths." 
                    color="bg-neon-blue"
                    delay={0.1}
                />
                
                <AdminCard 
                    to="/admin/topics" 
                    icon={List} 
                    title="Topic Curator" 
                    desc="Manage topics, videos, and interview questions." 
                    color="bg-neon-violet"
                    delay={0.2}
                />

                <AdminCard 
                    to="/admin/problems" 
                    icon={FileText} 
                    title="Problem Database" 
                    desc="Add and organize practice challenges." 
                    color="bg-neon-pink"
                    delay={0.3}
                />
            </div>
        </PageLayout>
    );
};

export default AdminDashboard;
