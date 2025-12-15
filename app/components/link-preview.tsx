'use client';

import { useState, useRef, useEffect } from 'react';
import { Link } from '../data/links';

interface LinkPreviewProps {
  link: Link;
  children: React.ReactNode;
}

export function LinkPreview({ link, children }: LinkPreviewProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [position, setPosition] = useState<'top' | 'bottom'>('bottom');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Determine position based on viewport
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    
    setPosition(spaceBelow > 150 ? 'bottom' : 'top');
    setShowPreview(true);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setShowPreview(false);
    }, 200);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {showPreview && (
        <div
          ref={previewRef}
          className={`hidden sm:block absolute z-50 w-64 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in duration-200 ${
            position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          } left-1/2 transform -translate-x-1/2`}
          onMouseEnter={() => {
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
            }
          }}
          onMouseLeave={handleMouseLeave}
        >
          {/* Arrow */}
          <div
            className={`absolute left-1/2 transform -translate-x-1/2 w-0 h-0 ${
              position === 'top'
                ? 'bottom-0 translate-y-full border-l-8 border-r-8 border-t-8 border-transparent border-t-gray-200 dark:border-t-gray-700'
                : 'top-0 -translate-y-full border-l-8 border-r-8 border-b-8 border-transparent border-b-gray-200 dark:border-b-gray-700'
            }`}
          />
          
          {/* Preview Content */}
          <div className="relative z-10">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">
              {link.title}
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
              {link.description}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {link.external ? 'External Link' : 'Internal Link'}
              </span>
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Click to visit →
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

