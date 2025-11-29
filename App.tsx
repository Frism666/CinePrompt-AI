
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Icons } from './components/Icon';
import {
  ASPECT_RATIOS,
  RESOLUTIONS,
  CAMERA_ANGLES,
  LIGHTING_STYLES,
  ART_STYLES,
  MOODS,
  LIBRARY_CATEGORIES,
  PRESET_LIBRARY
} from './constants';
import {
  VideoParameters,
  GenerationMode,
  GeneratedResult,
  OptionItem,
  ViewMode,
  LibraryItem
} from './types';
import {
  generateFastPrompt,
  generateResearchedPrompt,
  generateComplexPrompt,
  generateCreativeIdea
} from './services/geminiService';

// --- Helper Component for Option Selection ---
interface SelectProps {
  label: string;
  options: OptionItem[];
  value: string;
  onChange: (val: string) => void;
  icon?: React.ReactNode;
}

const Select: React.FC<SelectProps> = ({ label, options, value, onChange, icon }) => (
  <div className="flex flex-col space-y-1">
    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
      {icon} {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-gray-800 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 transition-colors hover:bg-gray-750"
    >
      <option value="" disabled>Select {label}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

// --- Main App Component ---
export default function App() {
  // State
  const [currentView, setCurrentView] = useState<ViewMode>('GENERATOR');
  
  // Generator State
  const [topic, setTopic] = useState('');
  const [params, setParams] = useState<VideoParameters>({
    aspectRatio: '16:9',
    resolution: '4k',
    cameraAngle: 'Cinematic',
    lighting: 'Cinematic',
    style: 'Photorealistic',
    mood: 'Epic',
    fps: '24'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<GeneratedResult[]>([]);
  const [currentResult, setCurrentResult] = useState<GeneratedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);
  
  // Library State
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [generatedIdea, setGeneratedIdea] = useState<string | null>(null);
  const [ideaLoadingMode, setIdeaLoadingMode] = useState<string | null>(null);
  
  // Ref for auto-scrolling to result
  const resultRef = useRef<HTMLDivElement>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('cineprompt_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('cineprompt_history', JSON.stringify(history));
  }, [history]);

  // Handle Parameter Changes
  const updateParam = (key: keyof VideoParameters, value: string) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  // Generation Handler
  const handleGenerate = async (mode: GenerationMode) => {
    if (!topic.trim()) {
      setError("Please describe your video idea first.");
      return;
    }
    
    setError(null);
    setIsGenerating(true);
    setCurrentResult(null);

    // Initial placeholder for UI feedback
    const tempId = Date.now().toString();

    try {
      let videoPrompt = "";
      let imagePrompt = "";
      let sources = undefined;

      if (mode === GenerationMode.FAST) {
        const res = await generateFastPrompt(topic, params);
        videoPrompt = res.videoPrompt;
        imagePrompt = res.imagePrompt;
      } else if (mode === GenerationMode.RESEARCH) {
        const res = await generateResearchedPrompt(topic, params);
        videoPrompt = res.videoPrompt;
        imagePrompt = res.imagePrompt;
        sources = res.sources;
      } else if (mode === GenerationMode.DEEP_THINK) {
        const res = await generateComplexPrompt(topic, params);
        videoPrompt = res.videoPrompt;
        imagePrompt = res.imagePrompt;
      }

      const newResult: GeneratedResult = {
        id: tempId,
        videoPrompt,
        imagePrompt,
        originalIdea: topic,
        mode,
        timestamp: Date.now(),
        sources
      };

      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev]);
      
      // Scroll to result on mobile/desktop
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

    } catch (err: any) {
      setError(err.message || "Something went wrong during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUsePrompt = (promptText: string) => {
    setTopic(promptText);
    setCurrentView('GENERATOR');
  };

  const handleGenerateIdea = async (mode: 'concept' | 'viral' | 'dream') => {
    setIdeaLoadingMode(mode);
    setGeneratedIdea(null);
    try {
      const category = selectedCategory === "All" ? "general" : selectedCategory;
      const idea = await generateCreativeIdea(category, mode);
      setGeneratedIdea(idea);
    } catch (e) {
      console.error(e);
    } finally {
      setIdeaLoadingMode(null);
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentResult?.id === id) {
      setCurrentResult(null);
    }
  };

  const filteredLibrary = selectedCategory === "All" 
    ? PRESET_LIBRARY 
    : PRESET_LIBRARY.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col md:flex-row overflow-hidden font-sans">
      
      {/* Mobile Header */}
      <div className="md:hidden p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900 z-50">
        <div className="flex items-center gap-2 text-primary-500">
          <Icons.Sparkles className="w-6 h-6" />
          <span className="font-bold text-lg tracking-tight text-white">CinePrompt AI</span>
        </div>
        <button onClick={() => setShowHistoryMobile(!showHistoryMobile)} className="p-2 text-gray-400 hover:text-white">
          <Icons.History className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar (Navigation & History) */}
      <aside className={`
        fixed inset-0 z-40 bg-gray-900 border-r border-gray-800 w-full md:w-80 transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 flex flex-col
        ${showHistoryMobile ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo Area */}
        <div className="p-6 border-b border-gray-800 hidden md:flex items-center gap-2 text-primary-500">
          <Icons.Sparkles className="w-6 h-6" />
          <span className="font-bold text-xl tracking-tight text-white">CinePrompt AI</span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex p-2 gap-1 border-b border-gray-800 bg-gray-900/50">
          <button 
            onClick={() => setCurrentView('GENERATOR')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${currentView === 'GENERATOR' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'}`}
          >
            <Icons.Video className="w-4 h-4" /> Generator
          </button>
          <button 
            onClick={() => setCurrentView('LIBRARY')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${currentView === 'LIBRARY' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'}`}
          >
            <Icons.Book className="w-4 h-4" /> Library
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex items-center justify-between px-2 pt-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Generations</h3>
            <span className="text-xs text-gray-600">{history.length} items</span>
          </div>
          
          {history.length === 0 && (
            <div className="text-center py-10 text-gray-600 text-sm">
              <p>No history yet.</p>
              <p className="mt-1">Create your first prompt!</p>
            </div>
          )}

          {history.map((item) => (
            <div 
              key={item.id}
              onClick={() => {
                setCurrentResult(item);
                setCurrentView('GENERATOR');
                setShowHistoryMobile(false);
              }}
              className={`
                group p-3 rounded-xl border cursor-pointer transition-all hover:shadow-lg
                ${currentResult?.id === item.id && currentView === 'GENERATOR'
                  ? 'bg-gray-800 border-primary-600/50 ring-1 ring-primary-600/20' 
                  : 'bg-gray-900 border-gray-800 hover:bg-gray-850 hover:border-gray-700'}
              `}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`
                  text-[10px] px-2 py-0.5 rounded-full font-medium border
                  ${item.mode === GenerationMode.FAST ? 'bg-blue-900/30 text-blue-400 border-blue-800/50' : ''}
                  ${item.mode === GenerationMode.RESEARCH ? 'bg-emerald-900/30 text-emerald-400 border-emerald-800/50' : ''}
                  ${item.mode === GenerationMode.DEEP_THINK ? 'bg-purple-900/30 text-purple-400 border-purple-800/50' : ''}
                `}>
                  {item.mode === GenerationMode.DEEP_THINK ? 'THINKING' : item.mode}
                </span>
                <button 
                  onClick={(e) => deleteHistoryItem(item.id, e)}
                  className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Icons.Trash className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm font-medium text-gray-300 line-clamp-2 mb-1">
                {item.originalIdea}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-[calc(100vh-60px)] md:h-screen overflow-hidden relative">
        
        {/* GENERATOR VIEW */}
        {currentView === 'GENERATOR' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
              
              {/* Input Section */}
              <section className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                    Create Cinematic Video Prompts
                  </h1>
                  <p className="text-gray-400 text-lg">
                    Transform simple ideas into detailed, production-ready video and image prompts.
                  </p>
                </div>

                <div className="bg-gray-900/50 p-1 rounded-2xl border border-gray-800 focus-within:border-primary-600/50 focus-within:ring-1 focus-within:ring-primary-600/20 transition-all shadow-xl">
                  <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Describe your video idea... (e.g., A cyberpunk detective walking through a rainy neon city)"
                    className="w-full h-32 bg-transparent border-0 text-white placeholder-gray-600 focus:ring-0 text-lg resize-none p-4"
                  />
                </div>

                {/* Controls Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <Select label="Aspect Ratio" options={ASPECT_RATIOS} value={params.aspectRatio} onChange={(v) => updateParam('aspectRatio', v)} />
                  <Select label="Resolution" options={RESOLUTIONS} value={params.resolution} onChange={(v) => updateParam('resolution', v)} />
                  <Select label="Camera" options={CAMERA_ANGLES} value={params.cameraAngle} onChange={(v) => updateParam('cameraAngle', v)} />
                  <Select label="Lighting" options={LIGHTING_STYLES} value={params.lighting} onChange={(v) => updateParam('lighting', v)} />
                  <Select label="Art Style" options={ART_STYLES} value={params.style} onChange={(v) => updateParam('style', v)} />
                  <Select label="Mood" options={MOODS} value={params.mood} onChange={(v) => updateParam('mood', v)} />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col md:flex-row gap-3 pt-4">
                  <button
                    onClick={() => handleGenerate(GenerationMode.FAST)}
                    disabled={isGenerating}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white py-4 rounded-xl font-medium transition-all disabled:opacity-50 border border-gray-700"
                  >
                    <Icons.Zap className="w-5 h-5 text-yellow-400" />
                    <div className="text-left">
                      <div className="text-sm font-bold">Fast Enhance</div>
                      <div className="text-[10px] text-gray-400">Gemini Flash Lite</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleGenerate(GenerationMode.RESEARCH)}
                    disabled={isGenerating}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white py-4 rounded-xl font-medium transition-all disabled:opacity-50 border border-gray-700"
                  >
                    <Icons.Search className="w-5 h-5 text-blue-400" />
                    <div className="text-left">
                      <div className="text-sm font-bold">Research & Create</div>
                      <div className="text-[10px] text-gray-400">Search Grounding</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleGenerate(GenerationMode.DEEP_THINK)}
                    disabled={isGenerating}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white py-4 rounded-xl font-medium transition-all disabled:opacity-50 shadow-lg shadow-primary-900/20"
                  >
                    {isGenerating && currentResult?.mode === GenerationMode.DEEP_THINK ? (
                      <Icons.Sparkles className="w-5 h-5 animate-spin" />
                    ) : (
                      <Icons.Brain className="w-5 h-5" />
                    )}
                    <div className="text-left">
                      <div className="text-sm font-bold">Cinematic Masterpiece</div>
                      <div className="text-[10px] text-indigo-200">Gemini 3 Pro + Thinking</div>
                    </div>
                  </button>
                </div>

                {error && (
                  <div className="p-4 bg-red-900/20 border border-red-800/50 rounded-lg text-red-200 text-sm">
                    {error}
                  </div>
                )}
              </section>

              {/* Result Section */}
              {(currentResult || isGenerating) && (
                <section ref={resultRef} className="pb-20 animate-fade-in">
                  <div className="relative group">
                     <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-600 to-indigo-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                     <div className="relative bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                        
                        {/* Result Header */}
                        <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-850/50">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              isGenerating 
                                ? 'bg-gray-800 animate-pulse' 
                                : currentResult?.mode === GenerationMode.DEEP_THINK 
                                  ? 'bg-purple-500/10 text-purple-400' 
                                  : currentResult?.mode === GenerationMode.RESEARCH
                                    ? 'bg-blue-500/10 text-blue-400'
                                    : 'bg-yellow-500/10 text-yellow-400'
                            }`}>
                              {isGenerating ? <Icons.Sparkles className="w-5 h-5" /> : (
                                currentResult?.mode === GenerationMode.DEEP_THINK ? <Icons.Brain className="w-5 h-5"/> :
                                currentResult?.mode === GenerationMode.RESEARCH ? <Icons.Search className="w-5 h-5"/> :
                                <Icons.Zap className="w-5 h-5"/>
                              )}
                            </div>
                            <div>
                              <h2 className="font-semibold text-white">Generated Output</h2>
                              <p className="text-xs text-gray-400">
                                {isGenerating ? "AI is processing..." : "Ready to copy"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Results Body */}
                        <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-800">
                          
                          {/* VIDEO PROMPT */}
                          <div className="flex-1 p-6">
                            <div className="flex justify-between items-center mb-3">
                               <div className="flex items-center gap-2 text-primary-400 font-semibold text-sm uppercase tracking-wide">
                                  <Icons.Video className="w-4 h-4" /> Video Prompt
                               </div>
                               {!isGenerating && currentResult?.videoPrompt && (
                                  <CopyButton text={currentResult.videoPrompt} />
                               )}
                            </div>
                            {isGenerating ? (
                              <div className="space-y-3">
                                <div className="h-4 bg-gray-800 rounded w-3/4 animate-pulse"></div>
                                <div className="h-4 bg-gray-800 rounded w-full animate-pulse"></div>
                                <div className="h-4 bg-gray-800 rounded w-5/6 animate-pulse"></div>
                              </div>
                            ) : (
                              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
                                {currentResult?.videoPrompt}
                              </p>
                            )}
                          </div>

                          {/* IMAGE PROMPT */}
                          <div className="flex-1 p-6 bg-gray-900/50">
                            <div className="flex justify-between items-center mb-3">
                               <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm uppercase tracking-wide">
                                  <Icons.Image className="w-4 h-4" /> Image Prompt
                               </div>
                               {!isGenerating && currentResult?.imagePrompt && (
                                  <CopyButton text={currentResult.imagePrompt} />
                               )}
                            </div>
                            {isGenerating ? (
                              <div className="space-y-3">
                                <div className="h-4 bg-gray-800 rounded w-full animate-pulse"></div>
                                <div className="h-4 bg-gray-800 rounded w-2/3 animate-pulse"></div>
                              </div>
                            ) : (
                              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
                                {currentResult?.imagePrompt}
                              </p>
                            )}
                          </div>

                        </div>
                        
                        {/* Search Sources Footer */}
                        {!isGenerating && currentResult?.sources && currentResult.sources.length > 0 && (
                          <div className="bg-gray-950 p-4 border-t border-gray-800">
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-2 flex items-center gap-2">
                              <Icons.Search className="w-3 h-3" /> Sources Used
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {currentResult.sources.map((source, idx) => (
                                <a 
                                  key={idx} 
                                  href={source.uri} 
                                  target="_blank" 
                                  rel="noreferrer"
                                  className="text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 px-3 py-1 rounded-full text-blue-400 hover:text-blue-300 transition-colors truncate max-w-[200px]"
                                >
                                  {source.title}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                     </div>
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        {/* LIBRARY VIEW */}
        {currentView === 'LIBRARY' && (
           <div className="flex-1 overflow-y-auto custom-scrollbar">
             <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
                <div className="space-y-2">
                  <h1 className="text-3xl md:text-4xl font-bold text-white">
                    Prompt Library
                  </h1>
                  <p className="text-gray-400 text-lg">
                    Discover creative presets and use AI tools to generate new ideas.
                  </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2 pb-4">
                  {LIBRARY_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedCategory === cat
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* AI Creative Suite Grid */}
                <div>
                   <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                     <Icons.Sparkles className="w-4 h-4" /> AI Creative Suite
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Button 1: Fresh Concept */}
                      <button
                        onClick={() => handleGenerateIdea('concept')}
                        disabled={ideaLoadingMode !== null}
                        className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-primary-500/50 rounded-xl text-left transition-all hover:shadow-lg hover:-translate-y-1 group relative overflow-hidden"
                      >
                         <div className="absolute top-0 right-0 p-16 bg-blue-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors"></div>
                         <div className="relative z-10">
                            <Icons.Shuffle className={`w-8 h-8 mb-3 text-blue-400 ${ideaLoadingMode === 'concept' ? 'animate-spin' : ''}`} />
                            <h4 className="font-bold text-white mb-1">Fresh Concept</h4>
                            <p className="text-xs text-gray-400">Generate a balanced, creative video idea based on {selectedCategory}.</p>
                         </div>
                      </button>

                      {/* Button 2: Viral Hook */}
                      <button
                        onClick={() => handleGenerateIdea('viral')}
                        disabled={ideaLoadingMode !== null}
                        className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-pink-500/50 rounded-xl text-left transition-all hover:shadow-lg hover:-translate-y-1 group relative overflow-hidden"
                      >
                         <div className="absolute top-0 right-0 p-16 bg-pink-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-pink-500/10 transition-colors"></div>
                         <div className="relative z-10">
                            <Icons.TrendingUp className={`w-8 h-8 mb-3 text-pink-400 ${ideaLoadingMode === 'viral' ? 'animate-pulse' : ''}`} />
                            <h4 className="font-bold text-white mb-1">Viral Hook</h4>
                            <p className="text-xs text-gray-400">Generate a punchy, high-engagement visual hook.</p>
                         </div>
                      </button>

                      {/* Button 3: Dream Logic */}
                      <button
                        onClick={() => handleGenerateIdea('dream')}
                        disabled={ideaLoadingMode !== null}
                        className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-purple-500/50 rounded-xl text-left transition-all hover:shadow-lg hover:-translate-y-1 group relative overflow-hidden"
                      >
                         <div className="absolute top-0 right-0 p-16 bg-purple-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-purple-500/10 transition-colors"></div>
                         <div className="relative z-10">
                            <Icons.Wand className={`w-8 h-8 mb-3 text-purple-400 ${ideaLoadingMode === 'dream' ? 'animate-bounce' : ''}`} />
                            <h4 className="font-bold text-white mb-1">Dream Logic</h4>
                            <p className="text-xs text-gray-400">Surreal, abstract, and unexpected artistic combinations.</p>
                         </div>
                      </button>
                   </div>
                </div>

                {/* Generated Idea Result Card */}
                {generatedIdea && (
                  <div className="animate-fade-in bg-gradient-to-r from-gray-900 to-gray-850 border border-primary-500/30 rounded-xl p-6 relative overflow-hidden shadow-2xl shadow-primary-900/10">
                    <div className="flex justify-between items-start relative z-10">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                           <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-primary-900/30 text-primary-400 border border-primary-800">
                             Freshly Generated
                           </span>
                        </div>
                        <p className="text-lg md:text-xl text-white font-medium leading-relaxed mb-6">
                           "{generatedIdea}"
                        </p>
                        <button 
                           onClick={() => handleUsePrompt(generatedIdea)}
                           className="flex items-center gap-2 bg-white text-gray-950 px-5 py-2.5 rounded-lg font-bold text-sm hover:bg-gray-100 transition-colors shadow-lg"
                        >
                           Generate Prompts from this Idea <Icons.Video className="w-4 h-4" />
                        </button>
                      </div>
                      <button 
                        onClick={() => setGeneratedIdea(null)}
                        className="text-gray-500 hover:text-gray-300"
                      >
                        <Icons.Trash className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Divider */}
                <div className="border-t border-gray-800 my-4"></div>

                {/* Presets Grid */}
                <div>
                  <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                     <Icons.Book className="w-4 h-4" /> Curated Presets
                   </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredLibrary.map((item, idx) => (
                      <div 
                        key={idx}
                        onClick={() => handleUsePrompt(item.description)}
                        className="group p-5 bg-gray-900 border border-gray-800 rounded-xl hover:border-primary-600/50 hover:bg-gray-800 transition-all cursor-pointer flex flex-col h-full"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-lg text-white group-hover:text-primary-400 transition-colors">{item.title}</h4>
                          <span className="text-[10px] uppercase tracking-wider font-bold bg-gray-950 text-gray-500 px-2 py-1 rounded border border-gray-800">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed mb-4 flex-1">
                          {item.description}
                        </p>
                        <div className="flex items-center text-xs font-semibold text-primary-500 gap-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                          Use this prompt <Icons.Zap className="w-3 h-3" />
                        </div>
                      </div>
                    ))}
                    {filteredLibrary.length === 0 && (
                      <div className="col-span-full py-12 text-center text-gray-500 bg-gray-900/30 rounded-xl border border-dashed border-gray-800">
                        No presets found for this category. Try the AI Generator above!
                      </div>
                    )}
                  </div>
                </div>

             </div>
           </div>
        )}

      </main>
    </div>
  );
}

// Helper for Copy Button State
const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-xs transition-all
        ${copied 
          ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
          : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'}
      `}
    >
      {copied ? <Icons.Check className="w-3 h-3" /> : <Icons.Copy className="w-3 h-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
};
