
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface ConsentModalProps {
    isOpen: boolean;
    onConsent: (hasConsented: boolean) => void;
    onPrivacyClick: () => void;
}

const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onConsent, onPrivacyClick }) => {
    const { t, language, setLanguage } = useLanguage();
    
    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black/70 z-[200] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-xl p-8 shadow-2xl w-full max-w-lg relative">
                {/* Language Toggle in Modal */}
                <div className="absolute top-6 right-6 flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                    <button 
                        onClick={() => setLanguage('th')} 
                        className={`px-2 py-1 rounded-md text-xs font-bold transition-colors ${language === 'th' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                        ไทย
                    </button>
                    <button 
                        onClick={() => setLanguage('en')} 
                        className={`px-2 py-1 rounded-md text-xs font-bold transition-colors ${language === 'en' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                        EN
                    </button>
                </div>

                <h2 className="text-2xl font-serif font-bold text-gray-900 pr-16">{t('consent_title')}</h2>
                <p className="mt-3 text-gray-600">
                    {t('consent_desc')}
                </p>

                <div className="mt-6 space-y-4 text-left">
                    <div className="flex items-start">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500 mr-3 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <div>
                            <h3 className="font-semibold text-gray-800">{t('consent_features')}</h3>
                            <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                                <li>{t('consent_features_list1')}</li>
                                <li>{t('consent_features_list2')}</li>
                                <li>{t('consent_features_list3')}</li>
                            </ul>
                        </div>
                    </div>
                     <div className="flex items-start">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500 mr-3 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <div>
                            <h3 className="font-semibold text-gray-800">{t('consent_not_collect')}</h3>
                            <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                                <li>{t('consent_not_collect_list1')}</li>
                                <li>{t('consent_not_collect_list2')}</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <p className="mt-6 text-sm text-gray-500">
                    {t('consent_read_more')} <button onClick={onPrivacyClick} className="text-gray-700 underline hover:text-gray-900">{t('privacy_policy')}</button>
                </p>

                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => onConsent(true)}
                        className="flex-1 bg-gray-900 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                    >
                        {t('btn_accept')}
                    </button>
                    <button
                        onClick={() => onConsent(false)}
                        className="flex-1 bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors border border-gray-300"
                    >
                        {t('btn_deny')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConsentModal;
