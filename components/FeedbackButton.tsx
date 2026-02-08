
import React from 'react';

interface FeedbackButtonProps {
    onClick: () => void;
}

const MessageSquareIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
);

const FeedbackButton: React.FC<FeedbackButtonProps> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="fixed bottom-6 right-6 bg-gray-900 text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center hover:bg-gray-700 transition-colors duration-300 z-50 transform hover:scale-110"
            aria-label="Give Feedback"
        >
            <MessageSquareIcon className="w-8 h-8" />
        </button>
    );
};

export default FeedbackButton;
