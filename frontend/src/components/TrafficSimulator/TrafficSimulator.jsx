import React, { useState, memo } from 'react';
import { 
  Zap, 
  Send, 
  Activity, 
  Eye, 
  MousePointer, 
  ShoppingBag,
  Terminal
} from 'lucide-react';
import styles from './TrafficSimulator.module.css';

export const TrafficSimulator = memo(function TrafficSimulator({ 
  availableVideos = [], 
  onSimulate, 
  onSimulateBurst, 
  isSimulating 
}) {
  const [selectedVideoId, setSelectedVideoId] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('add_to_cart');

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    onSimulate({
      videoId: selectedVideoId ? parseInt(selectedVideoId, 10) : undefined,
      eventType: selectedEventType || undefined
    });
  };

  return (
    <div id="traffic-simulator" className={styles.container}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <div className={styles.liveBadge}>
            <span className={styles.liveDot}></span>
            <span>Storefront Webhook Simulator</span>
            <span className={styles.sandboxPill}>
              <Terminal size={10} />
              POST /api/events
            </span>
          </div>
          <p className={styles.subtitle}>
            Simulate live customer actions (views, clicks, add-to-carts) from your storefront to test real-time dashboard analytics
          </p>
        </div>

        {/* Quick Simulation Buttons */}
        <div className={styles.quickActions}>
          <button 
            className={styles.btnSimulate}
            onClick={() => onSimulate()}
            disabled={isSimulating}
            data-tooltip="Fire 1 simulated webhook event"
          >
            {isSimulating ? (
              <span className={styles.spinner}></span>
            ) : (
              <Activity size={13} />
            )}
            <span>Simulate Random Event</span>
          </button>

          <button 
            className={styles.btnBurst}
            onClick={() => onSimulateBurst(10)}
            disabled={isSimulating}
            data-tooltip="Fire 10 concurrent events"
          >
            {isSimulating ? (
              <span className={styles.spinnerDark}></span>
            ) : (
              <Zap size={13} />
            )}
            <span>Burst (+10 Events)</span>
          </button>
        </div>
      </div>

      {/* Targeted Event Ingestion Form */}
      <form onSubmit={handleCustomSubmit} className={styles.customForm}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>1. Select Target Video to Receive Event</label>
          <select 
            className={styles.select}
            value={selectedVideoId}
            onChange={(e) => setSelectedVideoId(e.target.value)}
          >
            <option value="">Random Video (Default)</option>
            {availableVideos.map((v) => (
              <option key={v.id} value={v.id}>
                #{v.id} - {v.title}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>2. Event Action</label>
          <div className={styles.eventPills}>
            {[
              { id: 'view', label: 'View', icon: Eye },
              { id: 'click', label: 'Click', icon: MousePointer },
              { id: 'add_to_cart', label: 'Add to Cart', icon: ShoppingBag }
            ].map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  type="button"
                  className={`${styles.eventPill} ${selectedEventType === type.id ? styles.eventPillActive : ''}`}
                  onClick={() => setSelectedEventType(type.id)}
                >
                  <Icon size={12} />
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button 
          type="submit" 
          className={styles.btnCustomSubmit}
          disabled={isSimulating}
          title="Dispatch event to backend"
        >
          <Send size={12} />
          <span>Fire Webhook Event</span>
        </button>
      </form>
    </div>
  );
});
