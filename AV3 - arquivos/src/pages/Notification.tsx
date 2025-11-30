import React, { useEffect, useState } from 'react';
import './geral.css';
import type { NotificationData } from './types';

interface NotificationProps {
  notification: NotificationData;
  onClose: (id: string) => void;
}

export const Notification: React.FC<NotificationProps> = ({ notification, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Animação de entrada
    setTimeout(() => setIsVisible(true), 10);

    // Auto-close após duração
    const duration = notification.duration || 5000;
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [notification.duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => onClose(notification.id), 300);
  };

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  };

  const getColorClass = () => {
    switch (notification.type) {
      case 'success': return 'notification-success';
      case 'error': return 'notification-error';
      case 'warning': return 'notification-warning';
      case 'info': return 'notification-info';
      default: return 'notification-info';
    }
  };

  return (
    <div
      className={`notification ${getColorClass()} ${isVisible ? 'notification-visible' : ''} ${isExiting ? 'notification-exiting' : ''}`}
      onClick={handleClose}
    >
      <div className="notification-icon">
        {getIcon()}
      </div>
      <div className="notification-content">
        <div className="notification-title">{notification.title}</div>
        {notification.message && (
          <div className="notification-message">{notification.message}</div>
        )}
      </div>
      <button
        className="notification-close"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        aria-label="Fechar notificação"
      >
        ×
      </button>
    </div>
  );
};

export default Notification;


