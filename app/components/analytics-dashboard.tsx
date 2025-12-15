'use client';

import { useState, useEffect } from 'react';
import { FaChartBar, FaTimes, FaExternalLinkAlt, FaTrash } from 'react-icons/fa';
import { analytics, LinkStats } from '../utils/analytics';

interface AnalyticsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AnalyticsDashboard({ isOpen, onClose }: AnalyticsDashboardProps) {
  const [stats, setStats] = useState<LinkStats[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);

  useEffect(() => {
    if (isOpen) {
      updateStats();
    }
  }, [isOpen]);

  const updateStats = () => {
    const linkStats = analytics.getStats();
    setStats(linkStats);
    setTotalClicks(analytics.getTotalClicks());
  };

  const handleClearAnalytics = () => {
    if (confirm('Are you sure you want to clear all analytics data? This cannot be undone.')) {
      analytics.clearAnalytics();
      updateStats();
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-blue-600 dark:text-blue-400">
              <FaChartBar size={20} />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Analytics Dashboard
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 active:scale-95 transition-all touch-manipulation"
            aria-label="Close dashboard"
            type="button"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Clicks</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalClicks}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Unique Links</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.length}</p>
          </div>
        </div>

        {/* Top Links */}
        {stats.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Most Clicked Links
              </h3>
              <button
                onClick={handleClearAnalytics}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <FaTrash size={12} />
                Clear Data
              </button>
            </div>
            <div className="space-y-2">
              {stats.map((stat, index) => (
                <div
                  key={stat.linkId}
                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-sm font-bold text-blue-600 dark:text-blue-400">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base mb-1">
                      {stat.title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>{stat.clicks} {stat.clicks === 1 ? 'click' : 'clicks'}</span>
                      {stat.lastClicked && (
                        <>
                          <span>•</span>
                          <span>Last: {formatDate(stat.lastClicked)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <a
                      href={stat.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <FaExternalLinkAlt size={16} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <span className="text-gray-300 dark:text-gray-600 inline-block mb-4">
              <FaChartBar size={48} />
            </span>
            <p className="text-gray-500 dark:text-gray-400 mb-2">No analytics data yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Start clicking links to see statistics here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

