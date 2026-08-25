import React, { useState, useEffect, useRef, memo } from 'react';
import { 
  X, 
  ShoppingBag, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  Loader2, 
  Play, 
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { formatCurrency, formatNumber, formatPercentage } from '../../utils/formatters';
import styles from './VideoModal.module.css';

export const VideoModal = memo(function VideoModal({ video, allVideos = [], onSelectVideo, onClose, onIngestEvent }) {
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef(null);
  const carouselRef = useRef(null);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Reset loading state when video changes
  useEffect(() => {
    setVideoLoading(true);
    setVideoError(false);
    setAddedSuccess(false);
  }, [video?.id]);

  if (!video) return null;

  const handleProductCardClick = () => {
    onIngestEvent(video.id, 'click');
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setIsSubmitting(true);
    await onIngestEvent(video.id, 'add_to_cart');
    setIsSubmitting(false);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2500);
  };

  const handleVideoLoaded = () => {
    setVideoLoading(false);
    setVideoError(false);
  };

  const handleVideoError = () => {
    setVideoLoading(false);
    setVideoError(true);
  };

  const handleRetryVideo = () => {
    setVideoLoading(true);
    setVideoError(false);
    if (videoRef.current) {
      videoRef.current.load();
    }
  };

  const handleScroll = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Find all other related videos
  const relatedVideos = allVideos.filter(v => v.id !== video.id);

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header Bar */}
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <span className={styles.headerBadge}>Shoppable Video Preview</span>
            <h3 className={styles.videoTitle}>{video.title}</h3>
          </div>
          <button 
            className={styles.closeBtn} 
            onClick={onClose} 
            aria-label="Close preview"
          >
            <X size={15} />
          </button>
        </div>

        {/* Video Player Area */}
        <div className={styles.playerWrapper}>
          {videoLoading && !videoError && (
            <div className={styles.videoLoaderOverlay}>
              <Loader2 size={24} className={styles.spinning} />
              <span className={styles.loaderText}>Buffering stream...</span>
            </div>
          )}

          {videoError ? (
            <div className={styles.videoErrorOverlay}>
              <AlertCircle size={24} className={styles.errorIcon} />
              <span className={styles.errorText}>Unable to stream video</span>
              <button className={styles.retryStreamBtn} onClick={handleRetryVideo}>
                <RefreshCw size={12} />
                <span>Retry Stream</span>
              </button>
            </div>
          ) : (
            <video 
              key={video.id}
              ref={videoRef}
              src={video.video_url}
              poster={video.thumbnail_url}
              controls
              autoPlay
              muted
              playsInline
              preload="auto"
              onCanPlay={handleVideoLoaded}
              onError={handleVideoError}
              className={styles.videoPlayer}
            />
          )}

          {/* Floating Shoppable Product Overlay */}
          <div className={styles.productOverlay} onClick={handleProductCardClick}>
            <div className={styles.productThumb}>
              <img src={video.thumbnail_url} alt={video.product_name} />
            </div>
            
            <div className={styles.productMeta}>
              <span className={styles.productName}>{video.product_name}</span>
              <span className={styles.productPrice}>{formatCurrency(video.product_price)}</span>
            </div>

            <button 
              className={`${styles.cartBtn} ${addedSuccess ? styles.cartBtnSuccess : ''}`}
              onClick={handleAddToCart}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className={styles.cartSpinner}></span>
                  <span>Adding...</span>
                </>
              ) : addedSuccess ? (
                <>
                  <Check size={13} />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={13} />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Performance Metrics Bar */}
        <div className={styles.modalMetrics}>
          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Total Views</span>
            <span className={styles.metricValue}>{formatNumber(video.views)}</span>
          </div>

          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Clicks</span>
            <span className={styles.metricValue}>{formatNumber(video.clicks)}</span>
          </div>

          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Add to Carts</span>
            <span className={styles.metricValue}>{formatNumber(video.add_to_carts)}</span>
          </div>

          <div className={styles.metricItem}>
            <span className={styles.metricLabel}>Conversion Rate</span>
            <span className={styles.metricValue}>
              {formatPercentage(video.views > 0 ? video.add_to_carts / video.views : 0)}
            </span>
          </div>
        </div>

        {/* Smooth Horizontally-Scrollable Related Shoppable Videos Carousel */}
        {relatedVideos.length > 0 && (
          <div className={styles.relatedSection}>
            <div className={styles.relatedHeaderRow}>
              <div className={styles.relatedHeader}>
                <Sparkles size={12} className={styles.relatedIcon} />
                <span className={styles.relatedTitle}>Related Shoppable Videos</span>
                <span className={styles.relatedCount}>({relatedVideos.length})</span>
              </div>
              <div className={styles.carouselControls}>
                <button 
                  className={styles.carouselNavBtn} 
                  onClick={() => handleScroll('left')}
                  title="Scroll Left"
                  aria-label="Scroll Left"
                >
                  <ChevronLeft size={13} />
                </button>
                <button 
                  className={styles.carouselNavBtn} 
                  onClick={() => handleScroll('right')}
                  title="Scroll Right"
                  aria-label="Scroll Right"
                >
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>

            <div className={styles.relatedScrollWrapper} ref={carouselRef}>
              <div className={styles.relatedTrack}>
                {relatedVideos.map((rv) => (
                  <div 
                    key={rv.id} 
                    className={styles.relatedCard}
                    onClick={() => onSelectVideo && onSelectVideo(rv)}
                    title={`Switch preview to: ${rv.title}`}
                  >
                    <div className={styles.relatedThumbWrapper}>
                      <img src={rv.thumbnail_url} alt={rv.title} className={styles.relatedThumb} />
                      <div className={styles.relatedPlayOverlay}>
                        <Play size={11} fill="#ffffff" color="#ffffff" />
                      </div>
                    </div>
                    <div className={styles.relatedMeta}>
                      <span className={styles.relatedVideoTitle} title={rv.title}>{rv.title}</span>
                      <span className={styles.relatedProductPrice}>{formatCurrency(rv.product_price)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
