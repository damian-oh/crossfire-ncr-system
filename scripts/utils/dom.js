/**
 * dom.js - DOM utility functions for the Crossfire NCR System
 *
 * Provides event delegation and URL query-parameter helpers.
 */

/**
 * Delegate event handling to a container element.
 * @param {Element} container - The container to listen on
 * @param {string} eventType - Event type (e.g., 'click')
 * @param {string} selector - CSS selector to match target
 * @param {Function} handler - Event handler function
 */
export function delegateEvent(container, eventType, selector, handler) {
    container.addEventListener(eventType, (e) => {
        const target = e.target.closest(selector);
        if (target && container.contains(target)) {
            handler(e, target);
        }
    });
}

/**
 * Retrieve a query-string parameter value from the current page URL.
 *
 * @param {string} name - The parameter name to look up
 * @returns {string|null} The parameter value, or null if not present
 */
export function getQueryParam(name) {
    const params = new URLSearchParams(location.search);
    return params.get(name);
}
