
import React from 'react';
import { type FortuneReading } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

interface FortuneResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    reading: FortuneReading | null;
    isLoading: boolean;
}

const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const Section: React.FC<{ title: string; content: string; icon: React.ReactNode }> = ({ title, content, icon }) => (
    <div>
        <h4 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
            {icon}
            {title}
        </h4>
        <p className="mt-2 text-gray-600 pl-8">{content}</p>
    </div>
);

const FortuneResultModal: React.FC<FortuneResultModalProps> = ({ isOpen, onClose, reading, isLoading }) => {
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

                {isLoading ? (
                    <div className="text-center py-16">
                        <LoadingSpinner />
                        <p className="mt-4 text-gray-700 text-lg">{t('loading_fortune')}</p>
                    </div>
                ) : reading ? (
                    <div>
                        <div className="text-center mb-8">
                             <h2 className="text-3xl font-serif font-bold text-gray-900">{reading.title}</h2>
                             <p className="mt-3 text-gray-600">{reading.overallReading}</p>
                        </div>
                        <div className="space-y-6">
                            <Section 
                                title="Work / Career" 
                                content={reading.workReading} 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
                            />
                             <Section 
                                title="Finance" 
                                content={reading.financeReading} 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                            />
                             <Section 
                                title="Love" 
                                content={reading.loveReading} 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <p className="text-red-600">{t('fortune_error')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FortuneResultModal;
