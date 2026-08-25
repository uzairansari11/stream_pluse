import React, { useState } from 'react';
import { useAnalytics } from './hooks/useAnalytics';
import { Navbar } from './components/Navbar/Navbar';
import { MetricCards } from './components/MetricCards/MetricCards';
import { ConversionVisualizer } from './components/ConversionVisualizer/ConversionVisualizer';
import { TrafficSimulator } from './components/TrafficSimulator/TrafficSimulator';
import { VideoTable } from './components/VideoTable/VideoTable';
import { VideoModal } from './components/VideoModal/VideoModal';
import { Pagination } from './components/Pagination/Pagination';
import { Toast } from './components/Toast/Toast';
import styles from './App.module.css';

export function App() {
  const {
    videos,
    summary,
    availableVideos,
    pagination,
    sortBy,
    order,
    tier,
    minViews,
    search,
    hasActiveFilters,
    initialLoading,
    isFetching,
    isSimulating,
    error,
    toast,
    setPage,
    setLimit,
    setSearch,
    setTier,
    setMinViews,
    handleSort,
    resetFilters,
    simulateTraffic,
    simulateBurstTraffic,
    refresh,
    hideToast
  } = useAnalytics();

  const [activeVideoId, setActiveVideoId] = useState(null);
  const [selectedFallback, setSelectedFallback] = useState(null);

  const handleSelectVideo = (video) => {
    setActiveVideoId(video.id);
    setSelectedFallback(video);
  };

  const handleCloseModal = () => {
    setActiveVideoId(null);
    setSelectedFallback(null);
  };

  const handleDirectEvent = async (videoId, eventType) => {
    await simulateTraffic({ videoId, eventType });
  };

  // Always bind the modal to the live updated video entity
  const activeVideo = activeVideoId 
    ? (videos.find(v => v.id === activeVideoId) || selectedFallback)
    : null;

  return (
    <div className={styles.appLayout}>
      <Navbar 
        onRefresh={refresh} 
        refreshing={isFetching} 
        isConnected={!error}
      />

      <main className={styles.mainContainer}>
        {/* Metric Cards Overview */}
        <MetricCards 
          summary={summary} 
          loading={initialLoading} 
        />

        {/* Interactive Funnel & Leaderboard Visualization */}
        <ConversionVisualizer 
          videos={availableVideos.length > 0 ? availableVideos : videos}
          summary={summary}
          loading={initialLoading}
        />

        {/* Live Webhook Traffic Simulator */}
        <TrafficSimulator 
          availableVideos={availableVideos}
          onSimulate={simulateTraffic}
          onSimulateBurst={simulateBurstTraffic}
          isSimulating={isSimulating}
        />

        {/* Shoppable Video Analytics Table with Comprehensive Filters */}
        <VideoTable 
          videos={videos}
          loading={initialLoading}
          isFetching={isFetching}
          error={error}
          onRetry={refresh}
          sortBy={sortBy}
          order={order}
          onSort={handleSort}
          search={search}
          onSearchChange={setSearch}
          tier={tier}
          onTierChange={setTier}
          minViews={minViews}
          onMinViewsChange={setMinViews}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
          onSelectVideo={handleSelectVideo}
          onQuickRowSimulate={handleDirectEvent}
        />

        {/* Pagination Controls */}
        <Pagination 
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </main>

      {/* Shoppable Video Player Preview Modal (Live synced with database & optimistic state) */}
      {activeVideo && (
        <VideoModal 
          video={activeVideo}
          allVideos={videos}
          onSelectVideo={handleSelectVideo}
          onClose={handleCloseModal}
          onIngestEvent={handleDirectEvent}
        />
      )}

      {/* Real-time Notification Toast */}
      <Toast 
        toast={toast} 
        onClose={hideToast} 
      />
    </div>
  );
}

export default App;
