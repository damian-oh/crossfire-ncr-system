/**
 * Notifications Component Module
 */
import { announceToScreenReader } from '../utils/accessibility.js';

// ---------------------------------------------------------------------------
// Internal helpers (not exported)
// ---------------------------------------------------------------------------

function updateNoNotificationsMessage() {
    const notificationsContainer = document.getElementById('notifications-container');
    if (!notificationsContainer) return;

    const visibleNotifications = notificationsContainer.querySelectorAll('.notification:not(.hidden)');
    const noNotificationsMessage = document.getElementById('no-notifications-message');

    if (noNotificationsMessage) {
        if (visibleNotifications.length === 0) {
            noNotificationsMessage.style.display = 'flex';
        } else {
            noNotificationsMessage.style.display = 'none';
        }
    }
}

function setupNotificationEventListeners() {
    // Add keyboard support for close buttons
    const closeButtons = document.querySelectorAll('.notification-close');
    closeButtons.forEach(button => {
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

function positionNotifications() {
    const notifications = document.querySelectorAll('.notification.dynamic:not(.hidden)');
    const headerHeight = 100; // Match the top value in CSS
    const notificationSpacing = 10; // Space between notifications

    notifications.forEach((notification, index) => {
        const topPosition = headerHeight + (index * (notification.offsetHeight + notificationSpacing));
        notification.style.top = `${topPosition}px`;
    });
}

// ---------------------------------------------------------------------------
// Exported public functions
// ---------------------------------------------------------------------------

export function setupNotifications() {
    // Load notification state from localStorage
    loadNotificationState();

    // Set up notification event listeners
    setupNotificationEventListeners();
}

export function loadNotificationState() {
    const hiddenNotifications = JSON.parse(localStorage.getItem('hiddenNotifications') || '[]');
    hiddenNotifications.forEach(notificationId => {
        const notification = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (notification) {
            notification.classList.add('hidden');
        }
    });

    // Update "No notifications" message visibility after loading state
    updateNoNotificationsMessage();
}

export function closeNotification(notificationId) {
    const notification = document.querySelector(`[data-notification-id="${notificationId}"]`);
    if (!notification) return;

    // Add fade-out animation
    notification.classList.add('fade-out');

    // Hide notification after animation
    setTimeout(() => {
        notification.classList.add('hidden');

        // Save state to localStorage
        const hiddenNotifications = JSON.parse(localStorage.getItem('hiddenNotifications') || '[]');
        if (!hiddenNotifications.includes(notificationId)) {
            hiddenNotifications.push(notificationId);
            localStorage.setItem('hiddenNotifications', JSON.stringify(hiddenNotifications));
        }

        // Reposition remaining notifications
        positionNotifications();

        // Update "No notifications" message visibility
        updateNoNotificationsMessage();

        // Announce to screen reader
        if (typeof announceToScreenReader === 'function') {
            announceToScreenReader('Notification closed');
        }
    }, 300);
}

export function showAllNotifications() {
    // Only work with static notifications in the Recent Notifications section
    const notificationsContainer = document.getElementById('notifications-container');
    if (!notificationsContainer) return;

    const notifications = notificationsContainer.querySelectorAll('.notification.hidden');

    if (notifications.length === 0) {
        showNotification('All notifications are already visible', 'info');
        return;
    }

    // Clear the hidden notifications from localStorage
    localStorage.removeItem('hiddenNotifications');

    // Show all hidden notifications
    notifications.forEach((notification, index) => {
        // Remove hidden class and any conflicting inline styles
        notification.classList.remove('hidden');
        notification.removeAttribute('style');

        // Reset any transform that might be causing clipping
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';

        // Add fade-in animation with a small delay
        setTimeout(() => {
            notification.classList.add('fade-in');
        }, index * 100);
    });

    // Update "No notifications" message visibility
    updateNoNotificationsMessage();

    // Show confirmation message
    showNotification(`${notifications.length} notification(s) restored`, 'success');
    if (typeof announceToScreenReader === 'function') {
        announceToScreenReader(`${notifications.length} notifications restored`);
    }
}

export function markAllNotificationsRead() {
    // Only work with static notifications in the Recent Notifications section
    const notificationsContainer = document.getElementById('notifications-container');
    if (!notificationsContainer) return;

    const notifications = notificationsContainer.querySelectorAll('.notification:not(.hidden)');
    const hiddenNotifications = JSON.parse(localStorage.getItem('hiddenNotifications') || '[]');

    // Hide all notifications immediately
    notifications.forEach(notification => {
        const notificationId = notification.getAttribute('data-notification-id');
        if (notificationId && !hiddenNotifications.includes(notificationId)) {
            hiddenNotifications.push(notificationId);
        }

        // Hide notification immediately without animation
        notification.classList.add('hidden');
    });

    // Show "No notifications" message immediately after hiding notifications
    const noNotificationsMessage = document.getElementById('no-notifications-message');
    if (noNotificationsMessage) {
        noNotificationsMessage.style.display = 'flex';
    }

    // Save state to localStorage
    localStorage.setItem('hiddenNotifications', JSON.stringify(hiddenNotifications));

    // Show confirmation message
    showNotification('All notifications marked as read', 'success');
    if (typeof announceToScreenReader === 'function') {
        announceToScreenReader('All notifications marked as read');
    }
}

export function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} dynamic`;

    // Generate unique ID for the notification
    const notificationId = 'temp-' + Date.now();
    notification.setAttribute('data-notification-id', notificationId);

    const icon = getNotificationIcon(type);
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <div>${message}</div>
        <button class="notification-close" aria-label="Close notification">
            <i class="fas fa-times"></i>
        </button>
    `;

    // Set initial centered positioning BEFORE insert to avoid right-to-center jump
    notification.style.position = 'fixed';
    notification.style.left = '0';
    notification.style.right = '0';
    notification.style.margin = '0 auto';
    notification.style.transform = 'none';
    notification.style.top = '100px';
    // Match CSS sizing immediately to avoid width transition from 100% -> 90%
    notification.style.width = '90%';
    notification.style.maxWidth = '600px';
    notification.style.boxSizing = 'border-box';
    // Disable CSS animation that might momentarily reposition
    notification.style.animation = 'none';
    // Add to body for fixed positioning
    document.body.appendChild(notification);

    // Position multiple notifications properly
    positionNotifications();

    // Bind close button via addEventListener (not inline onclick)
    const closeButton = notification.querySelector('.notification-close');
    closeButton.addEventListener('click', () => closeNotification(notificationId));
    closeButton.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.click();
        }
    });

    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (!notification.classList.contains('hidden')) {
            closeNotification(notificationId);
        }
    }, 5000);
}

export function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}
