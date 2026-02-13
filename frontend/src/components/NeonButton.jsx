import React from 'react';
import { motion } from 'framer-motion';

const NeonButton = ({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) => {
  const variants = {
    primary: 'bg-primary/10 border-primary/50 text-primary hover:bg-primary/20 hover:shadow-[0_0_20px_var(--accent-primary)]',
    secondary: 'bg-secondary/10 border-secondary/50 text-secondary hover:bg-secondary/20 hover:shadow-[0_0_20px_var(--accent-success)]',
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        relative px-6 py-3 rounded-lg font-semibold tracking-wide border 
        transition-all duration-300 backdrop-blur-sm
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${className}
      `}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
};

export default NeonButton;
