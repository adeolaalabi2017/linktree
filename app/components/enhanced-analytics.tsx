'use client';

import { useState, useEffect, useMemo } from 'react';
import { FaChartBar, FaTimes, FaDownload, FaCalendar } from 'react-icons/fa';
import { analytics, LinkStats, LinkClick } from '../utils/analytics';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface EnhancedAnalyticsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EnhancedAnalytics({ isOpen, onClose }: EnhancedAnalyticsProps) {
  const [stats, setStats] = useState<LinkStats[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      updateStats();
      const today = new Date();
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(today.getDate() - 30);
      setEndDate(today.toISOString().split('T')[0]);
      setStartDate(thirtyDaysAgo.toISOString().split('T')[0]);
    }
  }, [isOpen]);

  const updateStats = () => {
    const linkStats = analytics.getStats();
    setStats(linkStats);
    setTotalClicks(analytics.getTotalClicks());
  };

  const getDateRangeDates = () => {
    const today = new Date();
    const dates: { start: Date; end: Date } = { start: new Date(), end: today };

    switch (dateRange) {
      case '7d':
        dates.start = new Date(today);
        dates.start.setDate(today.getDate() - 7);
        break;
      case '30d':
        dates.start = new Date(today);
        dates.start.setDate(today.getDate() - 30);
        break;
      case '90d':
        dates.start = new Date(today);
        dates.start.setDate(today.getDate() - 90);
        break;
      case 'all':
        dates.start = new Date(0);
        break;
    }

    return dates;
  };

  const getFilteredStats = () => {
    if (dateRange === 'all') return stats;
    
    const { start, end } = getDateRangeDates();
    const filteredClicks = analytics.getClicksByDateRange(start, end);
    
    const statsMap = new Map<string, LinkStats>();
    filteredClicks.forEach((click) => {
      const existing = statsMap.get(click.linkId);
      if (existing) {
        existing.clicks++;
      } else {
        statsMap.set(click.linkId, {
          linkId: click.linkId,
          title: click.title,
          url: click.url,
          clicks: 1,
          lastClicked: click.timestamp,
        });
      }
    });

    return Array.from(statsMap.values()).sort((a, b) => b.clicks - a.clicks);
  };

  const getClickTrends = () => {
    const { start, end } = getDateRangeDates();
    const filteredClicks = analytics.getClicksByDateRange(start, end);
    
    const dailyClicks = new Map<string, number>();
    filteredClicks.forEach((click) => {
      const date = new Date(click.timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      dailyClicks.set(date, (dailyClicks.get(date) || 0) + 1);
    });

    return Array.from(dailyClicks.entries())
      .map(([date, clicks]) => ({ date, clicks }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const exportData = (format: 'csv' | 'json') => {
    const { start, end } = getDateRangeDates();
    const filteredClicks = analytics.getClicksByDateRange(start, end);
    const filteredStats = getFilteredStats();

    if (format === 'csv') {
      const csv = [
        'Link Title,URL,Clicks,Last Clicked',
        ...filteredStats.map((stat) =>
          `"${stat.title}","${stat.url}",${stat.clicks},"${stat.lastClicked ? new Date(stat.lastClicked).toLocaleString() : 'N/A'}"`
        ),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const json = JSON.stringify(
        {
          dateRange,
          totalClicks: filteredClicks.length,
          stats: filteredStats,
          clicks: filteredClicks,
        },
        null,
        2
      );

      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${dateRange}-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const filteredStats = getFilteredStats();
  const trends = getClickTrends();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-blue-600 dark:text-blue-400">
              <FaChartBar size={24} />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Enhanced Analytics
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 active:scale-95 transition-all"
            aria-label="Close dashboard"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Date Range Selector */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <FaCalendar className="text-gray-400" size={16} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Date Range:</span>
          </div>
          <div className="flex gap-2">
            {(['7d', '30d', '90d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg transition-all ${
                  dateRange === range
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {range === 'all' ? 'All Time' : range.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => exportData('csv')}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <FaDownload size={14} />
              Export CSV
            </button>
            <button
              onClick={() => exportData('json')}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FaDownload size={14} />
              Export JSON
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Clicks</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {analytics.getClicksByDateRange(getDateRangeDates().start, getDateRangeDates().end).length}
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Unique Links</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{filteredStats.length}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Clicks/Link</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {filteredStats.length > 0
                ? Math.round(
                    analytics.getClicksByDateRange(getDateRangeDates().start, getDateRangeDates().end).length /
                      filteredStats.length
                  )
                : 0}
            </p>
          </div>
        </div>

        {/* Charts */}
        {trends.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Click Trends
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="clicks" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Top Links
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={filteredStats.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="title" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Top Links List */}
        {filteredStats.length > 0 ? (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Most Clicked Links
            </h3>
            <div className="space-y-2">
              {filteredStats.map((stat, index) => (
                <div
                  key={stat.linkId}
                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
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
                          <span>Last: {new Date(stat.lastClicked).toLocaleString()}</span>
                        </>
                      )}
                    </div>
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
            <p className="text-gray-500 dark:text-gray-400 mb-2">No analytics data for this period</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Start clicking links to see statistics here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

