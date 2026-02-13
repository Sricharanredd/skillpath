import React from 'react';

const DifficultyBadge = ({ difficulty }) => {
    const getStyles = () => {
        switch (difficulty?.toLowerCase()) {
            case 'easy':
                return 'text-green-400 border-green-400/20 bg-green-400/10';
            case 'medium':
                return 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10';
            case 'hard':
                return 'text-red-400 border-red-400/20 bg-red-400/10';
            default:
                return 'text-gray-400 border-gray-400/20 bg-gray-400/10';
        }
    };

    return (
        <span className={`text-xs px-2 py-0.5 rounded border ${getStyles()} font-medium uppercase tracking-wide`}>
            {difficulty || 'Unknown'}
        </span>
    );
};

export default DifficultyBadge;
