
import React, { useState } from 'react';
import { type FeedbackData } from '../types';

interface FeedbackProps {
    onSubmit: (data: FeedbackData) => void;
}

const StarIcon: React.FC<{ filled: boolean, onClick: () => void }> = ({ filled, onClick }) => (
    <svg 
        onClick={onClick}
        className={`w-10 h-10 cursor-pointer transition-colors ${filled ? 'text-yellow-400' : 'text-gray-300 hover:text-gray-400'}`} 
        fill="currentColor" 
        viewBox="0 0 20 20"
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);


const Feedback: React.FC<FeedbackProps> = ({ onSubmit }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        if (rating > 0) {
            onSubmit({ rating, comment });
        }
    };
    
    return (
        <div className="w-full text-center">
            <h2 className="text-3xl font-serif font-bold text-gray-900">Share Your Feedback</h2>
            <p className="mt-2 text-gray-600">How was your experience with our AI stylist?</p>

            <div className="my-8 flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon 
                        key={star}
                        filled={star <= rating}
                        onClick={() => setRating(star)}
                    />
                ))}
            </div>

            <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us more... (optional)"
                className="w-full h-32 p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-800 transition-colors"
            />
            
            <div className="mt-8">
                <button
                    onClick={handleSubmit}
                    disabled={rating === 0}
                    className="w-full bg-gray-900 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                    Submit Feedback
                </button>
            </div>
        </div>
    );
};

export default Feedback;