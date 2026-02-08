
import React from 'react';
import { type BarberViewImages } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const ArrowLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

const ImageDisplay: React.FC<{ imageUrl: string, label: string }> = ({ imageUrl, label }) => (
    <div className="text-center">
        <div className="w-full aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-lg border border-gray-200">
            <img src={imageUrl} alt={label} className="w-full h-full object-cover" />
        </div>
        <h3 className="mt-4 text-xl font-serif font-semibold text-gray-800">{label}</h3>
    </div>
);


const BarberView: React.FC<{ images: BarberViewImages; onBack: () => void; }> = ({ images, onBack }) => {
  const { t } = useLanguage();
  return (
    <div className="w-full max-w-7xl animate-fade-in">
        <div className="flex justify-start mb-8">
             <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors self-start">
                <ArrowLeftIcon className="w-6 h-6" />
                {t('btn_back_to_style')}
            </button>
        </div>
        
        <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900">{t('barber_view_title')}</h2>
            <p className="mt-2 text-lg text-gray-600">{t('barber_view_desc')}</p>
        </div>
        
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <ImageDisplay imageUrl={images.front} label={t('barber_front')} />
            <ImageDisplay imageUrl={images.left} label={t('barber_left')} />
            <ImageDisplay imageUrl={images.right} label={t('barber_right')} />
            <ImageDisplay imageUrl={images.back} label={t('barber_back')} />
        </div>
    </div>
  );
};

export default BarberView;
