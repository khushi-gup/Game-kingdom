
import React from 'react';

interface SparkyBuddyProps {
  message: string;
  isThinking?: boolean;
}

const SparkyBuddy: React.FC<SparkyBuddyProps> = ({ message, isThinking }) => {
  return (
    <div className="flex flex-col items-center mb-8">
      <div className={`w-32 h-32 bg-blue-400 rounded-full border-4 border-white shadow-xl flex items-center justify-center float-anim relative overflow-hidden`}>
         {/* Sparky's Face */}
         <div className="flex flex-col items-center">
            <div className="flex gap-3 mb-2">
              <div className={`w-3 h-3 bg-white rounded-full ${isThinking ? 'animate-bounce' : ''}`}></div>
              <div className={`w-3 h-3 bg-white rounded-full ${isThinking ? 'animate-bounce delay-100' : ''}`}></div>
            </div>
            <div className="w-8 h-2 bg-white rounded-full"></div>
         </div>
         {isThinking && (
           <div className="absolute inset-0 bg-white/20 animate-pulse flex items-center justify-center">
             <span className="text-xs font-bold text-blue-800">THINKING...</span>
           </div>
         )}
      </div>
      <div className="mt-4 bg-white p-4 rounded-2xl shadow-lg relative border-2 border-blue-100 max-w-sm text-center">
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-t-2 border-l-2 border-blue-100 rotate-45"></div>
        <p className="text-lg font-medium text-slate-700">{message}</p>
      </div>
    </div>
  );
};

export default SparkyBuddy;
