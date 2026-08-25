import React, { memo } from 'react';
import { RefreshCw } from 'lucide-react';
import styles from './Navbar.module.css';

export const Navbar = memo(function Navbar({ onRefresh, refreshing, isConnected = true }) {
  return (
    <header className={styles.header}>
      {/* Clean Brand Identity - Pure Text */}
      <div className={styles.brand}>
        <span className={styles.brandTitle}>StreamPulse</span>
      </div>

      {/* Right Action Controls */}
      <div className={styles.actions}>
        {/* Real-time Connection Status Indicator */}
        <div className={`${styles.statusIndicator} ${!isConnected ? styles.statusOffline : ''}`}>
          <span className={`${styles.statusDot} ${!isConnected ? styles.dotOffline : ''}`}></span>
          <span className={styles.statusText}>
            {isConnected ? 'Connected' : 'Offline'}
          </span>
        </div>

        {/* Sync / Refresh Button */}
        <button 
          className={`${styles.refreshButton} ${refreshing ? styles.spinning : ''}`}
          onClick={onRefresh}
          disabled={refreshing}
          data-tooltip="Sync latest data"
          data-tooltip-pos="bottom"
          aria-label="Sync latest video metrics"
        >
          <RefreshCw size={13} />
          <span>{refreshing ? 'Syncing...' : 'Sync Data'}</span>
        </button>
      </div>
    </header>
  );
});
