import React from 'react';
import { motion } from 'framer-motion';

const ProgressBar = ({ percentage, showLabel = true, height = 'h-2' }) => {
    const getColor = () => {
        if (percentage >= 80) return 'from-green-500 to-emerald-400';
        if (percentage >= 60) return 'from-blue-500 to-cyan-400';
        if (percentage >= 40) return 'from-yellow-500 to-amber-400';
        return 'from-orange-500 to-red-400';
    };

    return (
        <div className="w-full">
            <div className={`w-full bg-dark-800/50 rounded-full overflow-hidden ${height} relative`}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`${height} bg-gradient-to-r ${getColor()} rounded-full shadow-lg`}
                    style={{ boxShadow: '0 0 10px rgba(34, 211, 238, 0.5)' }}
                />
            </div>
            {showLabel && (
                <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-gray-400">Progress</span>
                    <span className="text-xs font-bold text-neon-cyan">{percentage.toFixed(1)}%</span>
                </div>
            )}
        </div>
    );
};

export default ProgressBar;
