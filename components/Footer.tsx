
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface FooterProps {
    onPrivacyClick: () => void;
}

const Footer: React.FC<FooterProps> = ({ onPrivacyClick }) => {
  const { t } = useLanguage();
  return (
    <footer className="w-full bg-gray-50 mt-auto border-t border-gray-200">
      <div className="container mx-auto px-4 py-4 text-center text-gray-500">
        <p>{t('footer_text')}</p>
        <button onClick={onPrivacyClick} className="text-sm text-gray-500 hover:text-gray-800 underline mt-2">
            {t('privacy_policy')}
        </button>
      </div>
    </footer>
  );
};

export default Footer;
