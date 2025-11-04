import { Cog6ToothIcon, InformationCircleIcon, TrophyIcon } from '@heroicons/react/24/outline';
import logo from '../assets/unibyte.png';

interface TopBarProps {
  onSettingsClick: () => void;
  onLeaderboardClick: () => void;
  onTypeClick: () => void;
  punctuation: boolean;
  setPunctuation: (val: boolean) => void;
  numbers: boolean;
  setNumbers: (val: boolean) => void;
  showLeaderboard: boolean;
  hideIcons?: boolean;
}

const TopBar = ({ onSettingsClick, onLeaderboardClick, onTypeClick, punctuation, setPunctuation, numbers, setNumbers, showLeaderboard, hideIcons }: TopBarProps) => {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex flex-row items-center justify-between px-1 py-1 border-b shadow-md sm:px-8 sm:py-3 overflow-x-auto"
      style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
      <div className="flex items-center gap-1 sm:gap-2 min-w-0">
        <div className="flex items-center gap-2">
          {/* 3D Logo */}
          <img
            src={logo}
            alt="UniByte Logo"
            className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
            style={{
              filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))',
              transform: 'perspective(1000px) rotateX(15deg) rotateY(-15deg)',
              transition: 'transform 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'perspective(1000px) rotateX(10deg) rotateY(-10deg) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'perspective(1000px) rotateX(15deg) rotateY(-15deg)';
            }}
          />
          <span
            className="flex items-center gap-1 sm:gap-2 text-base sm:text-2xl font-bold tracking-tight cursor-pointer select-none px-1 sm:px-3 py-0.5 sm:py-1 text-[var(--color-primary)]"
            onClick={onTypeClick}
            style={{ userSelect: 'none', background: 'none', boxShadow: 'none', border: 'none' }}
          >
            UniByte
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4 sm:w-6 sm:h-6 ml-1 sm:ml-2 text-[var(--color-primary)]" style={{ display: 'inline', verticalAlign: 'middle' }}>
            <rect x="3" y="5" width="18" height="14" rx="2" strokeWidth="2" />
            <rect x="7" y="15" width="2" height="2" rx="0.5" strokeWidth="2" />
            <rect x="11" y="15" width="2" height="2" rx="0.5" strokeWidth="2" />
            <rect x="15" y="15" width="2" height="2" rx="0.5" strokeWidth="2" />
          </svg>
        </span>
        </div>
        <div className={hideIcons ? 'fade-icons' : ''} style={{ display: 'flex', alignItems: 'center', gap: '4px', transition: 'opacity 0.5s', opacity: hideIcons ? 0 : 1 }}>
          <button onClick={onLeaderboardClick} className={`ml-1 sm:ml-4 focus:outline-none rounded ${showLeaderboard ? 'bg-[var(--color-primary)] text-[var(--color-bg)] font-bold shadow' : 'bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-primary)]'}`}>
            <TrophyIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <InformationCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 ml-1 sm:ml-2 text-[var(--color-primary)]" />
        </div>
      </div>
      <div className={hideIcons ? 'fade-icons' : ''} style={{ display: 'flex', alignItems: 'center', gap: '2px', transition: 'opacity 0.5s', opacity: hideIcons ? 0 : 1, minWidth: 0 }}>
        {(!showLeaderboard) && (
          <>
            <span className="hidden xs:inline text-[var(--color-primary)] font-bold text-xs sm:text-base">time</span>
            <div
              className="ml-1 sm:ml-4 px-1 py-0.5 rounded text-xs sm:text-base bg-[var(--color-primary)] text-[var(--color-bg)] font-bold"
            >
              120
            </div>
            <span className="text-gray-400 text-xs sm:text-base">@</span>
            <button
              className={`px-1 py-0.5 rounded border-2 transition-colors duration-200 text-xs sm:text-base ${punctuation ? 'bg-[var(--color-primary)] text-[var(--color-bg)] border-[var(--color-primary)] font-bold' : 'bg-[var(--color-card)] text-[var(--color-primary)] border-[var(--color-primary)] hover:border-[var(--color-primary)]'}`}
              onClick={() => setPunctuation(!punctuation)}
            >
              <span className="hidden xs:inline">punctuation</span>
              <span className="inline xs:hidden">@</span>
            </button>
            <span className="text-gray-400 text-xs sm:text-base">#</span>
            <button
              className={`px-1 py-0.5 rounded border-2 transition-colors duration-200 text-xs sm:text-base ${numbers ? 'bg-[var(--color-primary)] text-[var(--color-bg)] border-[var(--color-primary)] font-bold' : 'bg-[var(--color-card)] text-[var(--color-primary)] border-[var(--color-primary)] hover:border-[var(--color-primary)]'}`}
              onClick={() => setNumbers(!numbers)}
            >
              <span className="hidden xs:inline">numbers</span>
              <span className="inline xs:hidden">#</span>
            </button>
          </>
        )}
        <button onClick={onSettingsClick} className="ml-1 sm:ml-6 p-1 sm:p-2 rounded bg-[var(--color-card)] hover:bg-[var(--color-primary)] border border-[var(--color-primary)] transition-colors flex-shrink-0">
          <Cog6ToothIcon className="w-4 h-4 sm:w-6 sm:h-6 text-[var(--color-primary)] transition-colors" />
        </button>
      </div>
    </nav>
  );
};

export default TopBar; 