import React, { useState, useEffect } from 'react';
import { Code, Type, FileText, AlertTriangle, CheckCircle, HelpCircle, Save } from 'lucide-react';
import { motion } from 'framer-motion';

const BlockTypeIcon = ({ type, className = "w-5 h-5" }) => {
    switch (type) {
        case 'concept': return <Type className={className} />;
        case 'example': return <Code className={className} />;
        case 'challenge': return <HelpCircle className={className} />;
        case 'mistake': return <AlertTriangle className={className} />;
        case 'practice': return <CheckCircle className={className} />;
        case 'interview': return <FileText className={className} />;
        default: return <FileText className={className} />;
    }
};

const BlockEditor = ({ block, onSave, onCancel }) => {
    const [content, setContent] = useState(block.content_json || {});
    const [title, setTitle] = useState(block.title || '');

    useEffect(() => {
        setContent(block.content_json || {});
        setTitle(block.title || '');
    }, [block]);

    const handleChange = (key, value) => {
        setContent(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = () => {
        onSave({ 
            ...block, 
            title, 
            content_json: content 
        });
    };

    const renderFields = () => {
        switch (block.type) {
            case 'concept':
                return (
                    <>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Markdown Content</label>
                            <textarea
                                value={content.text || ''}
                                onChange={e => handleChange('text', e.target.value)}
                                className="w-full h-40 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none font-mono text-sm"
                                placeholder="# Concept Title\n\nExplanation here..."
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Code Snippet (Optional)</label>
                            <textarea
                                value={content.code || ''}
                                onChange={e => handleChange('code', e.target.value)}
                                className="w-full h-32 bg-black border border-border rounded-lg p-3 text-secondary focus:border-primary focus:outline-none font-mono text-sm"
                                placeholder="def example():\n    pass"
                            />
                        </div>
                    </>
                );
            case 'example':
                return (
                    <>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1">Before / Problem Code</label>
                                <textarea
                                    value={content.before || ''}
                                    onChange={e => handleChange('before', e.target.value)}
                                    className="w-full h-32 bg-black border border-border rounded-lg p-3 text-red-400 focus:border-primary focus:outline-none font-mono text-sm"
                                    placeholder="Incorrect or initial code..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1">After / Solution Code</label>
                                <textarea
                                    value={content.after || ''}
                                    onChange={e => handleChange('after', e.target.value)}
                                    className="w-full h-32 bg-black border border-border rounded-lg p-3 text-secondary focus:border-primary focus:outline-none font-mono text-sm"
                                    placeholder="Correct or final code..."
                                />
                            </div>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Explanation</label>
                            <textarea
                                value={content.explanation || ''}
                                onChange={e => handleChange('explanation', e.target.value)}
                                className="w-full h-24 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="Explain the transformation..."
                            />
                        </div>
                    </>
                );
            case 'challenge':
                return (
                    <>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Question / Prompt</label>
                            <textarea
                                value={content.question || ''}
                                onChange={e => handleChange('question', e.target.value)}
                                className="w-full h-24 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="What is the output of..."
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Solution (Hidden initially)</label>
                            <textarea
                                value={content.solution || ''}
                                onChange={e => handleChange('solution', e.target.value)}
                                className="w-full h-24 bg-black border border-border rounded-lg p-3 text-secondary focus:border-primary focus:outline-none font-mono text-sm"
                                placeholder="The answer is..."
                            />
                        </div>
                         <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Hint (Optional)</label>
                            <input
                                type="text"
                                value={content.hint || ''}
                                onChange={e => handleChange('hint', e.target.value)}
                                className="w-full bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="Try thinking about..."
                            />
                        </div>
                    </>
                );
            case 'mistake':
                return (
                    <>
                         <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Common Mistake (Code)</label>
                            <textarea
                                value={content.mistake || ''}
                                onChange={e => handleChange('mistake', e.target.value)}
                                className="w-full h-24 bg-black border border-red-900/50 rounded-lg p-3 text-red-400 focus:border-red-500 focus:outline-none font-mono text-sm"
                                placeholder="Don't do this..."
                            />
                        </div>
                         <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Correction (Code)</label>
                            <textarea
                                value={content.correction || ''}
                                onChange={e => handleChange('correction', e.target.value)}
                                className="w-full h-24 bg-black border border-green-900/50 rounded-lg p-3 text-secondary focus:border-secondary focus:outline-none font-mono text-sm"
                                placeholder="Do this instead..."
                            />
                        </div>
                         <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Why is this bad?</label>
                            <textarea
                                value={content.explanation || ''}
                                onChange={e => handleChange('explanation', e.target.value)}
                                className="w-full h-24 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="This causes a memory leak because..."
                            />
                        </div>
                    </>
                );
             case 'interview':
                 return (
                    <>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Interview Question</label>
                            <textarea
                                value={content.question || ''}
                                onChange={e => handleChange('question', e.target.value)}
                                className="w-full h-24 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="Explain the difference between..."
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Answer Key</label>
                            <textarea
                                value={content.answer || ''}
                                onChange={e => handleChange('answer', e.target.value)}
                                className="w-full h-32 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="The main difference is..."
                            />
                        </div>
                    </>
                 );
            case 'practice':
                 return (
                    <>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-text-muted mb-1">Practice Description</label>
                            <textarea
                                value={content.description || ''}
                                onChange={e => handleChange('description', e.target.value)}
                                className="w-full h-24 bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                                placeholder="Solve the following problems to test your knowledge..."
                            />
                        </div>
                        {/* Future: Add Problem Selector here */}
                        <p className="text-xs text-text-muted">Note: This block currently acts as a section header for problems. Problems are managed separately in the module.</p>
                    </>
                 );
            default:
                return <div className="text-text-muted">Select a block type to edit content</div>;
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-xl p-6"
        >
            <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
                <div className="p-2 bg-background rounded-lg text-primary">
                    <BlockTypeIcon type={block.type} />
                </div>
                <div>
                     <span className="text-xs uppercase tracking-wider text-text-muted">{block.type} BLOCK</span>
                     <h3 className="text-xl font-bold text-text-primary">Edit Block</h3>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Block Title</label>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none"
                        placeholder="e.g., Key Concept: Recursion"
                    />
                </div>

                {renderFields()}

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                    <button 
                        onClick={onCancel}
                        className="px-4 py-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        className="px-6 py-2 rounded-lg bg-primary hover:bg-blue-600 text-white font-bold flex items-center gap-2 transition-colors"
                    >
                        <Save className="w-4 h-4" />
                        Save Changes
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default BlockEditor;
