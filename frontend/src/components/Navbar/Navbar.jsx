import React from 'react';
import { RefreshCw } from 'lucide-react';
import styles from './Navbar.module.css';

export const Navbar = ({ onRefresh, refreshing, isConnected = true }) => {
  return (
    <header className={styles.header}>
      {/* Brand Identity */}
      <div className={styles.brand}>
        <div className={styles.logoMark}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L22 19.5H2L12 2Z" fill="#ffffff" />
          </svg>
        </div>
        
        <div className={styles.brandMeta}>
          <div className={styles.titleRow}>
            <span className={styles.brandTitle}>StreamPulse</span>
            <span className={styles.versionBadge}>PRO</span>
          </div>
          <p className={styles.brandSubtitle}>Shoppable Video Analytics & Conversion Platform</p>
        </div>
      </div>

      {/* Right Action Controls */}
      <div className={styles.actions}>
        {/* Real-time Connection Status Indicator */}
        <div className={`${styles.statusIndicator} ${!isConnected ? styles.statusOffline : ''}`}>
          <span className={`${styles.statusDot} ${!isConnected ? styles.dotOffline : ''}`}></span>
          <span className={styles.statusText}>
            {isConnected ? 'SQLite WAL Connected' : 'Server Offline'}
          </span>
        </div>

        {/* Sync / Refresh Button */}
        <button 
          className={`${styles.refreshButton} ${refreshing ? styles.spinning : ''}`}
          onClick={onRefresh}
          disabled={refreshing}
          title="Sync latest video metrics (⌘R)"
        >
          <RefreshCw size={12} />
          <span>{refreshing ? 'Syncing...' : 'Sync Data'}</span>
          <kbd className={styles.kbdShortcut}>⌘R</kbd>
        </button>
      </div>
    </header>
  );
};
