
import React, { useState, useEffect } from 'react';
import { type MatchAnalysis, type ImageFile } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

interface MatchResultProps {
  originalImage: ImageFile;
  referenceImage: ImageFile;
  result: MatchAnalysis;
  onFindBarbers: () => void;
  onStartOver: () => void;
  onShowToBarber: () => void;
  onAdjustHairstyle: (lengthModifier: string) => Promise<void>;
  onRequestFeature: (feature: 'fortune' | 'hairColor') => void;
}

const ShareIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
        <polyline points="16 6 12 2 8 6"></polyline>
        <line x1="12" y1="2" x2="12" y2="15"></line>
    </svg>
);

const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);

const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3Z" />
        <path d="M5 21L6 17" />
        <path d="M19 21L18 17" />
    </svg>
);

const PaletteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
    </svg>
);

const ImageCard: React.FC<{ imageUrl: string, label: string, isResult?: boolean, isAdjusting?: boolean }> = ({ imageUrl, label, isResult, isAdjusting }) => (
    <div className="text-center">
        <div className="relative aspect-square rounded-lg overflow-hidden shadow-md border border-gray-200">
            {isResult && isAdjusting && (
                 <div className="absolute inset-0 bg-white/80 z-10 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm">
                    <LoadingSpinner />
                </div>
            )}
            <img src={imageUrl} alt={label} className="w-full h-full object-cover" />
        </div>
        <h3 className="mt-3 font-semibold text-gray-700">{label}</h3>
    </div>
);

const MatchResult: React.FC<MatchResultProps> = ({ originalImage, referenceImage, result, onFindBarbers, onStartOver, onShowToBarber, onAdjustHairstyle, onRequestFeature }) => {
  const { t } = useLanguage();
  const [canShare, setCanShare] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const [lengthAdjustment, setLengthAdjustment] = useState(0);
  const [isAdjusting, setIsAdjusting] = useState(false);

  useEffect(() => {
    if (navigator.share) {
        setCanShare(true);
    }
  }, []);

  const handleShare = async () => {
    setShareStatus('');
    try {
        const response = await fetch(result.generatedImage);
        const blob = await response.blob();
        const file = new File([blob], 'my-new-hairstyle.png', { type: blob.type });
        
        const shareData = {
            title: 'AI Hair Stylist',
            text: `My new hairstyle from AI Hair Stylist!`,
            files: [file],
        };

        if (navigator.canShare && navigator.canShare(shareData)) {
            await navigator.share(shareData);
        } else {
             await navigator.share({ title: 'AI Hair Stylist', text: 'My new hairstyle from AI Hair Stylist!' });
        }
    } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
             console.error('Error sharing:', error);
             setShareStatus('Error sharing. Please try again.');
             setTimeout(() => setShareStatus(''), 3000);
        }
    }
  };

  const handleAdjustClick = async () => {
      if (lengthAdjustment === 0) return;
      
      const modifiers: { [key: number]: string } = {
          '-2': ', styled to be dramatically shorter, into a chic chin-length bob cut',
          '-1': ', styled to be noticeably shorter, with the ends trimmed up by several inches',
          '1': ', styled to be noticeably longer, with the ends extending to shoulder length',
          '2': ', styled to be significantly longer, with the hair flowing down well past the shoulders',
      };
      
      const modifier = modifiers[lengthAdjustment];
      if (!modifier) return;
      
      setIsAdjusting(true);
      try {
          await onAdjustHairstyle(modifier);
      } catch (error) {
          console.error("Failed to adjust hairstyle length", error);
      } finally {
          setIsAdjusting(false);
      }
  };


  return (
    <div className="w-full max-w-6xl animate-fade-in">
        <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900">{t('match_result_title')}</h2>
            <p className="mt-2 text-gray-600 text-lg">{t('match_result_desc')}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <ImageCard imageUrl={originalImage.objectURL} label={t('your_face')} />
            <ImageCard imageUrl={referenceImage.objectURL} label={t('ref_hairstyle')} />
            <ImageCard imageUrl={result.generatedImage} label={t('match_result_label')} isResult isAdjusting={isAdjusting}/>
        </div>
        
         <div className="mt-8 max-w-sm mx-auto p-4 bg-gray-50 rounded-xl border border-gray-200">
            <label htmlFor="length-slider" className="block text-center font-semibold text-gray-700 mb-2">{t('match_adjust_length')}</label>
            <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">{t('shorter')}</span>
                <input
                    id="length-slider"
                    type="range"
                    min="-2"
                    max="2"
                    step="1"
                    value={lengthAdjustment}
                    onChange={(e) => setLengthAdjustment(parseInt(e.target.value, 10))}
                    disabled={isAdjusting}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm text-gray-600">{t('longer')}</span>
            </div>
            <button
                onClick={handleAdjustClick}
                disabled={isAdjusting || lengthAdjustment === 0}
                className="mt-4 w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors duration-300 text-base border border-gray-300 disabled:bg-gray-200 disabled:cursor-not-allowed"
            >
                {t('btn_adjust')}
            </button>
        </div>

        <div className="mt-10 max-w-3xl mx-auto bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-serif font-semibold text-gray-800 text-center mb-4">{t('ai_analysis_title')}</h3>
            <div>
                <h4 className="font-bold text-gray-900">{t('match_suitability')}</h4>
                <p className="mt-1 text-gray-700">{result.suitabilityAnalysis}</p>
            </div>
            <div className="mt-4">
                <h4 className="font-bold text-gray-900">{t('match_physiognomy')}</h4>
                <p className="mt-1 text-gray-700">{result.physiognomyReasoning}</p>
            </div>
        </div>

        <div className="mt-10 w-full max-w-xl mx-auto space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <button
                    onClick={() => onRequestFeature('fortune')}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg flex items-center justify-center gap-3"
                >
                    <SparklesIcon className="w-6 h-6" />
                    {t('btn_fortune')}
                </button>
                 <button
                    onClick={() => onRequestFeature('hairColor')}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg flex items-center justify-center gap-3"
                >
                    <PaletteIcon className="w-6 h-6" />
                    {t('btn_color')}
                </button>
            </div>
            <button
                onClick={onShowToBarber}
                className="w-full bg-gray-900 hover:bg-gray-700 text-white font-bold py-4 px-4 rounded-lg transition-colors duration-300 text-lg flex items-center justify-center gap-3"
            >
                <UsersIcon className="w-6 h-6" />
                {t('btn_show_barber')}
            </button>
            <button
                onClick={onFindBarbers}
                className="w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-4 px-4 rounded-lg transition-colors duration-300 text-lg border border-gray-300"
            >
                {t('btn_find_barbers')}
            </button>
            {canShare && (
                <button
                    onClick={handleShare}
                    className="w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg border border-gray-300 flex items-center justify-center gap-3"
                >
                    <ShareIcon className="w-5 h-5" />
                    {t('btn_share')}
                </button>
            )}
             {shareStatus && <p className="text-red-600 text-sm mt-2 text-center">{shareStatus}</p>}
        </div>

        <div className="text-center mt-12">
            <button
                onClick={onStartOver}
                className="bg-white hover:bg-gray-100 text-gray-800 font-semibold py-2 px-6 rounded-lg transition-colors duration-300 border border-gray-300"
            >
                {t('btn_start_over')}
            </button>
      </div>
    </div>
  );
};

export default MatchResult;
