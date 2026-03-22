// Communications Page Entry Point (shared across QA, EG, OP)
import { loadLayout } from '../../components/layout-loader.js';
import { setupNotifications, closeNotification, showAllNotifications, markAllNotificationsRead, showNotification } from '../components/notifications.js';
import { setupAccessibility } from '../utils/accessibility.js';
import { delegateEvent } from '../utils/dom.js';
import { sendEmailMessage, toggleRecipientInputs, applyEmailTemplate, initCommunications } from '../features/communications.js';
import { getRoleFromPage } from '../utils/roles.js';

const { roleKey: role, config } = getRoleFromPage();

document.addEventListener('DOMContentLoaded', async () => {
    // Load shared header/nav
    await loadLayout({
        ...config,
        activePage: 'communications.html',
        logoPath: '../assets/logo/crossfire-logo.PNG',
        basePath: '../'
    });

    // Initialize core systems
    setupAccessibility();
    setupNotifications();

    // Initialize communications module with role
    initCommunications(role);

    // Delegated click handlers
    delegateEvent(document.body, 'click', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        const handlers = {
            sendEmailMessage: () => sendEmailMessage(),
            showAllNotifications,
            markAllNotificationsRead,
            closeNotification: () => closeNotification(target.dataset.notificationId),
            showNotification: () => showNotification(target.dataset.message, target.dataset.type),
        };
        if (handlers[action]) handlers[action]();
    });

    // Delegated change handlers
    delegateEvent(document.body, 'change', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        if (action === 'toggleRecipientInputs') {
            toggleRecipientInputs();
        } else if (action === 'applyEmailTemplate') {
            applyEmailTemplate(target.value, role);
        }
    });
});
