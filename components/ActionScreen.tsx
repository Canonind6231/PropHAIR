
import React, { useState, useEffect } from 'react';
import { type HairstyleRecommendation } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ActionScreenProps {
  style: HairstyleRecommendation;
  onFindBarbers: () => void;
  onBack: () => void;
  onShowToBarber: () => void;
  onRequestFeature: (feature: 'fortune' | 'hairColor') => void;
}

const ArrowLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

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


const ActionScreen: React.FC<ActionScreenProps> = ({ style, onFindBarbers, onBack, onShowToBarber, onRequestFeature }) => {
  const { t } = useLanguage();
  const [canShare, setCanShare] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  useEffect(() => {
    // Check for Web Share API support on component mount
    if (navigator.share) {
        setCanShare(true);
    }
  }, []);

  const handleShare = async () => {
    if (!style.generatedImage) return;
    setShareStatus('');

    try {
        const response = await fetch(style.generatedImage);
        const blob = await response.blob();
        const filename = `hairstyle_${style.name.replace(/\s+/g, '_')}.png`;
        const file = new File([blob], filename, { type: blob.type });
        
        const shareData = {
            title: 'AI Hair Stylist',
            text: `My new hairstyle from AI Hair Stylist!`,
            files: [file],
        };

        if (navigator.canShare && navigator.canShare(shareData)) {
            await navigator.share(shareData);
        } else {
             // Fallback for browsers that support share but not files
             await navigator.share({
                title: 'AI Hair Stylist',
                text: `My new hairstyle "${style.name}" from AI Hair Stylist!`,
             });
        }
    } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
             console.error('Error sharing:', error);
             setShareStatus('Error sharing. Please try again.');
             setTimeout(() => setShareStatus(''), 3000);
        }
    }
  };


  return (
    <div className="w-full max-w-4xl animate-fade-in text-center">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6 self-start">
            <ArrowLeftIcon className="w-6 h-6" />
            {t('btn_back')}
        </button>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900">{t('action_final_style')}</h2>
        <h3 className="text-gray-800 text-3xl font-serif font-bold mt-1">{style.name}</h3>

        <div className="mt-8 w-full max-w-xl mx-auto aspect-square rounded-xl overflow-hidden shadow-lg border border-gray-200 relative">
            {style.generatedImage && (
                <img 
                    src={style.generatedImage} 
                    alt={`Selected style: ${style.name}`}
                    className="w-full h-full object-cover"
                />
            )}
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
    </div>
  );
};

export default ActionScreen;
