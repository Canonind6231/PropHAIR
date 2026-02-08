
import React from 'react';
import { type FeedbackData } from '../types';
import Feedback from './Feedback';

interface FeedbackModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: FeedbackData) => void;
}

const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="relative bg-white rounded-xl p-8 shadow-2xl w-full max-w-lg"
                onClick={(e) => e.stopPropagation()} // Prevent clicks inside the modal from closing it
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors"
                    aria-label="Close feedback modal"
                >
                    <CloseIcon className="w-6 h-6" />
                </button>
                <Feedback onSubmit={onSubmit} />
            </div>
        </div>
    );
};

export default FeedbackModal;
