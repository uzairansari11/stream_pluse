import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  fetchVideoAnalytics, 
  fetchGlobalSummary, 
  fetchAvailableVideos,
  postEngagementEvent,
  postBatchEvents 
} from '../api/client';

// Helper to read search params from current window location
const getInitialParams = () => {
  if (typeof window === 'undefined') {
    return { page: 1, limit: 6, sortBy: 'views', order: 'desc', search: '', tier: 'all', minViews: 0 };
  }
  const params = new URLSearchParams(window.location.search);
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const limit = Math.max(1, parseInt(params.get('limit') || '6', 10) || 6);
  const sortBy = params.get('sort_by') || 'views';
  const order = params.get('order') === 'asc' ? 'asc' : 'desc';
  const search = params.get('search') || '';
  const tier = params.get('tier') || 'all';
  const minViews = Math.max(0, parseInt(params.get('min_views') || '0', 10) || 0);

  return { page, limit, sortBy, order, search, tier, minViews };
};

export const useAnalytics = () => {
  const initialParams = getInitialParams();

  const [videos, setVideos] = useState([]);
  const [summary, setSummary] = useState(null);
  const [availableVideos, setAvailableVideos] = useState([]);
  const [pagination, setPagination] = useState({
    page: initialParams.page,
    limit: initialParams.limit,
    total_records: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false
  });

  const [sortBy, setSortBy] = useState(initialParams.sortBy);
  const [order, setOrder] = useState(initialParams.order);
  const [tier, setTier] = useState(initialParams.tier);
  const [minViews, setMinViews] = useState(initialParams.minViews);
  const [searchInput, setSearchInput] = useState(initialParams.search);
  const [debouncedSearch, setDebouncedSearch] = useState(initialParams.search);
  
  // Track initial mount vs background updates to eliminate table flashing
  const isInitialMountRef = useRef(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState(null);

  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  // Debounce search input by 220ms to prevent rapid re-fetching on every letter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync state to URL search parameters seamlessly
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams();
    if (pagination.page > 1) params.set('page', String(pagination.page));
    if (pagination.limit !== 6) params.set('limit', String(pagination.limit));
    if (sortBy !== 'views') params.set('sort_by', sortBy);
    if (order !== 'desc') params.set('order', order);
    if (tier !== 'all') params.set('tier', tier);
    if (minViews > 0) params.set('min_views', String(minViews));
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());

    const queryString = params.toString();
    const newRelativePathQuery = window.location.pathname + (queryString ? `?${queryString}` : '');
    
    if (window.location.search !== (queryString ? `?${queryString}` : '')) {
      window.history.replaceState(null, '', newRelativePathQuery);
    }
  }, [pagination.page, pagination.limit, sortBy, order, tier, minViews, debouncedSearch]);

  // Support browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const current = getInitialParams();
      setPagination(prev => ({ ...prev, page: current.page, limit: current.limit }));
      setSortBy(current.sortBy);
      setOrder(current.order);
      setTier(current.tier);
      setMinViews(current.minViews);
      setSearchInput(current.search);
      setDebouncedSearch(current.search);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type, id: Date.now() });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const hideToast = useCallback(() => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast(null);
  }, []);

  // Fetch all analytics data without jarring skeleton flashing
  const loadData = useCallback(async (isSilent = false) => {
    if (isInitialMountRef.current) {
      setInitialLoading(true);
    } else if (!isSilent) {
      setIsFetching(true);
    }
    setError(null);

    try {
      const [analyticsRes, summaryRes, videoListRes] = await Promise.all([
        fetchVideoAnalytics({
          page: pagination.page,
          limit: pagination.limit,
          sortBy,
          order,
          search: debouncedSearch,
          tier,
          minViews
        }),
        fetchGlobalSummary(),
        fetchAvailableVideos()
      ]);

      if (analyticsRes.success) {
        setVideos(analyticsRes.data);
        setPagination(analyticsRes.pagination);
      }

      if (summaryRes.success) {
        setSummary(summaryRes.data);
      }

      if (videoListRes.success) {
        setAvailableVideos(videoListRes.data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setError(err.message || 'An error occurred while fetching data');
      showToast(err.message || 'Failed to sync analytics data', 'error');
    } finally {
      if (isInitialMountRef.current) {
        isInitialMountRef.current = false;
        setInitialLoading(false);
      }
      setIsFetching(false);
    }
  }, [pagination.page, pagination.limit, sortBy, order, debouncedSearch, tier, minViews, showToast]);

  // Initial load and filter change trigger
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle pagination change
  const setPage = useCallback((newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  }, []);

  const setLimit = useCallback((newLimit) => {
    setPagination(prev => ({ ...prev, limit: newLimit, page: 1 }));
  }, []);

  // Handle sorting change
  const handleSort = useCallback((field) => {
    if (sortBy === field) {
      setOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setOrder('desc');
    }
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [sortBy]);

  // Handle tier filter change
  const handleTierChange = useCallback((newTier) => {
    setTier(newTier);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Handle min views filter change
  const handleMinViewsChange = useCallback((newMinViews) => {
    setMinViews(newMinViews);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Handle search input
  const handleSearchChange = useCallback((newSearch) => {
    setSearchInput(newSearch);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Reset all filters in one click
  const resetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    setTier('all');
    setMinViews(0);
    setSortBy('views');
    setOrder('desc');
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Simulate traffic (Single event simulation with instant optimistic update)
  const simulateTraffic = useCallback(async ({ videoId, eventType } = {}) => {
    setIsSimulating(true);
    try {
      let targetVideoId = videoId;
      let targetEventType = eventType;

      if (!targetVideoId) {
        if (availableVideos.length === 0) {
          throw new Error('No videos available to simulate');
        }
        const randomIndex = Math.floor(Math.random() * availableVideos.length);
        targetVideoId = availableVideos[randomIndex].id;
      }

      if (!targetEventType) {
        const rand = Math.random();
        if (rand < 0.65) targetEventType = 'view';
        else if (rand < 0.90) targetEventType = 'click';
        else targetEventType = 'add_to_cart';
      }

      // Instant Optimistic State Update for zero latency
      let targetProductPrice = 0;
      setVideos(prevVideos => 
        prevVideos.map(v => {
          if (v.id === targetVideoId) {
            targetProductPrice = v.product_price || 0;
            const updatedViews = targetEventType === 'view' ? v.views + 1 : v.views;
            const updatedClicks = targetEventType === 'click' ? v.clicks + 1 : v.clicks;
            const updatedCarts = targetEventType === 'add_to_cart' ? v.add_to_carts + 1 : v.add_to_carts;
            const updatedCR = updatedViews > 0 ? (updatedCarts / updatedViews) : 0;
            const updatedCTR = updatedViews > 0 ? (updatedClicks / updatedViews) : 0;

            return {
              ...v,
              views: updatedViews,
              clicks: updatedClicks,
              add_to_carts: updatedCarts,
              conversion_rate: updatedCR,
              click_through_rate: updatedCTR
            };
          }
          return v;
        })
      );

      // Optimistically update summary metrics
      setSummary(prevSummary => {
        if (!prevSummary) return prevSummary;
        const newViews = targetEventType === 'view' ? prevSummary.total_views + 1 : prevSummary.total_views;
        const newClicks = targetEventType === 'click' ? prevSummary.total_clicks + 1 : prevSummary.total_clicks;
        const newCarts = targetEventType === 'add_to_cart' ? prevSummary.total_conversions + 1 : prevSummary.total_conversions;
        const newCartValue = targetEventType === 'add_to_cart' 
          ? prevSummary.total_cart_value + targetProductPrice 
          : prevSummary.total_cart_value;

        return {
          ...prevSummary,
          total_views: newViews,
          total_clicks: newClicks,
          total_conversions: newCarts,
          total_cart_value: Number(newCartValue.toFixed(2)),
          overall_conversion_rate: newViews > 0 ? (newCarts / newViews) : 0,
          overall_ctr: newViews > 0 ? (newClicks / newViews) : 0
        };
      });

      // Dispatch event to server
      const res = await postEngagementEvent({
        videoId: targetVideoId,
        eventType: targetEventType
      });

      if (res.success) {
        const eventLabel = targetEventType === 'add_to_cart' ? 'Add to Cart 🛒' : targetEventType === 'click' ? 'Click 👆' : 'View 👁️';
        showToast(`Simulated: ${eventLabel} for "${res.data.video_title}"`, 'success');
        await loadData(true);
      }
    } catch (err) {
      console.error('Simulation error:', err);
      showToast(err.message || 'Traffic simulation failed', 'error');
      await loadData(true);
    } finally {
      setIsSimulating(false);
    }
  }, [availableVideos, loadData, showToast]);

  // Simulate Burst Traffic (Batch event simulation)
  const simulateBurstTraffic = useCallback(async (count = 10) => {
    if (availableVideos.length === 0) return;
    setIsSimulating(true);

    try {
      const generatedEvents = [];
      const eventTypes = ['view', 'view', 'view', 'click', 'click', 'add_to_cart'];

      for (let i = 0; i < count; i++) {
        const randomVid = availableVideos[Math.floor(Math.random() * availableVideos.length)];
        const randomType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        generatedEvents.push({
          video_id: randomVid.id,
          event_type: randomType
        });
      }

      const res = await postBatchEvents(generatedEvents);
      if (res.success) {
        showToast(`⚡ Ingested burst of ${res.count} simulated user events!`, 'success');
        await loadData(true);
      }
    } catch (err) {
      console.error('Burst simulation error:', err);
      showToast(err.message || 'Burst traffic simulation failed', 'error');
    } finally {
      setIsSimulating(false);
    }
  }, [availableVideos, loadData, showToast]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || 
    tier !== 'all' || 
    minViews > 0 || 
    sortBy !== 'views' || 
    order !== 'desc'
  );

  return {
    videos,
    summary,
    availableVideos,
    pagination,
    sortBy,
    order,
    tier,
    minViews,
    search: searchInput,
    hasActiveFilters,
    initialLoading,
    isFetching,
    isSimulating,
    error,
    toast,
    setPage,
    setLimit,
    setSearch: handleSearchChange,
    setTier: handleTierChange,
    setMinViews: handleMinViewsChange,
    handleSort,
    resetFilters,
    simulateTraffic,
    simulateBurstTraffic,
    refresh: () => loadData(true),
    hideToast
  };
};
