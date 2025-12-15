'use client';

import { useState, useEffect, useMemo } from 'react';
import { ThemeToggle } from './components/theme-toggle';
import { ContactForm } from './components/contact-form';
import { LinkIcon } from './components/link-icon';
import { LinkPreview } from './components/link-preview';
import { SearchFilter } from './components/search-filter';
import { AnalyticsDashboard } from './components/analytics-dashboard';
import { EnhancedAnalytics } from './components/enhanced-analytics';
import { AdminPanel } from './components/admin-panel';
import { QRCodeModal } from './components/qr-code-modal';
import { SocialShare } from './components/social-share';
import { PasswordProtection } from './components/password-protection';
import { SkeletonLoader } from './components/skeleton-loader';
import { links as defaultLinks, categories } from './data/links';
import { settingsManager } from './data/settings';
import { analytics } from './utils/analytics';
import { Link } from './data/links';
import { FaExternalLinkAlt, FaChartBar, FaCog, FaQrcode, FaShare } from 'react-icons/fa';

export default function Home() {
  const [currentLinks, setCurrentLinks] = useState<Link[]>(defaultLinks);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isEnhancedAnalyticsOpen, setIsEnhancedAnalyticsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isQRCodeOpen, setIsQRCodeOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isPasswordUnlocked, setIsPasswordUnlocked] = useState(true);
  const settings = settingsManager.getSettings();

  useEffect(() => {
    setMounted(true);
    
    // Load links from settings
    const savedLinks = settingsManager.getLinks();
    if (savedLinks.length > 0) {
      setCurrentLinks(savedLinks);
    }
    
    // Check password protection
    if (settings.isPasswordProtected && settings.password) {
      setIsPasswordUnlocked(false);
    }
    
    // Simulate loading time for smooth transition
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // Filter links based on search and category
  const filteredLinks = useMemo(() => {
    let filtered = currentLinks.filter((link) => link.visible !== false); // Filter out hidden links

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (link) =>
          link.title.toLowerCase().includes(query) ||
          link.description.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((link) => link.category === selectedCategory);
    }

    return filtered;
  }, [searchQuery, selectedCategory]);

  // Group filtered links by category
  const linksByCategory = useMemo(() => {
    return categories
      .map((category) => ({
        ...category,
        links: filteredLinks.filter((link) => link.category === category.id),
      }))
      .filter((category) => category.links.length > 0);
  }, [filteredLinks]);

  const handleLinkClick = (linkId: string, url: string, title: string, e: React.MouseEvent) => {
    // Track analytics
    if (url !== '#') {
      analytics.trackClick(linkId, url, title);
    }

    if (linkId === 'contact') {
      e.preventDefault();
      setIsContactFormOpen(true);
    } else if (url === '#') {
      e.preventDefault();
    }
  };

  const handlePasswordUnlock = (password: string): boolean => {
    if (settings.password && password === settings.password) {
      setIsPasswordUnlocked(true);
      return true;
    }
    return false;
  };

  const handleLinksUpdate = (newLinks: Link[]) => {
    setCurrentLinks(newLinks);
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  if (!mounted || isLoading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <PasswordProtection
        isProtected={settings.isPasswordProtected}
        onUnlock={handlePasswordUnlock}
      />
      {/* Action Buttons - Left Side */}
      <div className="fixed top-3 left-3 sm:top-4 sm:left-4 z-50 flex flex-col gap-2">
        <button
          onClick={() => setIsAdminOpen(true)}
          className="p-2.5 sm:p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl active:shadow-md active:scale-95 transition-all duration-300 hover:scale-110 cursor-pointer touch-manipulation"
          aria-label="Admin panel"
          type="button"
        >
          <span className="text-blue-600 dark:text-blue-400 inline-flex items-center">
            <FaCog size={20} />
          </span>
        </button>
        <button
          onClick={() => setIsEnhancedAnalyticsOpen(true)}
          className="p-2.5 sm:p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl active:shadow-md active:scale-95 transition-all duration-300 hover:scale-110 cursor-pointer touch-manipulation"
          aria-label="View analytics"
          type="button"
        >
          <span className="text-blue-600 dark:text-blue-400 inline-flex items-center">
            <FaChartBar size={20} />
          </span>
        </button>
      </div>
      
      {/* Action Buttons - Right Side (Stacked) */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50 flex flex-col gap-2">
        <button
          onClick={() => setIsQRCodeOpen(true)}
          className="p-2.5 sm:p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl active:shadow-md active:scale-95 transition-all duration-300 hover:scale-110 cursor-pointer touch-manipulation"
          aria-label="QR Code"
          type="button"
        >
          <span className="text-blue-600 dark:text-blue-400 inline-flex items-center">
            <FaQrcode size={20} />
          </span>
        </button>
        <ThemeToggle />
      </div>
      
      <ContactForm isOpen={isContactFormOpen} onClose={() => setIsContactFormOpen(false)} />
      <AnalyticsDashboard isOpen={isAnalyticsOpen} onClose={() => setIsAnalyticsOpen(false)} />
      <EnhancedAnalytics isOpen={isEnhancedAnalyticsOpen} onClose={() => setIsEnhancedAnalyticsOpen(false)} />
      <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} onLinksUpdate={handleLinksUpdate} />
      <QRCodeModal isOpen={isQRCodeOpen} onClose={() => setIsQRCodeOpen(false)} url={currentUrl} />
      
      <main className="container mx-auto px-4 py-8 sm:py-12 max-w-md">
        {/* Profile Section */}
        <div className="text-center mb-8 sm:mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-4xl sm:text-5xl shadow-lg animate-in zoom-in duration-700">
            👔
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-100">
            Insurance Consultant
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-3 sm:mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
            Expert Service Consultant | Insurance Solutions Specialist
          </p>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto px-2 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
            Helping businesses optimize their insurance strategies and navigate complex coverage challenges.
          </p>
          <div className="mt-4 flex justify-center">
            <SocialShare url={currentUrl} title="Insurance Consultant Linktree" />
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-400">
          <SearchFilter
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
          />
        </div>

        {/* No Results Message */}
        {linksByCategory.length === 0 && (
          <div className="text-center py-12 animate-in fade-in duration-500">
            <p className="text-gray-500 dark:text-gray-400 mb-2">No links found</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}

        {/* Links by Category */}
        <div className="space-y-6 sm:space-y-8">
          {linksByCategory.map((category, categoryIndex) => (
            <div 
              key={category.id}
              className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              style={{ animationDelay: `${(categoryIndex + 1) * 100}ms` }}
            >
              {/* Category Header */}
              <h2 className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 sm:mb-4 px-2">
                {category.name}
              </h2>
              
              {/* Category Links */}
              <div className="space-y-2.5 sm:space-y-3">
                {category.links.map((link, linkIndex) => (
                  <LinkPreview key={link.id} link={link}>
                    <a
                      href={link.url}
                      onClick={(e) => handleLinkClick(link.id, link.url, link.title, e)}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className="block group relative overflow-visible rounded-xl bg-white dark:bg-gray-800 p-4 sm:p-5 shadow-md hover:shadow-xl active:shadow-lg active:scale-[0.98] transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 touch-manipulation"
                      style={{ 
                        animationDelay: `${(categoryIndex * 100) + (linkIndex * 50)}ms` 
                      }}
                    >
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="flex-shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center group-hover:scale-110 group-active:scale-105 transition-transform duration-300">
                          <LinkIcon 
                            iconName={link.icon} 
                            className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" 
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg mb-0.5 sm:mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {link.title}
                            </h3>
                            {link.external && (
                              <span className="text-gray-400 dark:text-gray-500 flex-shrink-0 inline-flex items-center">
                                <FaExternalLinkAlt size={11} />
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                            {link.description}
                          </p>
                        </div>
                        <div className="text-gray-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors flex-shrink-0 text-lg sm:text-xl">
                          →
                        </div>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 group-active:from-blue-500/10 group-active:to-indigo-500/10 transition-all duration-300 rounded-xl pointer-events-none"></div>
                    </a>
                  </LinkPreview>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 sm:mt-12 text-center animate-in fade-in duration-500 delay-700">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            © {new Date().getFullYear()} Insurance Consulting Services
          </p>
        </div>
      </main>
    </div>
  );
}



