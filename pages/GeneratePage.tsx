import React, { useState, useEffect } from 'react';
import { generatePodcastAudio, generateScriptFromPrompt } from '../services/geminiService';
import { dbService } from '../services/dbService';
import { useAuth } from '../context/AuthContext';
import { Voice } from '../types';
import Button from '../components/Button';
import { createPcmWavUrl } from '../utils/audio';
import { Clapperboard, Download, Save, Mic, AlertTriangle, CheckCircle, Wand2 } from 'lucide-react';

const GeneratePage: React.FC = () => {
  const [title, setTitle] = useState('');
  const [script, setScript] = useState('');
  const [voice, setVoice] = useState<Voice>(Voice.Zephyr);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAudio, setGeneratedAudio] = useState<{ base64: string; url: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const [generationMode, setGenerationMode] = useState<'manual' | 'ai'>('manual');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    return () => {
      if (generatedAudio?.url) {
        URL.revokeObjectURL(generatedAudio.url);
      }
    };
  }, [generatedAudio]);

  const handleGenerateScript = async () => {
    if (!aiPrompt.trim()) {
        setScriptError("Please enter a topic for the AI to generate a script.");
        return;
    }
    setScriptError(null);
    setIsGeneratingScript(true);
    setError(null);
    try {
        const generatedScript = await generateScriptFromPrompt(aiPrompt);
        setScript(generatedScript);
        setGenerationMode('manual'); // Switch to manual to show the script in the textarea
    } catch (err: any) {
        setScriptError(err.message || 'An unexpected error occurred while generating the script.');
    } finally {
        setIsGeneratingScript(false);
    }
  }

  const handleGenerate = async () => {
    if (!script.trim()) {
      setError('Script cannot be empty.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedAudio(null);
    setSaveSuccess(false); // Reset save status for new generation

    try {
      const audioData = await generatePodcastAudio(script, voice);
      const audioUrl = createPcmWavUrl(audioData);
      setGeneratedAudio({ base64: audioData, url: audioUrl });
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedAudio || !user || !title.trim()) {
        setError(!title.trim() ? "Please enter a title to save." : "No podcast to save.");
        return;
    }
    setIsSaving(true);
    setError(null);
    try {
      dbService.savePodcast({
        userId: user.id,
        title,
        script,
        audioData: generatedAudio.base64,
        voice,
      });
      setSaveSuccess(true); // Set success to true permanently for this instance
    } catch (err) {
      setError("Failed to save podcast.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <h1 className="text-3xl font-bold mb-6 text-on-surface">Generate New Podcast</h1>
      <div className="bg-surface p-8 rounded-xl shadow-lg space-y-6">
        
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-on-surface-secondary mb-2">Podcast Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., The Future of AI"
            className="w-full bg-background border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-primary focus:border-primary transition"
          />
        </div>

        <div className="flex justify-center gap-2 mb-2 border-b border-gray-700">
            <button onClick={() => setGenerationMode('manual')} className={`px-4 py-2 font-semibold transition-colors ${generationMode === 'manual' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-secondary hover:text-on-surface'}`}>
                Manual Script
            </button>
            <button onClick={() => setGenerationMode('ai')} className={`px-4 py-2 font-semibold transition-colors ${generationMode === 'ai' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-secondary hover:text-on-surface'}`}>
                Generate with AI
            </button>
        </div>

        {generationMode === 'ai' ? (
            <div className='space-y-4'>
                 <label htmlFor="ai-prompt" className="block text-sm font-medium text-on-surface-secondary">Podcast Topic or Prompt</label>
                 <textarea
                    id="ai-prompt"
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g., A 5-minute summary of the latest space exploration news."
                    className="w-full bg-background border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-primary focus:border-primary transition"
                />
                <Button onClick={handleGenerateScript} isLoading={isGeneratingScript} disabled={isGeneratingScript || !aiPrompt.trim()} className="w-full">
                    <Wand2 className="w-5 h-5 mr-2" />
                    Generate Script
                </Button>
                {scriptError && (
                    <div className="flex items-center bg-red-500/10 text-red-400 p-4 rounded-lg">
                        <AlertTriangle className="w-5 h-5 mr-3" />
                        <span>{scriptError}</span>
                    </div>
                )}
            </div>
        ) : (
            <div>
                <label htmlFor="script" className="block text-sm font-medium text-on-surface-secondary mb-2">Script</label>
                <textarea
                    id="script"
                    rows={10}
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="Enter your podcast script here, or generate one with AI."
                    className="w-full bg-background border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-primary focus:border-primary transition"
                />
            </div>
        )}

        <div>
            <label htmlFor="voice" className="block text-sm font-medium text-on-surface-secondary mb-2">AI Voice</label>
            <div className="relative">
                <Mic className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <select
                    id="voice"
                    value={voice}
                    onChange={(e) => setVoice(e.target.value as Voice)}
                    className="w-full bg-background border border-gray-600 rounded-lg pl-10 pr-4 py-3 appearance-none focus:ring-2 focus:ring-primary focus:border-primary transition"
                >
                    {Object.values(Voice).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
            </div>
        </div>

        <Button onClick={handleGenerate} isLoading={isLoading} disabled={isLoading || isGeneratingScript || !script.trim()} className="w-full text-lg">
          <Clapperboard className="w-6 h-6 mr-3" />
          Generate Podcast Audio
        </Button>

        {error && (
          <div className="flex items-center bg-red-500/10 text-red-400 p-4 rounded-lg">
            <AlertTriangle className="w-5 h-5 mr-3" />
            <span>{error}</span>
          </div>
        )}

        {generatedAudio && (
          <div className="border-t border-gray-700 pt-6 mt-6 space-y-4">
            <h2 className="text-xl font-bold">Your Generated Podcast</h2>
            <audio controls src={generatedAudio.url} className="w-full rounded-lg">
              Your browser does not support the audio element.
            </audio>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button onClick={handleSave} isLoading={isSaving} disabled={!title.trim() || isSaving || saveSuccess} className="w-full">
                {saveSuccess ? <CheckCircle className="w-6 h-6 mr-2" /> : <Save className="w-6 h-6 mr-2" />}
                {saveSuccess ? 'Saved!' : 'Save to My Podcasts'}
              </Button>
              <a href={generatedAudio.url} download={`${title.replace(/\s+/g, '_') || 'podcast'}.wav`} className="w-full">
                <Button variant="secondary" className="w-full">
                  <Download className="w-6 h-6 mr-2" />
                  Download WAV
                </Button>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeneratePage;