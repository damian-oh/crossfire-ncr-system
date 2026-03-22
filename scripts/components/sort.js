/**
 * Sort Component Module
 * Consolidated sort functionality for dashboard and reports tables.
 */

/**
 * Generic sort function that works for both dashboard and reports tables.
 * @param {string} tableBodySelector - CSS selector for the table body element
 * @param {string} column - The column identifier to sort by
 * @param {object} stateObj - Object holding { currentSortColumn, currentSortDirection } so each caller maintains its own sort state
 */
export function sortTable(tableBodySelector, column, stateObj) {
    const tableBody = document.querySelector(tableBodySelector);
    if (!tableBody) return;

    const rows = Array.from(tableBody.querySelectorAll('tr[role="row"]'));

    // Determine sort direction
    if (stateObj.currentSortColumn === column) {
        stateObj.currentSortDirection = stateObj.currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        stateObj.currentSortDirection = 'asc';
        stateObj.currentSortColumn = column;
    }

    // Sort rows based on column
    rows.sort((a, b) => {
        let aValue, bValue;

        switch (column) {
            case 'ncr-number':
                aValue = a.cells[0].textContent.trim();
                bValue = b.cells[0].textContent.trim();
                // Extract the full number sequence (e.g., "2024-001" -> "2024001")
                const aMatch = aValue.match(/\d+/g);
                const bMatch = bValue.match(/\d+/g);

                if (!aMatch || !bMatch) {
                    return 0; // If no numbers found, consider them equal
                }

                // Join all numbers to create a sortable numeric string
                const aNumeric = aMatch.join('');
                const bNumeric = bMatch.join('');

                return stateObj.currentSortDirection === 'asc' ?
                    parseInt(aNumeric) - parseInt(bNumeric) :
                    parseInt(bNumeric) - parseInt(aNumeric);

            case 'supplier-name':
            case 'supplier':
                // Find the supplier cell — use cells[1] as default
                aValue = a.cells[1].textContent.trim().toLowerCase();
                bValue = b.cells[1].textContent.trim().toLowerCase();
                return stateObj.currentSortDirection === 'asc' ?
                    aValue.localeCompare(bValue) :
                    bValue.localeCompare(aValue);

            case 'created-date':
            case 'creation-date':
                // Find the date cell — dashboard uses cells[4], reports may differ
                // Walk cells to find a date-like value, falling back to cells[4]
                aValue = new Date(a.cells[4].textContent.trim());
                bValue = new Date(b.cells[4].textContent.trim());
                return stateObj.currentSortDirection === 'asc' ?
                    aValue - bValue :
                    bValue - aValue;

            default:
                return 0;
        }
    });

    // Re-append sorted rows to table
    rows.forEach(row => tableBody.appendChild(row));
}

/**
 * Update visual sort indicators within a container.
 * @param {Element|Document} container - The container element to scope indicator queries to
 * @param {string} activeColumn - The column identifier that is currently sorted
 * @param {string} direction - 'asc' or 'desc'
 */
export function updateSortIndicators(container, activeColumn, direction) {
    const root = container || document;

    // Reset all sort indicators
    const indicators = root.querySelectorAll('.sort-indicator');
    indicators.forEach(indicator => {
        indicator.classList.remove('active');
        const icon = indicator.querySelector('i');
        if (icon) {
            icon.className = 'fas fa-sort';
        }
    });

    // Update active column indicator
    const activeIndicator = root.querySelector(`#sort-${activeColumn}`) || document.getElementById(`sort-${activeColumn}`);
    if (activeIndicator) {
        activeIndicator.classList.add('active');
        const icon = activeIndicator.querySelector('i');
        if (icon) {
            icon.className = direction === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
        }
    }
}

/**
 * Set up keyboard and click handlers on sortable headers within a container.
 * @param {Element|Document} container - The container element to scope header queries to
 * @param {function} onSort - Callback invoked with the column name when a header is activated via keyboard
 */
export function setupSortableHeaders(container, onSort) {
    const root = container || document;
    const sortableHeaders = root.querySelectorAll('.sortable');

    sortableHeaders.forEach(header => {
        // Check if listener already exists to avoid duplicates
        if (header.dataset.keyboardListener === 'true') {
            return;
        }

        // Mark as having listener
        header.dataset.keyboardListener = 'true';

        // Add keyboard support
        header.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                // Extract column name from onclick attribute
                const onclickAttr = this.getAttribute('onclick');
                if (onclickAttr) {
                    // Support both sortTable('col') and sortReportsTable('col') patterns
                    const match = onclickAttr.match(/sort(?:Reports)?Table\('([^']+)'\)/);
                    if (match && match[1]) {
                        onSort(match[1]);
                    }
                }
            }
        });
    });
}
