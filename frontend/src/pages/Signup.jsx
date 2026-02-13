import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, Mail, BookOpen, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import NeonButton from '../components/NeonButton';

const Signup = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    learningGoal: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { fullName, email, password, confirmPassword, learningGoal } = formData;

    if (!fullName || !email || !password || !confirmPassword || !learningGoal) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signup({ 
        email, 
        password, 
        full_name: fullName, 
        learning_goal: learningGoal,
        role: 'user' 
      });
      navigate('/login');
    } catch (err) {
      setError('Failed to create account. Email might be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 bg-background">
      {/* Animated Background Elements */}
      <motion.div 
        className="absolute top-10 left-10 w-72 h-72 bg-primary/10 rounded-full blur-[100px]"
        animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-[120px]"
        animate={{ x: [0, -50, 0], y: [0, -40, 0] }}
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
            Join <span className="text-primary text-glow">SkillPath</span>
          </motion.h2>
          <motion.p 
            className="text-text-muted text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Start your personalized learning journey today.
          </motion.p>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-red-500/10 border border-red-500/50 rounded-lg p-3"
            >
              <p className="text-sm text-red-500 text-center">{error}</p>
            </motion.div>
          )}

          <div className="space-y-4">
            <div className="relative group">
              <User className="absolute left-3 top-3 h-5 w-5 text-text-muted group-focus-within:text-primary transition-colors" />
              <input
                name="fullName"
                type="text"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg outline-none focus:bg-background/80 bg-background border border-border text-text-primary"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-text-muted group-focus-within:text-primary transition-colors" />
              <input
                name="email"
                type="email"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg outline-none focus:bg-background/80 bg-background border border-border text-text-primary"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-text-muted group-focus-within:text-primary transition-colors" />
              <input
                name="password"
                type="password"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg outline-none focus:bg-background/80 bg-background border border-border text-text-primary"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-text-muted group-focus-within:text-primary transition-colors" />
              <input
                name="confirmPassword"
                type="password"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg outline-none focus:bg-background/80 bg-background border border-border text-text-primary"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            <div className="relative group">
              <BookOpen className="absolute left-3 top-3 h-5 w-5 text-text-muted group-focus-within:text-primary transition-colors" />
              <select
                name="learningGoal"
                required
                className="w-full pl-10 pr-4 py-3 rounded-lg outline-none focus:bg-background/80 appearance-none cursor-pointer bg-background border border-border text-text-primary"
                value={formData.learningGoal}
                onChange={handleChange}
              >
                <option value="" disabled className="text-text-muted">Select Learning Goal</option>
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Data Analyst">Data Analyst</option>
                <option value="Data Scientist">Data Scientist</option>
              </select>
              <div className="absolute right-3 top-3 pointer-events-none text-text-muted">
                <ArrowRight className="h-4 w-4 rotate-90" />
              </div>
            </div>
            
            <p className="text-xs text-text-muted text-center italic">
              "We’ll use this to personalize your learning roadmap."
            </p>
          </div>

          <NeonButton 
            type="submit" 
            variant="primary" 
            className="w-full mt-2" 
            disabled={loading}
          >
            {loading ? 'Creating Access...' : 'Get Started'}
          </NeonButton>

          <p className="mt-4 text-center text-sm text-text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:text-primary/80 transition-colors">
              Sign in
            </Link>
          </p>
        </form>
      </GlassCard>
    </div>
  );
};

export default Signup;
