
import React from 'react';
import { type HairColorRecommendation } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

interface HairColorModalProps {
    isOpen: boolean;
    onClose: () => void;
    recommendations: HairColorRecommendation[] | null;
    isLoading: boolean;
    onSelectColor: (color: HairColorRecommendation) => void;
}

const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const HairColorModal: React.FC<HairColorModalProps> = ({ isOpen, onClose, recommendations, isLoading, onSelectColor }) => {
    const { t } = useLanguage();
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="relative bg-white rounded-xl p-8 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors z-10"
                    aria-label="Close modal"
                >
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                 <div className="text-center mb-8">
                    <h2 className="text-3xl font-serif font-bold text-gray-900">{t('color_modal_title')}</h2>
                    <p className="mt-2 text-gray-600">{t('color_modal_desc')}</p>
                </div>

                {isLoading ? (
                    <div className="text-center py-16">
                        <LoadingSpinner />
                        <p className="mt-4 text-gray-700 text-lg">{t('loading_color')}</p>
                    </div>
                ) : recommendations && recommendations.length > 0 ? (
                    <div className="space-y-4">
                       {recommendations.map(rec => (
                           <button 
                                key={rec.name} 
                                onClick={() => onSelectColor(rec)}
                                className="w-full flex items-start gap-5 p-4 bg-gray-50 rounded-lg border border-gray-200 text-left transition-all duration-300 hover:bg-gray-100 hover:border-gray-300 hover:shadow-md"
                            >
                               <div 
                                   className="w-16 h-16 rounded-full border-2 border-gray-200 shadow-md flex-shrink-0"
                                   style={{ backgroundColor: rec.hex }}
                                />
                               <div>
                                   <h3 className="text-xl font-semibold text-gray-800">{rec.name}</h3>
                                   <p className="mt-1 text-gray-600">{rec.description}</p>
                               </div>
                           </button>
                       ))}
                    </div>
                ) : (
                     <div className="text-center py-16">
                        <p className="text-red-600">{t('color_error')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HairColorModal;
