
import React from 'react';
import { GameMode } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  onHomeClick: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onHomeClick }) => {
  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <header className="flex justify-between items-center mb-8">
        <button 
          onClick={onHomeClick}
          className="bg-white hover:bg-yellow-100 p-4 rounded-3xl shadow-lg transition-all transform hover:scale-110 flex items-center gap-2"
        >
          <span className="text-3xl">🏠</span>
          <span className="text-xl font-bold text-yellow-600 hidden md:inline">WonderWorld</span>
        </button>
        <div className="flex gap-4">
          <div className="bg-white px-6 py-2 rounded-full shadow-md text-purple-600 font-bold">
            🌟 Level 1
          </div>
        </div>
      </header>
      <main className="bg-white/80 backdrop-blur-sm rounded-[3rem] p-6 md:p-12 shadow-2xl min-h-[70vh]">
        {children}
      </main>
    </div>
  );
};

export default Layout;
