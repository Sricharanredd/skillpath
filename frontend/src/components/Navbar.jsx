import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { LogOut, User, Layout, Map, BookOpen, Shield, PenTool, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const NavLink = ({ to, icon: Icon, children }) => (
    <Link to={to} className="relative group">
      <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
        isActive(to) 
          ? 'bg-primary/10 text-primary' 
          : 'text-text-muted hover:text-text-primary hover:bg-[var(--text)]/5'
      }`}>
        {Icon && <Icon className={`w-4 h-4 ${isActive(to) ? 'text-primary' : 'text-text-muted group-hover:text-text-primary'}`} />}
        <span className="font-medium text-sm">{children}</span>
      </div>
      {isActive(to) && (
        <motion.div
          layoutId="navbar-indicator"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(37,99,235,0.5)]"
          initial={false}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      )}
    </Link>
  );

  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-xl transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg group-hover:shadow-primary/50 transition-shadow">
              <span className="text-white font-bold font-display text-xl">S</span>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-text-primary to-text-muted font-display">
              SkillPath
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-2">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-text-muted hover:text-primary hover:bg-primary/10 transition-colors mr-2"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <>
                {user.role === 'admin' ? (
                  <>
                    <NavLink to="/admin" icon={Shield}>Admin Dashboard</NavLink>
                    <NavLink to="/admin/builder" icon={PenTool}>Topic Builder</NavLink>
                    <NavLink to="/" icon={Layout}>User View</NavLink>
                  </>
                ) : (
                  <>
                    <NavLink to="/" icon={Layout}>Dashboard</NavLink>
                    {/* <NavLink to="/roadmaps" icon={Map}>Roadmaps</NavLink> */}
                  </>
                )}
                <div className="h-6 w-px bg-border mx-2" />
                <div className="flex items-center space-x-4 ml-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center text-primary">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-sm text-text-muted hidden lg:block">{user.email}</span>
                  </div>
                  <button 
                    onClick={logout}
                    className="p-2 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-text-muted hover:text-text-primary px-4 py-2 font-medium text-sm transition-colors">
                  Sign In
                </Link>
                <Link 
                  to="/signup" 
                  className="bg-primary/20 border border-primary/50 text-primary px-4 py-2 rounded-lg font-medium text-sm hover:bg-primary/30 transition-all hover:shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
