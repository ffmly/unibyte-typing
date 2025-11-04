import { useState, useEffect } from 'react';
import { getTopScores, Score } from '../services/firestore';
import { ClockIcon } from '@heroicons/react/24/outline';

const Leaderboard = () => {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [mode, setMode] = useState(120); // 2 minutes (120 seconds)
  const scoresPerPage = 10;

  const fetchScores = async (selectedMode: number) => {
    try {
      setLoading(true);
      const scoresData = await getTopScores(100, selectedMode);
      // Group by username and keep only the highest score for each user
      const bestScoresMap = new Map();
      scoresData.forEach(score => {
        if (!bestScoresMap.has(score.username) || score.score > bestScoresMap.get(score.username).score) {
          bestScoresMap.set(score.username, score);
        }
      });
      // Convert map to array and sort by score descending
      const bestScores = Array.from(bestScoresMap.values()).sort((a, b) => b.score - a.score);
      setScores(bestScores);
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error('Error fetching scores:', err);
    } finally {
      setLoading(false);
    }
  };

  // Only fetch scores when mode changes or component mounts
  useEffect(() => {
    fetchScores(120); // Always use 120 seconds (2 minutes)
    setCurrentPage(1);
  }, [mode]);

  // Calculate pagination
  const indexOfLastScore = currentPage * scoresPerPage;
  const indexOfFirstScore = indexOfLastScore - scoresPerPage;
  const currentScores = scores.slice(indexOfFirstScore, indexOfLastScore);
  const totalPages = Math.ceil(scores.length / scoresPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 200px)' }}>
      {/* Mode header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-light mb-2" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          Leaderboard
        </h1>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ backgroundColor: 'var(--color-secondary)' }}>
          <ClockIcon className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
          <span className="font-mono text-sm" style={{ color: 'var(--color-text)' }}>{mode}s</span>
        </div>
      </div>
      
      {/* Main leaderboard content with scroll */}
      <main className="flex-1 bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto" style={{ borderColor: 'var(--color-primary)' }}></div>
              <p className="mt-4" style={{ color: 'var(--color-text)', opacity: 0.7 }}>Loading...</p>
            </div>
          ) : error ? (
            <div className="text-center py-16" style={{ color: 'var(--color-text)', opacity: 0.7 }}>
              {error}
            </div>
          ) : (
            <>
              {/* Table headers - sticky */}
              <div className="grid grid-cols-6 gap-4 px-6 py-3 border-b sticky top-0 z-10" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-card)' }}>
                <div className="font-semibold text-sm" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>Rank</div>
                <div className="font-semibold text-sm col-span-1" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>Name</div>
                <div className="font-semibold text-sm text-right" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>WPM</div>
                <div className="font-semibold text-sm text-right" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>Accuracy</div>
                <div className="font-semibold text-sm text-right" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>Score</div>
                <div className="font-semibold text-sm" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>Date</div>
              </div>
              
              {/* Table rows */}
              <div>
                {currentScores.map((score, index) => {
                  const rank = indexOfFirstScore + index + 1;
                  const isTopThree = rank <= 3;
                  const rowBgColor = isTopThree
                    ? (rank === 1 ? 'rgba(250, 204, 21, 0.1)' : rank === 2 ? 'rgba(229, 231, 235, 0.3)' : 'rgba(251, 191, 36, 0.05)')
                    : index % 2 === 0 ? 'transparent' : 'rgba(0, 0, 0, 0.02)';
                  
                  return (
                    <div
                      key={score.id}
                      className="grid grid-cols-6 gap-4 px-6 py-4 transition-colors duration-150 hover:bg-opacity-50"
                      style={{
                        backgroundColor: rowBgColor,
                        borderBottom: `1px solid ${isTopThree ? 'transparent' : 'var(--color-border)'}`,
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => {
                        if (!isTopThree) {
                          e.currentTarget.style.backgroundColor = 'var(--color-secondary)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isTopThree) {
                          e.currentTarget.style.backgroundColor = rowBgColor;
                        }
                      }}
                    >
                      <div className="flex items-center" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>
                        <span className="font-medium text-lg">
                          {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
                        </span>
                      </div>
                      <div className="col-span-1 font-medium" style={{ color: 'var(--color-text)', fontFamily: 'system-ui, sans-serif' }}>
                        {score.username}
                      </div>
                      <div className="text-right font-mono" style={{ color: 'var(--color-text)' }}>
                        {score.wpm}
                      </div>
                      <div className="text-right font-mono" style={{ color: 'var(--color-text)' }}>
                        {score.accuracy}%
                      </div>
                      <div className="text-right font-mono font-semibold" style={{ color: isTopThree ? 'var(--color-primary)' : 'var(--color-text)' }}>
                        {score.score}
                      </div>
                      <div className="text-sm" style={{ color: 'var(--color-text)', opacity: 0.6, fontFamily: 'system-ui, sans-serif' }}>
                        {score.timestamp.toDate().toLocaleDateString()}
                      </div>
                    </div>
                  );
                })}
              </div>
              {scores.length === 0 && (
                <div className="text-center py-16" style={{ color: 'var(--color-text)', opacity: 0.7 }}>
                  No scores yet. Be the first to set a record!
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Pagination - fixed at bottom */}
        {scores.length > 0 && (
          <div className="flex justify-center items-center gap-2 p-6 border-t" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-card)' }}>
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                color: currentPage === 1 ? 'var(--color-text)' : 'var(--color-primary)',
                backgroundColor: currentPage === 1 ? 'var(--color-secondary)' : 'transparent',
                border: `1px solid ${currentPage === 1 ? 'var(--color-border)' : 'var(--color-primary)'}`
              }}
              onMouseEnter={(e) => {
                if (currentPage !== 1) {
                  e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                  e.currentTarget.style.color = 'var(--color-bg)';
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== 1) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-primary)';
                }
              }}
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm" style={{ color: 'var(--color-text)', opacity: 0.7 }}>
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                color: currentPage === totalPages ? 'var(--color-text)' : 'var(--color-primary)',
                backgroundColor: currentPage === totalPages ? 'var(--color-secondary)' : 'transparent',
                border: `1px solid ${currentPage === totalPages ? 'var(--color-border)' : 'var(--color-primary)'}`
              }}
              onMouseEnter={(e) => {
                if (currentPage !== totalPages) {
                  e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                  e.currentTarget.style.color = 'var(--color-bg)';
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== totalPages) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-primary)';
                }
              }}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Leaderboard; 