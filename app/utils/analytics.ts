export interface LinkClick {
  linkId: string;
  timestamp: number;
  url: string;
  title: string;
}

export interface LinkStats {
  linkId: string;
  title: string;
  url: string;
  clicks: number;
  lastClicked?: number;
}

class Analytics {
  private storageKey = 'linktree_analytics';
  private clicks: LinkClick[] = [];
  private initialized = false;

  constructor() {
    // Don't initialize during SSR
    if (typeof window !== 'undefined') {
      this.initialize();
    }
  }

  private initialize() {
    if (!this.initialized) {
      this.loadClicks();
      this.initialized = true;
    }
  }

  private loadClicks() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.clicks = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
      this.clicks = [];
    }
  }

  private saveClicks() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.clicks));
    } catch (error) {
      console.error('Failed to save analytics:', error);
    }
  }

  trackClick(linkId: string, url: string, title: string) {
    if (typeof window === 'undefined') return;
    
    this.initialize();
    
    const click: LinkClick = {
      linkId,
      timestamp: Date.now(),
      url,
      title,
    };
    
    this.clicks.push(click);
    
    // Keep only last 1000 clicks to prevent storage bloat
    if (this.clicks.length > 1000) {
      this.clicks = this.clicks.slice(-1000);
    }
    
    this.saveClicks();
  }

  getStats(): LinkStats[] {
    if (typeof window === 'undefined') return [];
    
    this.initialize();
    
    const statsMap = new Map<string, LinkStats>();

    this.clicks.forEach((click) => {
      const existing = statsMap.get(click.linkId);
      if (existing) {
        existing.clicks++;
        if (click.timestamp > (existing.lastClicked || 0)) {
          existing.lastClicked = click.timestamp;
        }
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

    return Array.from(statsMap.values())
      .sort((a, b) => b.clicks - a.clicks);
  }

  getTotalClicks(): number {
    if (typeof window === 'undefined') return 0;
    this.initialize();
    return this.clicks.length;
  }

  getClicksByDateRange(startDate: Date, endDate: Date): LinkClick[] {
    if (typeof window === 'undefined') return [];
    this.initialize();
    return this.clicks.filter(
      (click) =>
        click.timestamp >= startDate.getTime() &&
        click.timestamp <= endDate.getTime()
    );
  }

  clearAnalytics() {
    if (typeof window === 'undefined') return;
    this.initialize();
    this.clicks = [];
    this.saveClicks();
  }
}

// Create a singleton instance
// The Analytics class handles SSR internally, so it's safe to instantiate
export const analytics = new Analytics();


