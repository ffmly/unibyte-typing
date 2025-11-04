import { useState } from 'react';
import logo from '../assets/unibyte.png';

interface NameInputProps {
  onNameSubmit: (name: string) => void;
}

const NameInput = ({ onNameSubmit }: NameInputProps) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters long');
      return;
    }

    if (trimmedName.length > 20) {
      setError('Name must be less than 20 characters');
      return;
    }

    onNameSubmit(trimmedName);
  };

  return (
    <div className="w-full max-w-md mx-auto relative">
      {/* Form container with enhanced styling */}
      <div className="bg-white w-full px-8 py-12 rounded-3xl shadow-2xl flex flex-col items-center border-2 border-[#550055] relative backdrop-blur-sm bg-opacity-95">
        {/* Enhanced gradient background effect */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-50 via-white to-pink-50 opacity-60"></div>
        
        {/* Logo inside the form with enhanced effects */}
        <div className="mb-8 relative z-10">
          <div className="absolute inset-0 bg-gradient-to-r from-[#550055] to-[#770077] rounded-full blur-2xl opacity-20 scale-150"></div>
          <img
            src={logo}
            alt="UniByte Logo"
            className="w-36 h-36 sm:w-44 sm:h-44 object-contain relative z-10 transition-all duration-500 ease-out"
            style={{
              filter: 'drop-shadow(0 20px 40px rgba(85, 0, 85, 0.3))',
              transform: 'perspective(1000px) rotateX(8deg) rotateY(-8deg)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'perspective(1000px) rotateX(3deg) rotateY(-3deg) scale(1.1) rotate(5deg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'perspective(1000px) rotateX(8deg) rotateY(-8deg)';
            }}
          />
        </div>
        
        {/* Form content with enhanced styling */}
        <div className="w-full relative z-10">
          {/* Enhanced title with gradient text */}
          <h2 className="text-4xl font-extrabold text-center mb-8 tracking-tight bg-gradient-to-r from-[#550055] via-[#660066] to-[#770077] bg-clip-text text-transparent" style={{ letterSpacing: '-0.02em' }}>
            Welcome to UniByte
          </h2>
          
          {/* Enhanced decorative separator with animation */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-1.5 rounded-full bg-gradient-to-r from-[#550055] to-[#770077] shadow-lg shadow-purple-500/50"></div>
          </div>
          
          {/* Enhanced description text */}
          <p className="text-center text-[#550055] mb-8 text-lg font-medium opacity-90 leading-relaxed">
            Test your typing speed and join our leaderboard!
          </p>
          
          {/* Enhanced error message */}
          {error && (
            <div className="p-4 mb-6 text-red-600 bg-red-50 border border-red-200 rounded-xl w-full text-center font-medium shadow-lg shadow-red-100/50 animate-pulse">
              {error}
            </div>
          )}
          
          {/* Enhanced form with better spacing and styling */}
          <form onSubmit={handleSubmit} className="space-y-6 w-full">
            <div className="relative">
              <label htmlFor="name" className="block text-sm font-bold mb-3 text-[#550055] uppercase tracking-wider">
                Enter your name to start
              </label>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#550055] to-[#770077] rounded-xl blur-sm opacity-20"></div>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input relative w-full px-6 py-4 bg-white border-2 border-[#550055] text-[#550055] placeholder-gray-400 rounded-xl font-medium text-lg focus:outline-none focus:ring-4 focus:ring-purple-200 focus:border-[#550055] transition-all duration-300 shadow-lg shadow-purple-500/10"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  maxLength={20}
                />
              </div>
            </div>
            
            {/* Enhanced button with gradient and hover effects */}
            <button
              type="submit"
              className="w-full text-lg font-bold mt-4 px-8 py-4 rounded-xl font-bold focus:outline-none focus:ring-4 focus:ring-offset-2 bg-gradient-to-r from-[#550055] to-[#660066] text-white hover:from-[#440044] hover:to-[#550055] focus:ring-purple-500 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25 active:scale-95"
            >
              <span className="flex items-center justify-center">
                Start Typing Test
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NameInput;