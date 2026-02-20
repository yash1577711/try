import React from 'react';
import { Heart } from 'lucide-react';

interface HeartIconProps {
    isFavorite: boolean;
    onClick: () => void;
    disabled?: boolean;
    className?: string;
}

const HeartIcon: React.FC<HeartIconProps> = ({ 
    isFavorite, 
    onClick, 
    disabled = false, 
    className = "" 
}) => {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`
                p-2 rounded-full transition-all duration-200 hover:scale-110
                ${isFavorite 
                    ? 'text-red-500 bg-red-50 hover:bg-red-100' 
                    : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                ${className}
            `}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            <Heart 
                className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`}
            />
        </button>
    );
};

export default HeartIcon;
