
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const ArrowLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

const PrivacyPolicy: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t } = useLanguage();
  return (
    <div className="w-full max-w-3xl animate-fade-in text-left mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-8">
        <ArrowLeftIcon className="w-6 h-6" />
        {t('btn_back')}
      </button>

      <div className="prose lg:prose-lg max-w-none bg-gray-50 p-8 rounded-lg border border-gray-200 shadow-sm">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-4">{t('privacy_title')}</h1>
        <p className="text-lg text-gray-700 mb-6 font-medium">{t('privacy_lead')}</p>
        
        <div className="whitespace-pre-line text-gray-600 leading-relaxed">
            {t('privacy_content')}
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
