/**
 * Toggle Component Module
 *
 * Unified toggle system for collapsible sections across the application.
 * Consolidates toggle logic from main.js and reports.js into a single
 * reusable module.
 *
 * Core API:
 *   toggleSection(contentId, toggleId, expandLabel, collapseLabel)
 *   collapseSection(contentId, toggleId)
 *   expandSection(contentId, toggleId)
 *
 * Backward-compatible convenience wrappers are re-exported for migration.
 */

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Swap the chevron icon between down (collapsed) and up (expanded).
 * Ensures the `fas` base class and `aria-hidden` are always present.
 * @param {HTMLElement} icon - The <i> element inside the toggle button.
 * @param {'expand'|'collapse'} direction - The action being performed.
 */
function _updateChevron(icon, direction) {
    if (!icon) return;

    if (direction === 'collapse') {
        icon.classList.remove('fa-chevron-up');
        icon.classList.add('fa-chevron-down');
    } else {
        icon.classList.remove('fa-chevron-down');
        icon.classList.add('fa-chevron-up');
    }

    // Guarantee the FontAwesome base class is present
    if (!icon.classList.contains('fas')) {
        icon.classList.add('fas');
    }
    icon.setAttribute('aria-hidden', 'true');
}

// ---------------------------------------------------------------------------
// Core API
// ---------------------------------------------------------------------------

/**
 * Generic section toggle.
 *
 * Toggles visibility of a collapsible content area and updates the
 * associated toggle button's ARIA attributes, chevron icon, and
 * (optionally) button text.
 *
 * @param {string} contentId    - DOM id of the collapsible content element.
 * @param {string} toggleId     - DOM id of the toggle button element.
 * @param {string} [expandLabel]  - aria-label to set when the section is collapsed (i.e. "Expand …").
 * @param {string} [collapseLabel] - aria-label to set when the section is expanded (i.e. "Collapse …").
 */
export function toggleSection(contentId, toggleId, expandLabel, collapseLabel) {
    const content = document.getElementById(contentId);
    const toggleBtn = document.getElementById(toggleId);
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const icon = toggleBtn.querySelector('i');

    if (isExpanded) {
        // --- Collapse ---
        content.classList.remove('show');
        toggleBtn.setAttribute('aria-expanded', 'false');
        if (expandLabel) {
            toggleBtn.setAttribute('aria-label', expandLabel);
        }
        _updateChevron(icon, 'collapse');
    } else {
        // --- Expand ---
        content.classList.add('show');
        toggleBtn.setAttribute('aria-expanded', 'true');
        if (collapseLabel) {
            toggleBtn.setAttribute('aria-label', collapseLabel);
        }
        _updateChevron(icon, 'expand');
    }
}

/**
 * Programmatically collapse a section.
 * No-op if the section is already collapsed.
 *
 * @param {string} contentId  - DOM id of the collapsible content element.
 * @param {string} toggleId   - DOM id of the toggle button element.
 * @param {string} [expandLabel] - aria-label to apply once collapsed.
 */
export function collapseSection(contentId, toggleId, expandLabel) {
    const content = document.getElementById(contentId);
    const toggleBtn = document.getElementById(toggleId);
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (!isExpanded) return; // Already collapsed

    content.classList.remove('show');
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (expandLabel) {
        toggleBtn.setAttribute('aria-label', expandLabel);
    }

    const icon = toggleBtn.querySelector('i');
    _updateChevron(icon, 'collapse');
}

/**
 * Programmatically expand a section.
 * No-op if the section is already expanded.
 *
 * @param {string} contentId    - DOM id of the collapsible content element.
 * @param {string} toggleId     - DOM id of the toggle button element.
 * @param {string} [collapseLabel] - aria-label to apply once expanded.
 */
export function expandSection(contentId, toggleId, collapseLabel) {
    const content = document.getElementById(contentId);
    const toggleBtn = document.getElementById(toggleId);
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) return; // Already expanded

    content.classList.add('show');
    toggleBtn.setAttribute('aria-expanded', 'true');
    if (collapseLabel) {
        toggleBtn.setAttribute('aria-label', collapseLabel);
    }

    const icon = toggleBtn.querySelector('i');
    _updateChevron(icon, 'expand');
}

// ---------------------------------------------------------------------------
// Backward-compatible convenience wrappers
// ---------------------------------------------------------------------------

/**
 * Toggle the help text element identified by `helpId`.
 * Unlike the section toggles this uses inline display style because
 * help elements are simple show/hide without the collapsible-section
 * markup (no chevron, no aria-expanded button).
 *
 * @param {string} helpId - DOM id of the help text element.
 */
export function toggleHelp(helpId) {
    const helpElement = document.getElementById(helpId);
    if (!helpElement) return;

    const isVisible = helpElement.style.display !== 'none';

    if (isVisible) {
        helpElement.style.display = 'none';
    } else {
        helpElement.style.display = 'block';
    }
}

/** Toggle the NCR list accordion on the main page. */
export function toggleNCRList() {
    toggleSection(
        'ncr-list-content',
        'ncr-list-toggle',
        'Expand NCR list',
        'Collapse NCR list'
    );
}

/** Toggle the Evidence Upload section on the create page. */
export function toggleEvidenceSection() {
    toggleSection(
        'evidence-section-content',
        'evidence-toggle',
        'Expand Evidence Upload section',
        'Collapse Evidence Upload section'
    );
}

/** Toggle the Quality Representative Sign-off section on the create page. */
export function toggleSignoffSection() {
    toggleSection(
        'signoff-section-content',
        'signoff-toggle',
        'Expand Quality Representative Sign-off section',
        'Collapse Quality Representative Sign-off section'
    );
}

/** Toggle the Detailed NCR Log section on the reports page. */
export function toggleLogSection() {
    toggleSection(
        'log-section-content',
        'log-section-toggle',
        'Expand Detailed NCR Log section',
        'Collapse Detailed NCR Log section'
    );
}

/** Toggle the Summary Dashboard section on the reports page. */
export function toggleDashboardSection() {
    toggleSection(
        'dashboard-section-content',
        'dashboard-toggle',
        'Expand Summary Dashboard section',
        'Collapse Summary Dashboard section'
    );
}

/** Toggle the Report Generation section on the reports page. */
export function toggleReportGenerationSection() {
    toggleSection(
        'report-generation-content',
        'report-generation-toggle',
        'Expand Report Generation section',
        'Collapse Report Generation section'
    );
}

/** Toggle the QA Inspector Summary section within reports. */
export function toggleQAReportSummarySection() {
    toggleSection(
        'qa-report-summary-content',
        'qa-report-summary-toggle',
        'Expand Quality Inspector Summary section',
        'Collapse Quality Inspector Summary section'
    );
}

/** Toggle the Engineering Manager Summary section within reports. */
export function toggleEngineeringReportSummarySection() {
    toggleSection(
        'eg-report-summary-content',
        'eg-report-summary-toggle',
        'Expand Engineering Manager Summary section',
        'Collapse Engineering Manager Summary section'
    );
}

/** Toggle the Operations Manager Summary section within reports. */
export function toggleOperationsReportSummarySection() {
    toggleSection(
        'op-report-summary-content',
        'op-report-summary-toggle',
        'Expand Operations Manager Summary section',
        'Collapse Operations Manager Summary section'
    );
}
