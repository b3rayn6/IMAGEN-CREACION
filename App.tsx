
import React, { useState, useCallback } from 'react';
import { generateImage } from './services/geminiService';
import { AspectRatio } from './types';

const ASPECT_RATIOS: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];

// --- Helper Icon Components (defined outside main component) ---

const SquareIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
);

const LandscapeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="10" rx="2" ry="2"></rect></svg>
);

const PortraitIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="2" width="10" height="20" rx="2" ry="2"></rect></svg>
);

const Landscape43Icon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="18" height="12" rx="2" ry="2"></rect></svg>
);
    
const Portrait34Icon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="3" width="12" height="18" rx="2" ry="2"></rect></svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" /><path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg>
);

// --- Helper UI Components (defined outside main component) ---

interface AspectRatioSelectorProps {
    selectedRatio: AspectRatio;
    onSelectRatio: (ratio: AspectRatio) => void;
    disabled: boolean;
}

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ selectedRatio, onSelectRatio, disabled }) => {
    const getIcon = (ratio: AspectRatio) => {
        const commonClass = "w-6 h-6";
        switch (ratio) {
            case '1:1': return <SquareIcon className={commonClass} />;
            case '16:9': return <LandscapeIcon className={commonClass} />;
            case '9:16': return <PortraitIcon className={commonClass} />;
            case '4:3': return <Landscape43Icon className={commonClass} />;
            case '3:4': return <Portrait34Icon className={commonClass} />;
        }
    };
    
    return (
        <div className="flex justify-center space-x-2 md:space-x-3">
            {ASPECT_RATIOS.map(ratio => (
                <button
                    key={ratio}
                    onClick={() => onSelectRatio(ratio)}
                    disabled={disabled}
                    className={`p-2 md:p-3 rounded-lg transition-all duration-200 ease-in-out border-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500
                    ${selectedRatio === ratio ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600 hover:border-gray-500'}
                    ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={`Aspect Ratio ${ratio}`}
                >
                    {getIcon(ratio)}
                </button>
            ))}
        </div>
    );
};

interface ImageDisplayProps {
    isLoading: boolean;
    generatedImage: string | null;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ isLoading, generatedImage }) => (
    <div className="w-full max-w-2xl aspect-square bg-gray-800/50 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-600 relative overflow-hidden transition-all duration-300">
        {isLoading && (
            <div className="absolute inset-0 bg-gray-900 bg-opacity-75 flex flex-col items-center justify-center transition-opacity duration-300">
                <svg className="animate-spin h-12 w-12 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-4 text-lg text-gray-300 font-medium">Generating your vision...</p>
                <p className="text-sm text-gray-400">This can take a moment.</p>
            </div>
        )}
        {!isLoading && generatedImage && (
            <img src={generatedImage} alt="Generated AI" className="w-full h-full object-contain" />
        )}
        {!isLoading && !generatedImage && (
             <div className="text-center text-gray-500 p-8">
                 <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="mt-4 text-lg font-semibold">Your generated image will appear here</p>
                <p className="mt-1 text-sm">Describe what you want to create above</p>
            </div>
        )}
    </div>
);

// --- Main App Component ---

const App: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    const handleGenerate = useCallback(async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt to generate an image.");
            return;
        }
        setIsLoading(true);
        setError(null);
        // setGeneratedImage(null); // Keep old image during generation for better UX

        try {
            const imageDataUrl = await generateImage(prompt, aspectRatio);
            setGeneratedImage(imageDataUrl);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(errorMessage);
            setGeneratedImage(null);
        } finally {
            setIsLoading(false);
        }
    }, [prompt, aspectRatio]);

    const handleDownload = () => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.href = generatedImage;
        const promptSnippet = prompt.slice(0, 30).replace(/\s+/g, '_');
        link.download = `imagina-ai-${promptSnippet}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans">
            <header className="w-full max-w-4xl text-center mb-8">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-indigo-500 to-pink-500 pb-2">
                    Imagina AI
                </h1>
                <p className="text-lg text-gray-300 mt-2">Bring your creative visions to life with the power of AI.</p>
            </header>

            <main className="w-full max-w-4xl flex flex-col items-center gap-6">
                <div className="w-full bg-gray-800 p-6 rounded-2xl shadow-2xl border border-gray-700 space-y-6">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A majestic lion wearing a crown, cinematic lighting, hyperrealistic, 8K"
                        className="w-full h-28 p-4 bg-gray-900 rounded-lg border-2 border-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50 transition-colors duration-200 resize-none text-base text-gray-200 placeholder-gray-500"
                        disabled={isLoading}
                    />
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                         <div className="w-full md:w-auto">
                            <label className="block text-sm font-medium text-gray-400 mb-2 text-center md:text-left">Aspect Ratio</label>
                            <AspectRatioSelector 
                                selectedRatio={aspectRatio}
                                onSelectRatio={setAspectRatio}
                                disabled={isLoading}
                            />
                        </div>
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || !prompt.trim()}
                            className="w-full md:w-auto h-12 px-8 py-3 bg-indigo-600 rounded-lg font-semibold text-white transition-all duration-200 ease-in-out hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                        >
                            {isLoading ? (
                                <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                <span>Generating...</span>
                                </>
                            ) : (
                                <span>Generate</span>
                            )}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="w-full p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-center">
                        <p><strong>Error:</strong> {error}</p>
                    </div>
                )}

                <ImageDisplay isLoading={isLoading} generatedImage={generatedImage} />
                
                {generatedImage && !isLoading && (
                     <button
                        onClick={handleDownload}
                        className="mt-2 h-12 px-8 py-3 bg-green-600 rounded-lg font-semibold text-white transition-all duration-200 ease-in-out hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 flex items-center justify-center space-x-2 shadow-lg"
                    >
                        <DownloadIcon className="w-5 h-5" />
                        <span>Download Image</span>
                    </button>
                )}
            </main>
        </div>
    );
};

export default App;
