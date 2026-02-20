import React from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface LoaderProps {
  /**
   * Size of the loader spinner
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  
  /**
   * Whether to show full screen loader with backdrop
   * @default false
   */
  fullScreen?: boolean;
  
  /**
   * Custom loading text to display below the spinner
   * If not provided, uses default translation
   */
  text?: string;
  
  /**
   * Custom className for the container
   */
  className?: string;
  
  /**
   * Whether to show loading text
   * @default true
   */
  showText?: boolean;
  
  /**
   * Custom color (defaults to pink #FF63E9)
   */
  color?: string;
}

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-12 w-12',
};

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
};

export default function Loader({
  size = 'md',
  fullScreen = false,
  text,
  className = '',
  showText = true,
  color,
}: LoaderProps) {
  const { t } = useLanguage();
  const defaultText = t('common.loading');
  const displayText = text || defaultText;
  const spinnerColor = color || '#FF63E9';

  const spinner = (
    <Loader2 
      className={`${sizeMap[size]} animate-spin`}
      style={{ color: spinnerColor }}
    />
  );

  const content = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {spinner}
      {showText && (
        <p 
          className={`mt-3 ${textSizeMap[size]} text-gray-600`}
          style={{ color: fullScreen ? '#6B7280' : undefined }}
        >
          {displayText}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-90 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

