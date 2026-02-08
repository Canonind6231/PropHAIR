
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface BirthDateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (birthDate: string) => void;
    featureName: string;
    initialDate?: string | null;
}

const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);


const BirthDateModal: React.FC<BirthDateModalProps> = ({ isOpen, onClose, onSubmit, featureName, initialDate }) => {
    const { t } = useLanguage();
    const [day, setDay] = useState('');
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen && initialDate) {
            const parts = initialDate.split('/');
            if (parts.length === 3) {
                setDay(parts[0]);
                setMonth(parts[1]);
                setYear(parts[2]);
            }
        } else if (!isOpen) {
            // Reset fields when closed
            setDay('');
            setMonth('');
            setYear('');
            setError('');
        }
    }, [isOpen, initialDate]);


    if (!isOpen) return null;

    const handleSubmit = () => {
        setError('');
        const dayNum = parseInt(day, 10);
        const monthNum = parseInt(month, 10);
        const yearNum = parseInt(year, 10);

        if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
            setError('Invalid Day (1-31)');
            return;
        }
        if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
            setError('Invalid Month (1-12)');
            return;
        }
        if (isNaN(yearNum) || yearNum < 1920 || yearNum > new Date().getFullYear()) {
            setError('Invalid Year');
            return;
        }
        
        onSubmit(`${dayNum}/${monthNum}/${yearNum}`);
    };
    
    const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>, maxLength: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        if (value.length <= maxLength) {
            setter(value);
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="relative bg-white rounded-xl p-8 shadow-2xl w-full max-w-md text-center"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors"
                    aria-label="Close modal"
                >
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                <h2 className="text-2xl font-serif font-bold text-gray-900">{t('birth_modal_title')}</h2>
                <p className="mt-2 text-gray-600">{t('birth_modal_desc').replace('{featureName}', featureName)}</p>

                <div className="mt-8 grid grid-cols-3 gap-4">
                    <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2} placeholder={t('birth_day')} value={day} onChange={handleInputChange(setDay, 2)} className="p-3 text-center bg-gray-100 border border-gray-300 rounded-md text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-gray-800 focus:outline-none" />
                    <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2} placeholder={t('birth_month')} value={month} onChange={handleInputChange(setMonth, 2)} className="p-3 text-center bg-gray-100 border border-gray-300 rounded-md text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-gray-800 focus:outline-none" />
                    <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={4} placeholder={t('birth_year')} value={year} onChange={handleInputChange(setYear, 4)} className="p-3 text-center bg-gray-100 border border-gray-300 rounded-md text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-gray-800 focus:outline-none" />
                </div>
                
                {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

                <button
                    onClick={handleSubmit}
                    className="mt-8 w-full bg-gray-900 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300"
                >
                    {t('btn_confirm')}
                </button>
            </div>
        </div>
    );
};

export default BirthDateModal;
