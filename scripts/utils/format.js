/**
 * format.js - Formatting utility functions for the Crossfire NCR System
 *
 * Provides date and currency formatting helpers used across
 * multiple pages and modules.
 */

/**
 * Format a date string into a human-readable US locale format.
 * Returns an em-dash for falsy values and the original string
 * when it cannot be parsed into a valid Date.
 *
 * @param {string} dateString - A date string parseable by the Date constructor
 * @returns {string} Formatted date (e.g. "Mar 22, 2026") or fallback value
 */
export function formatDate(dateString) {
    if (!dateString) return '—';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Format a numeric amount as a currency string.
 *
 * @param {number} amount - The monetary value to format
 * @param {string} [currency='USD'] - ISO 4217 currency code
 * @returns {string} Formatted currency string (e.g. "$1,234.56")
 */
export function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
}
