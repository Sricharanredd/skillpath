import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ChevronDown, ChevronUp, Lightbulb, AlertTriangle, Play, HelpCircle, FileText, Code, Ban } from 'lucide-react';
import clsx from 'clsx';


// --- Shared Helper for Code Blocks ---
const CodeBlock = ({ code, language = 'python', label, className }) => {
    if (!code) return null;
    return (
        <div className={clsx("rounded-lg overflow-hidden border border-border bg-slate-950 mt-4", className)}>
            {label && (
                <div className="bg-white/5 px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-white/10 flex items-center justify-between">
                    <span>{label}</span>
                    <span className="text-[10px] text-gray-500 font-mono">{language}</span>
                </div>
            )}
            <pre className="p-5 overflow-x-auto text-sm font-mono text-gray-300 leading-relaxed bg-black/20">
                <code>{code}</code>
            </pre>
        </div>
    );
};

import ReactMarkdown from 'react-markdown';

// --- Concept Block ---
const ConceptBlock = ({ block }) => {
    const { text, code } = block.content_json;
    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-surface border-l-4 border-primary rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
        >
            <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-lg text-primary shrink-0">
                    <FileText className="w-6 h-6" />
                </div>
                <div className="flex-1">
                    <h3 className="text-2xl font-bold text-text-primary mb-4">{block.title}</h3>
                    <div className="prose prose-lg prose-invert text-text-muted max-w-none leading-relaxed">
                        <ReactMarkdown>{text}</ReactMarkdown>
                    </div>
                    <CodeBlock code={code} label="Example" />
                </div>
            </div>
        </motion.div>
    );
};

// --- Example Block ---
const ExampleBlock = ({ block }) => {
    const { before, after, explanation } = block.content_json;
    return (
        <div className="bg-background border border-border rounded-xl p-8">
             <div className="flex items-center gap-4 mb-6">
                <div className="p-2 bg-surface rounded-lg text-text-muted shrink-0 border border-border">
                    <Code className="w-5 h-5" />
                </div>
                <div>
                     <h3 className="text-xl font-bold text-text-primary">{block.title}</h3>
                     <p className="text-sm text-text-muted">Compare and learn</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <CodeBlock code={before} label="BEFORE" className="border-red-500/20 bg-red-950/30" />
                </div>
                <div>
                    <CodeBlock code={after} label="AFTER" className="border-green-500/20 bg-green-950/30" />
                </div>
            </div>
            
            <div className="mt-6 flex gap-4 items-start bg-surface p-5 rounded-lg border border-border shadow-sm">
                <Lightbulb className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <p className="text-text-muted italic text-sm leading-relaxed">{explanation}</p>
            </div>
        </div>
    );
};

// --- Challenge Block ---
const ChallengeBlock = ({ block, onComplete, isCompleted }) => {
    const { question, solution, hint } = block.content_json;
    const [showSolution, setShowSolution] = useState(isCompleted);
    const [showHint, setShowHint] = useState(false);

    const handleReveal = () => {
        setShowSolution(true);
        if (!isCompleted) onComplete();
    };

    return (
        <div className={clsx(
            "rounded-xl p-8 border-2 transition-all duration-300",
            isCompleted 
                ? "bg-secondary/5 border-secondary/20" 
                : "bg-surface border-accent/20 shadow-lg shadow-accent/5"
        )}>
            <div className="flex items-start gap-4">
                 <div className={clsx(
                     "p-2 rounded-lg shrink-0 mt-1",
                     isCompleted ? "bg-secondary/10 text-secondary" : "bg-accent/10 text-accent"
                 )}>
                    <HelpCircle className="w-6 h-6" />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-text-primary mb-3">{block.title}</h3>
                        {isCompleted && (
                            <span className="flex items-center text-xs font-bold text-secondary uppercase tracking-wider bg-secondary/10 px-3 py-1 rounded-full">
                                <CheckCircle className="w-3 h-3 mr-1" /> Solved
                            </span>
                        )}
                    </div>
                    
                    <div className="text-lg text-text-primary mb-6 font-medium leading-relaxed">
                        {question}
                    </div>

                    {hint && !showSolution && (
                        <div className="mb-6">
                            <button 
                                onClick={() => setShowHint(!showHint)}
                                className="text-xs font-semibold text-text-muted hover:text-primary flex items-center gap-1 transition-colors"
                            >
                                <Lightbulb className="w-3 h-3" />
                                {showHint ? 'Hide Hint' : 'Need a hint?'}
                            </button>
                            {showHint && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }} 
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-3 text-sm text-text-muted bg-accent/5 p-4 rounded-lg border border-accent/10"
                                >
                                    <span className="font-bold text-accent block mb-1">Hint:</span>
                                    {hint}
                                </motion.div>
                            )}
                        </div>
                    )}

                    {!showSolution ? (
                        <button 
                            onClick={handleReveal}
                            className="bg-primary hover:bg-blue-600 text-white font-bold py-2.5 px-6 rounded-lg text-sm shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                        >
                            Reveal Solution
                        </button>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-background border border-secondary/20 rounded-xl overflow-hidden shadow-sm"
                        >
                            <div className="bg-secondary/10 px-4 py-2 border-b border-secondary/10 flex items-center gap-2 text-secondary font-bold text-sm">
                                <CheckCircle className="w-4 h-4" />
                                Solution
                            </div>
                            <div className="p-5 text-text-muted whitespace-pre-line leading-relaxed font-mono text-sm">
                                {solution}
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Mistake Block ---
const MistakeBlock = ({ block }) => {
    const { mistake, correction, explanation } = block.content_json;
    return (
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-8">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-red-500/10 rounded-lg text-red-500 shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                </div>
                 <h3 className="text-xl font-bold text-text-primary">{block.title}</h3>
            </div>
            
            <div className="space-y-6">
                <div className="relative">
                    <div className="flex items-center justify-between mb-2">
                         <span className="text-xs font-bold text-red-500 uppercase tracking-wider flex items-center">
                            <XCircle className="w-3 h-3 mr-1" /> Common Mistake
                         </span>
                    </div>
                    <CodeBlock code={mistake} className="border-red-500/20 bg-red-950/30 mt-0" />
                </div>
                
                <div className="flex justify-center">
                    <ChevronDown className="w-6 h-6 text-text-muted" />
                </div>

                <div className="relative">
                     <div className="flex items-center justify-between mb-2">
                         <span className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" /> Best Practice
                         </span>
                    </div>
                    <CodeBlock code={correction} className="border-secondary/20 bg-green-950/30 mt-0" />
                </div>

                <div className="bg-surface border border-red-500/10 p-5 rounded-lg text-text-muted text-sm shadow-sm">
                    <span className="font-bold text-red-500 block mb-2 uppercase text-xs tracking-wider">Why does this matter?</span>
                    {explanation}
                </div>
            </div>
        </div>
    );
};

// --- Practice Block ---
const PracticeBlock = ({ block }) => {
    return (
        <div className="border-2 border-dashed border-border rounded-xl p-10 text-center bg-surface hover:border-text-muted transition-colors">
            <h3 className="text-2xl font-bold text-text-primary mb-3">{block.title}</h3>
            <p className="text-text-muted mb-8 max-w-lg mx-auto leading-relaxed">{block.content_json.description}</p>
            <div className="inline-flex items-center text-primary bg-primary/10 px-5 py-2.5 rounded-full text-sm font-bold animate-bounce">
                <Code className="w-4 h-4 mr-2" />
                Scroll down to solve challenges
            </div>
        </div>
    );
};

// --- Interview Block ---
const InterviewBlock = ({ block }) => {
    const { question, answer } = block.content_json;
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div 
            onClick={() => setIsOpen(!isOpen)}
            className={clsx(
                "bg-surface border-t-4 border-purple-500 rounded-xl p-6 shadow-sm cursor-pointer transition-all duration-300 border-x border-b border-border",
                isOpen ? "shadow-md scale-[1.01]" : "hover:shadow-md hover:-translate-y-0.5"
            )}
        >
            <div className="flex items-start gap-4">
                 <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500 shrink-0 mt-1">
                    <HelpCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="text-lg font-bold text-text-primary mb-2 pr-4">{block.title || "Interview Question"}</h3>
                        {isOpen ? <ChevronUp className="w-5 h-5 text-text-muted" /> : <ChevronDown className="w-5 h-5 text-text-muted" />}
                    </div>
                    <p className="text-text-muted font-medium leading-relaxed">{question}</p>
                    
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }} 
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-5 pt-5 border-t border-border text-text-muted text-sm leading-7"
                            >
                                <span className="block text-purple-500 font-bold mb-2 uppercase text-xs tracking-wider">Answer / Insight:</span>
                                {answer}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

// --- Main Renderer ---
const BlockRenderer = ({ block, onComplete, isCompleted }) => {
    switch (block.type) {
        case 'concept': return <ConceptBlock block={block} />;
        case 'example': return <ExampleBlock block={block} />;
        case 'challenge': return <ChallengeBlock block={block} onComplete={onComplete} isCompleted={isCompleted} />;
        case 'mistake': return <MistakeBlock block={block} />;
        case 'practice': return <PracticeBlock block={block} />;
        case 'interview': return <InterviewBlock block={block} />;
        default: return <div className="text-red-500">Unknown block type: {block.type}</div>;
    }
};

export default BlockRenderer;
