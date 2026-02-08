
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface ModeSelectorProps {
  onSelect: (mode: 'recommend' | 'match') => void;
}

const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3Z" />
        <path d="M5 21L6 17" />
        <path d="M19 21L18 17" />
    </svg>
);

const LayersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
        <polyline points="2 17 12 22 22 17"></polyline>
        <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
);


const ModeSelector: React.FC<ModeSelectorProps> = ({ onSelect }) => {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-4xl text-center animate-fade-in">
      <h2 className="text-3xl font-serif font-bold tracking-tight text-gray-900 sm:text-4xl">{t('mode_select_title')}</h2>
      <p className="mt-4 text-lg leading-8 text-gray-600">{t('mode_select_subtitle')}</p>
      
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* AI Recommendation Mode */}
        <button
          onClick={() => onSelect('recommend')}
          className="group flex flex-col items-center justify-center p-8 bg-white hover:bg-gray-50 rounded-xl transition-all duration-300 border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1"
        >
          <div className="w-16 h-16 bg-gray-100 group-hover:bg-gray-800 rounded-full flex items-center justify-center transition-colors duration-300">
            <SparklesIcon className="w-8 h-8 text-gray-600 group-hover:text-white transition-colors duration-300" />
          </div>
          <h3 className="mt-6 text-xl font-serif font-bold text-gray-900">{t('mode_recommend_title')}</h3>
          <p className="mt-2 text-gray-600">{t('mode_recommend_desc')}</p>
        </button>

        {/* Match Style Mode */}
        <button
          onClick={() => onSelect('match')}
          className="group flex flex-col items-center justify-center p-8 bg-white hover:bg-gray-50 rounded-xl transition-all duration-300 border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1"
        >
          <div className="w-16 h-16 bg-gray-100 group-hover:bg-gray-800 rounded-full flex items-center justify-center transition-colors duration-300">
             <LayersIcon className="w-8 h-8 text-gray-600 group-hover:text-white transition-colors duration-300" />
          </div>
          <h3 className="mt-6 text-xl font-serif font-bold text-gray-900">{t('mode_match_title')}</h3>
          <p className="mt-2 text-gray-600">{t('mode_match_desc')}</p>
        </button>
      </div>
    </div>
  );
};

export default ModeSelector;
