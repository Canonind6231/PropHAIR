
import React from 'react';
import { type HairstyleRecommendation } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

interface HairstyleCardProps {
  recommendation: HairstyleRecommendation;
  onSelect: () => void;
  isGenerating?: boolean;
}

const HairstyleCard: React.FC<HairstyleCardProps> = ({ recommendation, onSelect, isGenerating }) => {
    const { t } = useLanguage();
    const { rank, name, description, generatedImage, physiognomyReasoning } = recommendation;
    const isBestMatch = rank === 1;
    const isCustomStyle = rank === 5;

    return (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col h-full transition-shadow duration-300 hover:shadow-xl relative">
            {/* Badge for rank */}
            {isCustomStyle ? (
                 <div className="absolute top-3 left-3 bg-gray-800 text-white text-sm font-bold px-3 py-1 rounded-full z-10 shadow-md flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    {t('badge_custom')}
                </div>
            ) : isBestMatch ? (
                 <div className="absolute top-3 left-3 bg-yellow-400 text-gray-900 text-sm font-bold px-3 py-1 rounded-full z-10 shadow-md flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    {t('badge_best_match')}
                </div>
            ) : (
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-gray-800 font-bold w-10 h-10 flex items-center justify-center rounded-full shadow-md z-10 text-lg border border-gray-200">
                    #{rank}
                </div>
            )}

            <div className="w-full aspect-square bg-gray-100">
                {isGenerating ? (
                    <div className="w-full h-full flex items-center justify-center">
                        <LoadingSpinner />
                    </div>
                ) : generatedImage ? (
                    <img src={generatedImage} alt={`Generated image of ${name}`} className="w-full h-full object-cover object-top" />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-500">{t('card_placeholder')}</p>
                    </div>
                )}
            </div>
            <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-2xl font-serif font-bold text-gray-900">{name}</h3>
                <p className="mt-2 text-gray-600 flex-grow">{description}</p>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="font-semibold text-gray-800">{t('card_physiognomy_perspective')}</h4>
                    <p className="mt-1 text-sm text-gray-600">{physiognomyReasoning}</p>
                </div>

                <button
                    onClick={onSelect}
                    disabled={!generatedImage}
                    className="mt-8 w-full bg-gray-900 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {t('btn_select_style')}
                </button>
            </div>
        </div>
    );
};

export default HairstyleCard;
