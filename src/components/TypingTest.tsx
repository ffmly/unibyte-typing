import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { saveScore } from '../services/firestore';

// Large word list for random generation
const WORDS = [
  'the', 'quick', 'brown', 'fox', 'jumps', 'over', 'lazy', 'dog', 'pack', 'my', 'box', 'with', 'five', 'dozen', 'liquor', 'jugs',
  'how', 'vexingly', 'daft', 'zebras', 'jump', 'success', 'future', 'believe', 'beauty', 'dreams', 'innovation', 'distinguishes',
  'between', 'leader', 'follower', 'internet', 'collection', 'things', 'numerous', 'communications', 'networks', 'speak', 'same',
  'digital', 'language', 'programming', 'art', 'telling', 'another', 'human', 'wants', 'computer', 'predict', 'implement', 'yourself',
  'final', 'failure', 'fatal', 'courage', 'continue', 'counts', 'great', 'work', 'love', 'what', 'do', 'system', 'here', 'where', 'turn',
  'down', 'interest', 'plan', 'problem', 'long', 'early', 'write', 'new', 'go', 'work', 'number', 'nation', 'about', 'also', 'hold', 'if',
  'call', 'just', 'around', 'real', 'for', 'fact', 'against', 'then', 'here', 'turn', 'down', 'interest', 'plan', 'problem', 'long', 'early',
  'write', 'new', 'go', 'work', 'number', 'nation', 'about', 'also', 'hold', 'if', 'call', 'just', 'around', 'real', 'for', 'fact', 'against',
  'then', 'system', 'here', 'where', 'turn', 'down', 'interest', 'plan', 'problem', 'long', 'early', 'write', 'new', 'go', 'work', 'number',
  'nation', 'about', 'also', 'hold', 'if', 'call', 'just', 'around', 'real', 'for', 'fact', 'against', 'then', 'system', 'here', 'where',
  // ... (add more words as needed)
];
const PUNCTUATION = [',', '.', '?', '!', ';', ':'];
const NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

interface TypingTestProps {
  mode: number;
  punctuation: boolean;
  numbers: boolean;
  onTypingActive?: (active: boolean) => void;
  userName: string;
}

function getRandomWord(punctuation: boolean, numbers: boolean) {
  let word = WORDS[Math.floor(Math.random() * WORDS.length)];
  if (numbers && Math.random() < 0.15) {
    word = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
  }
  if (punctuation && Math.random() < 0.2) {
    word += PUNCTUATION[Math.floor(Math.random() * PUNCTUATION.length)];
  }
  return word;
}

function generateWords(count: number, punctuation: boolean, numbers: boolean) {
  return Array.from({ length: count }, () => getRandomWord(punctuation, numbers)).join(' ');
}

const TypingTest = forwardRef(({ mode, punctuation, numbers, onTypingActive, userName }: TypingTestProps, ref) => {
  const [words, setWords] = useState('');
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(mode);
  const [isActive, setIsActive] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [showResults, setShowResults] = useState(false);
  const typingAreaRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const currentLineRef = useRef<HTMLDivElement | null>(null);

  // Always have enough words for the timer (estimate 2 words per second)
  const INITIAL_WORD_COUNT = 150;

  // Generate new words when mode, punctuation, or numbers change
  useEffect(() => {
    setWords(generateWords(INITIAL_WORD_COUNT, punctuation, numbers));
    setInput('');
    setTimeLeft(mode);
    setIsActive(false);
    setWpm(0);
    setAccuracy(100);
    setShowResults(false);
    setStartTime(null);
    setEndTime(null);
  }, [mode, punctuation, numbers]);

  // Add more words if user is close to the end
  useEffect(() => {
    if (words.split(' ').length - input.trim().split(' ').length < 10) {
      setWords((prev) => prev + ' ' + generateWords(20, punctuation, numbers));
    }
  }, [input, words, punctuation, numbers]);

  useEffect(() => {
    let interval: number | undefined;
    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setEndTime(Date.now());
      handleTestComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Focus typing area on mount
  useEffect(() => {
    typingAreaRef.current?.focus();
  }, [showResults, mode, punctuation, numbers]);

  // End test if all words are typed
  useEffect(() => {
    const trimmedInput = input.trim();
    const trimmedWords = words.trim();
    if (
      trimmedInput.length > 0 &&
      trimmedInput.length >= trimmedWords.length &&
      trimmedInput === trimmedWords.slice(0, trimmedInput.length)
    ) {
      setEndTime(Date.now());
      handleTestComplete();
    }
  }, [input, words]);

  // Scroll current line into view when it changes
  useEffect(() => {
    if (currentLineRef.current) {
      currentLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [input]);

  // Handle key events for direct typing
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (showResults || timeLeft === 0) return;
    if (!isActive) {
      setIsActive(true);
      if (onTypingActive) onTypingActive(true);
      if (!startTime) setStartTime(Date.now());
    }
    if (e.key === 'Backspace') {
      setInput((prev) => prev.slice(0, -1));
      calculateStats(input.slice(0, -1));
      e.preventDefault();
      return;
    }
    // Only add a space if the user types it (no auto-insert)
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      setInput((prev) => prev + e.key);
      calculateStats(input + e.key);
      e.preventDefault();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  const handleTypingAreaClick = () => {
    inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    calculateStats(e.target.value);
  };

  // Character-based stats and accuracy (MonkeyType style)
  const calculateStats = (currentInput: string) => {
    const wordsArr = words.split(' ');
    const inputWords = currentInput.split(' ');
    let totalChars = 0;
    let correctChars = 0;

    // Completed words (except current)
    for (let w = 0; w < inputWords.length - 1; w++) {
      const word = wordsArr[w] || '';
      const inputWord = inputWords[w] || '';
      const maxLen = Math.max(word.length, inputWord.length);
      for (let c = 0; c < maxLen; c++) {
        totalChars++;
        if (inputWord[c] === word[c]) {
          correctChars++;
        }
        // else: incorrect or missing char
      }
    }
    // Current word (per-character, only up to input length)
    const currentWordIdx = inputWords.length - 1;
    const currentWord = wordsArr[currentWordIdx] || '';
    const currentInputWord = inputWords[currentWordIdx] || '';
    for (let c = 0; c < currentInputWord.length; c++) {
      totalChars++;
      if (currentInputWord[c] === currentWord[c]) {
        correctChars++;
      }
    }
    const currentAccuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    // WPM: (characters typed / 5) / elapsedMinutes
    const charsTyped = currentInput.length;
    let elapsedMs = 0;
    if (startTime) {
      elapsedMs = (endTime ? endTime : Date.now()) - startTime;
    } else {
      elapsedMs = 0;
    }
    const elapsedMinutes = elapsedMs > 0 ? elapsedMs / 1000 / 60 : (mode - timeLeft) / 60;
    const currentWpm = elapsedMinutes > 0 ? Math.round((charsTyped / 5) / elapsedMinutes) : 0;
    const currentScore = Math.round(currentWpm * (currentAccuracy / 100));
    setWpm(currentWpm);
    setAccuracy(currentAccuracy);
    setScore(currentScore);
  };

  const handleTestComplete = async () => {
    setIsActive(false);
    if (onTypingActive) onTypingActive(false);
    setShowResults(true);
    setSaveStatus('saving');
    try {
      // Generate a consistent userId based on username (no timestamp)
      // This ensures the same user always gets the same ID
      const userId = `name_${userName.toLowerCase().replace(/\s+/g, '_')}`;
      await saveScore({
        userId,
        username: userName,
        wpm,
        accuracy,
        mode,
        score,
      });
      console.log('Score saved successfully for user:', userName);
      setSaveStatus('saved');
    } catch (error) {
      console.error('Error saving score:', error);
      setSaveStatus('error');
    }
  };

  const resetTest = () => {
    setInput('');
    setTimeLeft(mode);
    setIsActive(false);
    if (onTypingActive) onTypingActive(false);
    setWpm(0);
    setAccuracy(100);
    setShowResults(false);
    setSaveStatus(null);
    setWords(generateWords(INITIAL_WORD_COUNT, punctuation, numbers));
    typingAreaRef.current?.focus();
  };

  useImperativeHandle(ref, () => ({
    resetTest,
  }));

  // Improved typing area: highlight correct/incorrect letters, show caret, highlight current character
  const renderTypingText = () => {
    const wordsArr = words.split(' ');
    const inputWords = input.split(' ');
    const currentWordIdx = inputWords.length - 1;
    // Group words into lines of 6 words per line
    const wordsPerLine = 6;
    const lines = [];
    for (let i = 0; i < wordsArr.length; i += wordsPerLine) {
      lines.push(wordsArr.slice(i, i + wordsPerLine));
    }
    // Find the current line index
    let wordCount = 0;
    let currentLineIdx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (currentWordIdx < wordCount + lines[i].length) {
        currentLineIdx = i;
        break;
      }
      wordCount += lines[i].length;
    }
    return (
      <div
        ref={typingAreaRef}
        tabIndex={0}
        className="w-full flex flex-col items-center justify-center outline-none"
        style={{ minHeight: '180px', width: '100%', boxSizing: 'border-box', outline: 'none', border: 'none', boxShadow: 'none', background: 'none' }}
        onKeyDown={handleKeyDown}
        onClick={handleTypingAreaClick}
      >
        {/* Visually hidden input for mobile keyboard support */}
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          className="absolute opacity-0 pointer-events-none w-0 h-0"
          tabIndex={-1}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <div
          className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-mono flex flex-col gap-y-2 px-4 sm:px-8 py-10 my-8 w-full max-w-4xl mx-auto break-words max-h-56 overflow-y-auto h-48 sm:h-auto hide-scrollbar"
          style={{ wordBreak: 'break-word', lineHeight: '2.2rem', letterSpacing: '0.03em', border: 'none', boxShadow: 'none', outline: 'none', background: 'none' }}
        >
          {lines.map((lineWords, lineIdx) => {
            const isCurrentLine = lineIdx === currentLineIdx;
            const lineRef = isCurrentLine ? currentLineRef : undefined;
            // Calculate word indices for this line
            const startWordIdx = lineIdx * wordsPerLine;
            return (
              <div key={lineIdx} ref={lineRef} className="flex flex-row flex-wrap gap-x-2">
                {lineWords.map((word, wIdx) => {
                  const globalWordIdx = startWordIdx + wIdx;
                  let chars = word.split('');
                  let inputWord = inputWords[globalWordIdx] || '';
                  // Previous words: highlight per character, missing chars as red
                  if (globalWordIdx < currentWordIdx) {
                    return (
                      <span key={wIdx} className="mr-2">
                        {chars.map((char, cIdx) => {
                          let style = '';
                          let isCorrect = false;
                          if (cIdx < inputWord.length) {
                            isCorrect = inputWord[cIdx] === char;
                            style = isCorrect
                              ? 'text-green-400 transition-all duration-200 ease-out'
                              : 'text-red-400 underline transition-all duration-200 ease-out';
                          } else {
                            style = 'text-red-400 underline transition-all duration-200 ease-out'; // missing char is red
                          }
                          return (
                            <span
                              key={cIdx}
                              className={`${style} ${isCorrect && cIdx === inputWord.length - 1 ? 'animate-pulse' : ''}`}
                              style={{
                                textShadow: isCorrect ? '0 0 8px rgba(34, 197, 94, 0.3)' : '0 0 8px rgba(239, 68, 68, 0.3)',
                                transform: isCorrect ? 'scale(1.02)' : 'scale(1)',
                                transition: 'all 0.2s ease-out'
                              }}
                            >
                              {char}
                            </span>
                          );
                        })}
                        {/* Show extra chars if user overtyped */}
                        {inputWord.length > chars.length && inputWord.slice(chars.length).split('').map((char, idx) => (
                          <span
                            key={chars.length + idx}
                            className="text-red-400 underline transition-all duration-200 ease-out"
                            style={{
                              textShadow: '0 0 8px rgba(239, 68, 68, 0.3)',
                              animation: 'shake 0.3s ease-in-out'
                            }}
                          >
                            {char}
                          </span>
                        ))}
                      </span>
                    );
                  }
                  // Current word: compare per character
                  if (globalWordIdx === currentWordIdx) {
                    return (
                      <span key={wIdx} className="mr-2">
                        {chars.map((char, cIdx) => {
                          let style = '';
                          let isTyped = cIdx < inputWord.length;
                          let isCorrect = isTyped && inputWord[cIdx] === char;
                          
                          if (isTyped) {
                            style = isCorrect
                              ? 'text-green-400 transition-all duration-150 ease-out'
                              : 'text-red-400 underline transition-all duration-150 ease-out';
                          } else if (cIdx === inputWord.length && isActive) {
                            style = 'border-l-4 border-yellow-400 animate-pulse'; // caret
                          } else {
                            style = 'text-gray-400 transition-all duration-150 ease-out';
                          }
                          
                          return (
                            <span
                              key={cIdx}
                              className={style}
                              style={{
                                textShadow: isCorrect ? '0 0 6px rgba(34, 197, 94, 0.4)' :
                                           isTyped && !isCorrect ? '0 0 6px rgba(239, 68, 68, 0.4)' : 'none',
                                transform: isTyped ? (isCorrect ? 'scale(1.05)' : 'scale(0.95)') : 'scale(1)',
                                transition: 'all 0.15s ease-out',
                                opacity: isTyped ? 1 : 0.7
                              }}
                            >
                              {char}
                            </span>
                          );
                        })}
                        {/* Show extra chars if user overtyped */}
                        {inputWord.length > chars.length && inputWord.slice(chars.length).split('').map((char, idx) => (
                          <span
                            key={chars.length + idx}
                            className="text-red-400 underline transition-all duration-150 ease-out"
                            style={{
                              textShadow: '0 0 6px rgba(239, 68, 68, 0.4)',
                              animation: 'shake 0.3s ease-in-out',
                              transform: 'scale(0.9)'
                            }}
                          >
                            {char}
                          </span>
                        ))}
                      </span>
                    );
                  }
                  // Future words: neutral
                  return (
                    <span
                      key={wIdx}
                      className="mr-2 text-gray-400 transition-all duration-300 ease-out"
                      style={{
                        opacity: 0.6,
                        transition: 'opacity 0.3s ease-out'
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full" style={{ background: 'none', boxShadow: 'none', width: '100vw', boxSizing: 'border-box', marginBottom: 0, border: 'none', outline: 'none' }}>
      {!showResults ? (
        <>
          <div className="mb-4 text-right w-full max-w-3xl mx-auto pr-2 sm:pr-4 md:pr-8">
            <span className="text-2xl font-bold">{timeLeft}s</span>
          </div>
          <div className="mb-6 w-full flex justify-center">
            {renderTypingText()}
          </div>
          <div className="mt-4 flex justify-between text-gray-400 w-full max-w-3xl mx-auto px-2 sm:px-4 md:px-8">
            <span>WPM: {wpm}</span>
            <span>Accuracy: {accuracy}%</span>
          </div>
        </>
      ) : (
        <div className="text-center w-full">
          <h2 className="text-2xl font-bold mb-4">Test Complete!</h2>
          <div className="mb-6">
            <p className="text-xl">Your WPM: {wpm}</p>
            <p className="text-xl">Accuracy: {accuracy}%</p>
            <p className="text-xl">Score: {score}</p>
          </div>
          
          {/* Score saving status */}
          {saveStatus === 'saving' && (
            <div className="mb-4 p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <p className="text-blue-600 dark:text-blue-400">Saving your score...</p>
            </div>
          )}
          
          {saveStatus === 'saved' && (
            <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <p className="text-green-600 dark:text-green-400">✅ Score saved to leaderboard!</p>
            </div>
          )}
          
          {saveStatus === 'error' && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 rounded-lg">
              <p className="text-red-600 dark:text-red-400">❌ Failed to save score. Please try again.</p>
            </div>
          )}
          
          <button
            onClick={resetTest}
            className="px-6 py-2 bg-yellow-500 text-gray-900 rounded-lg hover:bg-yellow-400 font-bold min-w-[120px]"
            style={{ color: 'var(--color-bg)' }}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
});

export default TypingTest; 