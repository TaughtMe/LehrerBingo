import React from 'react';
import { BingoItem } from '../types';

interface BingoCardProps {
  items: BingoItem[];
  markedIds: string[];
  onToggle: (id: string) => void;
  disabled: boolean;
}

const BingoCard: React.FC<BingoCardProps> = ({ items, markedIds, onToggle, disabled }) => {
  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-md aspect-square p-2 bg-white rounded-xl shadow-xl border-4 border-indigo-100">
      {items.map((item) => {
        const isMarked = markedIds.includes(item.id);
        return (
          <button
            key={item.id}
            onClick={() => !disabled && onToggle(item.id)}
            className={`
              relative flex items-center justify-center p-2 text-center rounded-lg transition-all duration-300 transform
              ${disabled ? 'cursor-default' : 'hover:scale-[1.02] active:scale-95 cursor-pointer'}
              ${isMarked 
                ? 'bg-indigo-500 text-white shadow-inner scale-[0.98]' 
                : 'bg-indigo-50 text-indigo-900 shadow-sm hover:bg-indigo-100'}
            `}
          >
            <span className={`text-xs sm:text-sm md:text-base font-medium leading-tight select-none hand-font ${isMarked ? 'line-through opacity-90' : ''}`}>
              {item.text}
            </span>
            
            {isMarked && (
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="w-12 h-12 border-4 border-red-400 rounded-full opacity-60 transform -rotate-12 mix-blend-multiply"></div>
               </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default BingoCard;
