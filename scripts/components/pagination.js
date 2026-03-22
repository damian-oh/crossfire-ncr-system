/**
 * Reusable Pagination class.
 *
 * Supports two modes of operation:
 *   1. DOM-row mode  - toggles display of existing <tr> elements (used by
 *      Dashboard and Engineering Action tables). Supply `tableBodyId` and
 *      optionally `getFilteredItems` to pre-filter rows.
 *   2. Data-driven mode - slices a data array and calls a render callback
 *      (used by Reports log table). Supply `getItems` and `renderPage`.
 *
 * Config properties accepted by the constructor:
 *   tableBodyId            - ID of the <tbody> element (DOM-row mode)
 *   paginationInfoId       - ID of the "Showing X-Y of Z" element
 *   pageNumbersContainerId - ID of the container for page number buttons
 *   prevButtonId           - ID of the Previous button
 *   nextButtonId           - ID of the Next button
 *   itemsPerPageSelectId   - ID of the <select> for items-per-page
 *   defaultPerPage         - default items per page (number, defaults to 3)
 *   itemLabel              - noun shown in the info text (default "NCRs")
 *   rowSelector            - selector used to query rows inside the tbody
 *                            (default 'tr[role="row"]')
 *   getFilteredItems       - optional function(allRows) => filteredRows
 *                            for DOM-row mode (e.g. status / eng-review filtering)
 *   getItems               - function that returns the full data array
 *                            (data-driven mode)
 *   renderPage             - function(pageData) called to render the current
 *                            page slice (data-driven mode)
 *   announceToScreenReader - optional function(message) for a11y announcements
 */
export class Pagination {
    constructor(config) {
        this.tableBodyId = config.tableBodyId || null;
        this.paginationInfoId = config.paginationInfoId || null;
        this.pageNumbersContainerId = config.pageNumbersContainerId || null;
        this.prevButtonId = config.prevButtonId || null;
        this.nextButtonId = config.nextButtonId || null;
        this.itemsPerPageSelectId = config.itemsPerPageSelectId || null;
        this.defaultPerPage = config.defaultPerPage || 3;
        this.itemLabel = config.itemLabel || 'NCRs';
        this.rowSelector = config.rowSelector || 'tr[role="row"]';

        // Callbacks
        this.getFilteredItems = config.getFilteredItems || null;
        this.getItems = config.getItems || null;
        this.renderPage = config.renderPage || null;
        this.announceToScreenReader = config.announceToScreenReader || null;

        // Internal state
        this.currentPage = 1;
        this.itemsPerPage = this.defaultPerPage;
    }

    // ---------------------------------------------------------------
    // Public API
    // ---------------------------------------------------------------

    /**
     * Initialise pagination state from the DOM (reads the current value of
     * the items-per-page <select>) then renders the first page.
     */
    init() {
        const itemsPerPageSelect = document.getElementById(this.itemsPerPageSelectId);
        if (itemsPerPageSelect) {
            const selectedValue = itemsPerPageSelect.value || String(this.defaultPerPage);
            this.itemsPerPage = parseInt(selectedValue, 10) || this.defaultPerPage;
            itemsPerPageSelect.value = this.itemsPerPage.toString();
        }
        this.update();
        this.showPage(1);
    }

    /**
     * Display a specific page. In DOM-row mode this hides / shows rows;
     * in data-driven mode it slices the data array and calls renderPage.
     */
    showPage(pageNumber) {
        this.currentPage = pageNumber;

        if (this.getItems && this.renderPage) {
            this._showPageDataDriven(pageNumber);
        } else {
            this._showPageDomRows(pageNumber);
        }
    }

    /**
     * Navigate directly to the given page number.
     */
    goToPage(pageNumber) {
        this.showPage(pageNumber);
        this._announce(`Navigated to page ${pageNumber}`);
    }

    /**
     * Move forward (+1) or backward (-1) by one page.
     */
    changePage(direction) {
        const totalItems = this._getTotalItemCount();
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        const newPage = this.currentPage + direction;

        if (newPage >= 1 && newPage <= totalPages) {
            this.goToPage(newPage);
        }
    }

    /**
     * Called when the user picks a new value from the items-per-page select.
     */
    changeItemsPerPage(newValue) {
        this.itemsPerPage = parseInt(newValue, 10) || this.defaultPerPage;
        this.currentPage = 1;
        this.update();
        this.showPage(1);
        this._announce(`Changed items per page to ${this.itemsPerPage}`);
    }

    /**
     * Re-evaluate total items (useful after external filtering), clamp the
     * current page if necessary, and re-render.
     */
    update() {
        const totalItems = this._getTotalItemCount();
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);

        if (this.currentPage > totalPages && totalPages > 0) {
            this.currentPage = 1;
        }

        this.showPage(this.currentPage);
    }

    /**
     * Rebuild page-number buttons, and enable / disable prev/next buttons.
     */
    updateControls(totalItems) {
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);

        // --- Page number buttons ---
        const container = document.getElementById(this.pageNumbersContainerId);
        if (container) {
            container.innerHTML = '';

            const buttons = this._buildPageNumbers(totalPages);
            buttons.forEach(entry => {
                if (entry.type === 'page') {
                    const btn = document.createElement('button');
                    btn.className = `page-btn${entry.page === this.currentPage ? ' active' : ''}`;
                    btn.textContent = entry.page;
                    btn.onclick = () => this.goToPage(entry.page);
                    container.appendChild(btn);
                } else {
                    // ellipsis
                    const span = document.createElement('span');
                    span.className = 'page-ellipsis';
                    span.textContent = '\u2026';
                    container.appendChild(span);
                }
            });
        }

        // --- Prev / Next buttons ---
        const prevButton = document.getElementById(this.prevButtonId);
        const nextButton = document.getElementById(this.nextButtonId);

        if (prevButton) {
            prevButton.disabled = this.currentPage === 1;
        }
        if (nextButton) {
            nextButton.disabled = this.currentPage === totalPages || totalPages === 0;
        }
    }

    /**
     * Update the "Showing X-Y of Z <items>" info text.
     */
    updateInfo(totalItems, startIndex, endIndex) {
        const infoEl = document.getElementById(this.paginationInfoId);
        if (!infoEl) return;

        const actualEnd = Math.min(endIndex, totalItems);
        const actualStart = totalItems > 0 ? startIndex + 1 : 0;
        infoEl.textContent = `Showing ${actualStart}-${actualEnd} of ${totalItems} ${this.itemLabel}`;
    }

    // ---------------------------------------------------------------
    // Private helpers
    // ---------------------------------------------------------------

    /**
     * DOM-row mode: hides all rows, then shows the slice for the requested
     * page. Calls updateControls and updateInfo afterwards.
     */
    _showPageDomRows(pageNumber) {
        const tbody = document.getElementById(this.tableBodyId);
        if (!tbody) return;

        const allRows = Array.from(tbody.querySelectorAll(this.rowSelector));
        const visibleRows = this.getFilteredItems
            ? this.getFilteredItems(allRows)
            : allRows;

        const startIndex = (pageNumber - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;

        // Hide every row first
        allRows.forEach(row => {
            row.style.display = 'none';
        });

        // Show only the rows that belong to the current page
        for (let i = startIndex; i < endIndex && i < visibleRows.length; i++) {
            if (visibleRows[i]) {
                visibleRows[i].style.display = '';
            }
        }

        this.updateControls(visibleRows.length);
        this.updateInfo(visibleRows.length, startIndex, endIndex);
    }

    /**
     * Data-driven mode: slices the data array and delegates rendering to
     * the caller-supplied renderPage callback. Then updates controls/info.
     */
    _showPageDataDriven(pageNumber) {
        const allItems = this.getItems();
        const totalItems = allItems.length;

        const startIndex = (pageNumber - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageData = allItems.slice(startIndex, endIndex);

        this.renderPage(pageData);

        this.updateControls(totalItems);
        this.updateInfo(totalItems, startIndex, endIndex);
    }

    /**
     * Build an array of { type, page } entries representing page buttons
     * and ellipsis markers. For small page counts every page is shown; for
     * larger counts an ellipsis strategy keeps the list compact.
     */
    _buildPageNumbers(totalPages) {
        const entries = [];

        // If 7 or fewer pages, show them all without ellipsis
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) {
                entries.push({ type: 'page', page: i });
            }
            return entries;
        }

        // Always show first page
        entries.push({ type: 'page', page: 1 });

        if (this.currentPage > 3) {
            entries.push({ type: 'ellipsis' });
        }

        // Pages around the current page
        const rangeStart = Math.max(2, this.currentPage - 1);
        const rangeEnd = Math.min(totalPages - 1, this.currentPage + 1);

        for (let i = rangeStart; i <= rangeEnd; i++) {
            entries.push({ type: 'page', page: i });
        }

        if (this.currentPage < totalPages - 2) {
            entries.push({ type: 'ellipsis' });
        }

        // Always show last page
        entries.push({ type: 'page', page: totalPages });

        return entries;
    }

    /**
     * Return the total number of items currently subject to pagination.
     */
    _getTotalItemCount() {
        if (this.getItems) {
            return this.getItems().length;
        }

        const tbody = document.getElementById(this.tableBodyId);
        if (!tbody) return 0;

        const allRows = Array.from(tbody.querySelectorAll(this.rowSelector));
        const visibleRows = this.getFilteredItems
            ? this.getFilteredItems(allRows)
            : allRows;

        return visibleRows.length;
    }

    /**
     * Fire a screen-reader announcement if the callback was provided.
     */
    _announce(message) {
        if (typeof this.announceToScreenReader === 'function') {
            this.announceToScreenReader(message);
        }
    }
}
