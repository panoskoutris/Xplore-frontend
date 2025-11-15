/**
 * Notification Component
 * Success/Error/Info messages
 */

import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import './Notification.css';

/**
 * Notification component
 * @param {Object} props - Component props
 */
const Notification = ({ type = 'info', message, onClose, duration = 3000 }) => {
  useEffect(() => {
    if (duration && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  if (!message) return null;

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️'
  };

  return (
    <div className={`notification notification-${type}`}>
      <span className="notification-icon">{icons[type]}</span>
      <span className="notification-message">{message}</span>
      {onClose && (
        <button className="notification-close" onClick={onClose} aria-label="Close">
          ×
        </button>
      )}
    </div>
  );
};

Notification.propTypes = {
  type: PropTypes.oneOf(['success', 'error', 'info', 'warning']),
  message: PropTypes.string.isRequired,
  onClose: PropTypes.func,
  duration: PropTypes.number
};

export default Notification;
