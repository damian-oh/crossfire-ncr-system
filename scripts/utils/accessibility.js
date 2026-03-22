/**
 * accessibility.js - Accessibility utility functions for the Crossfire NCR System
 *
 * Provides keyboard navigation, skip-link injection, ARIA live-region
 * setup, and screen-reader announcement helpers.
 */

/**
 * Set up core accessibility features: keyboard navigation for
 * custom button elements, skip links, and ARIA live regions.
 */
export function setupAccessibility() {
    // Add keyboard navigation for custom elements
    const customButtons = document.querySelectorAll('[role="button"]');
    customButtons.forEach(button => {
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    // Add skip links
    addSkipLinks();

    // Set up ARIA live regions for dynamic content
    setupLiveRegions();
}

/**
 * Inject a "Skip to main content" link at the top of the page.
 * The link is visually hidden until it receives keyboard focus.
 */
export function addSkipLinks() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link sr-only';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: var(--primary-color);
        color: white;
        padding: 8px;
        text-decoration: none;
        z-index: 1000;
        border-radius: 4px;
    `;

    skipLink.addEventListener('focus', function() {
        this.style.top = '6px';
        this.classList.remove('sr-only');
    });

    skipLink.addEventListener('blur', function() {
        this.style.top = '-40px';
        this.classList.add('sr-only');
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
}

/**
 * Create an ARIA live region element for dynamic announcements.
 * The region uses `aria-live="polite"` so updates are announced
 * after the user's current interaction completes.
 */
export function setupLiveRegions() {
    // Create live region for announcements
    const liveRegion = document.createElement('div');
    liveRegion.id = 'live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    document.body.appendChild(liveRegion);
}

/**
 * Push a text message into the ARIA live region so that screen
 * readers announce it to the user.
 *
 * @param {string} message - The message to announce
 */
export function announceToScreenReader(message) {
    const liveRegion = document.getElementById('live-region');
    if (liveRegion) {
        liveRegion.textContent = message;
    }
}
