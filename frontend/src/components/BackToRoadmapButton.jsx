import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft } from 'lucide-react';

/**
 * A reusable button ensuring safe navigation back to a Roadmap.
 * 
 * @param {string} roadmapId - The ID of the roadmap to navigate back to.
 * @param {string} [className] - Optional extra classes.
 * @param {string} [label="Back to Roadmap"] - Button text.
 * @param {boolean} [useChevron=false] - If true, uses ChevronLeft instead of ArrowLeft (default).
 */
const BackToRoadmapButton = ({ 
    roadmapId, 
    className = "", 
    label = "Back to Roadmap",
    useChevron = false
}) => {
    const navigate = useNavigate();
    const Icon = useChevron ? ChevronLeft : ArrowLeft;

    const handleBack = () => {
        if (roadmapId) {
            navigate(`/roadmaps/${roadmapId}`);
        } else {
            // Safety fallback
            console.warn("BackToRoadmapButton: No roadmapId provided, redirecting to /roadmaps");
            navigate('/roadmaps');
        }
    };

    return (
        <button 
            onClick={handleBack} 
            className={`flex items-center text-gray-400 hover:text-white transition-colors gap-2 ${className}`}
            aria-label={label}
        >
            <Icon className="h-5 w-5" />
            <span className="font-medium">{label}</span>
        </button>
    );
};

export default BackToRoadmapButton;
