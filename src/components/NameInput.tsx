import { useState } from 'react';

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
    <div className="min-h-screen w-full flex items-center justify-center bg-[var(--color-bg)]">
      <div className="bg-[var(--color-card)] max-w-md w-full px-4 py-10 rounded-2xl shadow-lg flex flex-col items-center border border-[var(--color-border)]">
        <h2 className="text-3xl font-extrabold text-center mb-6 tracking-tight text-[var(--color-text)]" style={{ letterSpacing: '-0.03em' }}>
          Welcome to UniByte
        </h2>
        <div className="w-16 h-1 rounded-full mb-6" style={{ background: 'var(--color-primary)', opacity: 0.2 }} />
        <p className="text-center text-[var(--color-text)] mb-6 opacity-80">
          Test your typing speed and join our leaderboard!
        </p>
        {error && (
          <div className="p-3 mb-4 text-red-500 bg-red-100 dark:bg-red-900/20 rounded w-full text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5 w-full">
          <div>
            <label htmlFor="name" className="block text-sm font-semibold mb-1 text-[var(--color-text)]">
              Enter your name to start
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input bg-[var(--color-input)] border border-[var(--color-border)] text-[var(--color-text)] placeholder-gray-400"
              required
              autoComplete="name"
              placeholder="Your name"
              maxLength={20}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary w-full text-lg font-bold mt-2"
          >
            Start Typing Test
          </button>
        </form>
      </div>
    </div>
  );
};

export default NameInput;