import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import NeonButton from '../components/NeonButton';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError('Invalid email or password');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 bg-background">
        
       {/* Animated Background Elements */}
      <motion.div 
        className="absolute bottom-10 left-10 w-72 h-72 bg-primary/10 rounded-full blur-[100px]"
        animate={{ x: [0, 30, 0], y: [0, -30, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute top-10 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-[120px]"
        animate={{ x: [0, -40, 0], y: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
        
      <GlassCard className="max-w-md w-full relative z-10 border-border" hoverEffect={true}>
        <div className="text-center mb-8">
            <motion.h2 
                className="text-4xl font-display font-bold text-text-primary mb-2 tracking-tight"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                Welcome Back
            </motion.h2>
            <motion.p 
                className="text-text-muted text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
            >
                Continue your learning streak.
            </motion.p>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          {error && (
            <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-500/10 border border-red-500/50 rounded-lg p-3"
            >
               <p className="text-sm text-red-200 text-center">{error}</p>
            </motion.div>
          )}
          
          <div className="space-y-4">
            <div className="relative group">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500 group-focus-within:text-neon-cyan transition-colors" />
              <input
                type="email"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative group">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500 group-focus-within:text-neon-cyan transition-colors" />
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg glass-input outline-none focus:bg-glass-black/80"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
             <NeonButton 
                type="submit" 
                variant="primary" 
                className="w-full" 
                disabled={loading}
            >
                {loading ? 'Signing in...' : 'Sign in'}
            </NeonButton>
          </div>
          
           <p className="mt-4 text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-neon-cyan hover:text-neon-cyan/80 transition-colors">
              Create one now
            </Link>
          </p>
        </form>
      </GlassCard>
    </div>
  );
};

export default Login;
