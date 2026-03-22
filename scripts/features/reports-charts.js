import { sampleNCRData } from './ncr-data.js';
import { showNotification } from '../components/notifications.js';

let supplierChart = null;
let statusChart = null;
let timelineChart = null;

let ncrData = [];
let filteredNcrData = [];
let currentLogPage = 1;
let logItemsPerPage = 3;

// Initialize page
let chartRetryCount = 0;
const maxChartRetries = 50; // 5 seconds max wait time

export function initializeReportsPage() {
    console.log('Initializing reports page...');
    ncrData = [...sampleNCRData];
    filteredNcrData = [...ncrData];

    // Initialize items per page from selector
    const itemsPerPageSelect = document.getElementById('log-items-per-page');
    if (itemsPerPageSelect) {
        const selectedValue = itemsPerPageSelect.value || '3';
        logItemsPerPage = parseInt(selectedValue) || 3;
        itemsPerPageSelect.value = logItemsPerPage.toString();
    }

    populateSupplierFilter();
    populateAuditNCRSelect();
    updateStats();

    // Setup keyboard support for sortable headers
    setupSortableHeaders();

    // Reset retry count for this initialization
    chartRetryCount = 0;

    // Initialize charts - ensure Chart.js is available
    function tryInitializeCharts() {
        chartRetryCount++;
        const ChartLib = window.Chart;

        if (ChartLib) {
            console.log('Chart.js available, version:', ChartLib.version || 'unknown');
            // Check if canvas elements exist
            const supplierCanvas = document.getElementById('supplierChart');
            const statusCanvas = document.getElementById('statusChart');
            const timelineCanvas = document.getElementById('timelineChart');

            if (!supplierCanvas || !statusCanvas || !timelineCanvas) {
                if (chartRetryCount < maxChartRetries) {
                    console.warn('Canvas elements not found, retrying...', {
                        supplier: !!supplierCanvas,
                        status: !!statusCanvas,
                        timeline: !!timelineCanvas,
                        retry: chartRetryCount
                    });
                    setTimeout(tryInitializeCharts, 100);
                } else {
                    console.error('Failed to find canvas elements after', maxChartRetries, 'retries');
                }
                return;
            }

            try {
                initializeCharts();
                console.log('All charts initialized successfully');
            } catch (error) {
                console.error('Chart initialization error:', error);
                console.error('Error stack:', error.stack);
            }
        } else {
            if (chartRetryCount < maxChartRetries) {
                console.log('Chart.js not yet available, retrying... (attempt', chartRetryCount + ')');
                setTimeout(tryInitializeCharts, 100);
            } else {
                console.error('Chart.js failed to load after', maxChartRetries, 'retries');
            }
        }
    }

    // Small delay to ensure DOM is ready
    setTimeout(tryInitializeCharts, 200);

    renderNCRTable();
    updateLogPagination();
}

// Initialize when DOM and scripts are ready
export function startInitialization() {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(initializeReportsPage, 100);
    } else {
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(initializeReportsPage, 100);
        });
        window.addEventListener('load', function() {
            setTimeout(initializeReportsPage, 200);
        });
    }
}

// Populate supplier filter dropdown
export function populateSupplierFilter() {
    const supplierSelect = document.getElementById('filter-supplier');
    if (supplierSelect) {
        // Get unique suppliers from ncrData
        const suppliers = [...new Set(ncrData.map(ncr => ncr.supplier).filter(Boolean))].sort();

        // Clear all options except the "All Suppliers" placeholder
        const placeholderText = supplierSelect.querySelector('option[value=""]')?.textContent || 'All Suppliers';
        supplierSelect.innerHTML = '';

        // Add the "All Suppliers" placeholder option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = placeholderText;
        supplierSelect.appendChild(defaultOption);

        // Add unique suppliers
        suppliers.forEach(supplier => {
            const option = document.createElement('option');
            option.value = supplier;
            option.textContent = supplier;
            supplierSelect.appendChild(option);
        });
    }

    // Also populate the log filter supplier dropdown
    const logSupplierSelect = document.getElementById('log-filter-supplier');
    if (logSupplierSelect) {
        // Get unique suppliers from ncrData
        const suppliers = [...new Set(ncrData.map(ncr => ncr.supplier).filter(Boolean))].sort();

        // Clear all options except the "All Suppliers" placeholder
        const placeholderText = logSupplierSelect.querySelector('option[value=""]')?.textContent || 'All Suppliers';
        logSupplierSelect.innerHTML = '';

        // Add the "All Suppliers" placeholder option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = placeholderText;
        logSupplierSelect.appendChild(defaultOption);

        // Add unique suppliers
        suppliers.forEach(supplier => {
            const option = document.createElement('option');
            option.value = supplier;
            option.textContent = supplier;
            logSupplierSelect.appendChild(option);
        });
    }
}

// Update statistics
export function updateStats() {
    const filtered = filteredNcrData;
    const total = filtered.length;
    const active = filtered.filter(n => n.status === 'active').length;
    const closed = filtered.filter(n => n.status === 'closed').length;
    const reinspection = filtered.filter(n => n.status === 'reinspection').length;
    const closingRequested = filtered.filter(n => n.status === 'closing-requested').length;

    const totalEl = document.getElementById('total-ncrs');
    const activeEl = document.getElementById('active-ncrs');
    const closedEl = document.getElementById('closed-ncrs');
    const reinspectionEl = document.getElementById('reinspection-ncrs');
    const closingRequestedEl = document.getElementById('closing-requested-ncrs');
    const avgResolutionEl = document.getElementById('avg-resolution');

    if (totalEl) totalEl.textContent = total;
    if (activeEl) activeEl.textContent = active;
    if (closedEl) closedEl.textContent = closed;
    if (reinspectionEl) reinspectionEl.textContent = reinspection;
    if (closingRequestedEl) closingRequestedEl.textContent = closingRequested;

    // Only update avg-resolution if element exists
    if (avgResolutionEl) {
        const closedNCRs = filtered.filter(n => n.status === 'closed');
        const avgResolution = closedNCRs.length > 0 ? 3.2 : 0;
        avgResolutionEl.textContent = avgResolution.toFixed(1);
    }
}

export function initializeCharts() {
    initializeSupplierChart();
    initializeStatusChart();
    initializeTimelineChart();
}

// Initialize supplier chart
function initializeSupplierChart() {
    const ctx = document.getElementById('supplierChart');
    if (!ctx) {
        console.warn('Supplier chart canvas not found');
        return;
    }

    if (!window.Chart) {
        console.error('Chart.js library not available');
        return;
    }

    const ChartLib = window.Chart;

    const supplierCounts = {};
    filteredNcrData.forEach(ncr => {
        supplierCounts[ncr.supplier] = (supplierCounts[ncr.supplier] || 0) + 1;
    });

    // Sort by count (descending) then by name for consistent display
    const sortedSuppliers = Object.entries(supplierCounts)
        .sort((a, b) => {
            if (b[1] !== a[1]) return b[1] - a[1]; // Sort by count descending
            return a[0].localeCompare(b[0]); // Then by name
        });

    const labels = sortedSuppliers.map(([supplier]) => supplier);
    const data = sortedSuppliers.map(([, count]) => count);

    console.log('Supplier chart data:', { labels, data });

    if (supplierChart !== null) supplierChart.destroy();

    supplierChart = new ChartLib(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'NCRs by Supplier',
                data: data,
                backgroundColor: 'rgba(23, 52, 81, 0.8)',
                borderColor: 'rgba(23, 52, 81, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        precision: 0
                    }
                }
            }
        }
    });
}

// Initialize status chart
function initializeStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) {
        console.warn('Status chart canvas not found');
        return;
    }

    if (!window.Chart) {
        console.error('Chart.js library not available');
        return;
    }

    const ChartLib = window.Chart;

    const statusCounts = {
        active: filteredNcrData.filter(n => n.status === 'active').length,
        closed: filteredNcrData.filter(n => n.status === 'closed').length,
        reinspection: filteredNcrData.filter(n => n.status === 'reinspection').length,
        closingRequested: filteredNcrData.filter(n => n.status === 'closing-requested').length
    };

    console.log('Status chart data:', statusCounts);

    if (statusChart !== null) statusChart.destroy();

    statusChart = new ChartLib(ctx, {
        type: 'pie',
        data: {
            labels: ['Active', 'Closed', 'Re-Inspection', 'Closing Requested'],
            datasets: [{
                label: 'NCRs by Status',
                data: [statusCounts.active, statusCounts.closed, statusCounts.reinspection, statusCounts.closingRequested],
                backgroundColor: [
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(40, 167, 69, 0.8)',
                    'rgba(23, 162, 184, 0.8)',
                    'rgba(255, 243, 205, 0.8)'
                ],
                borderColor: [
                    'rgba(255, 193, 7, 1)',
                    'rgba(40, 167, 69, 1)',
                    'rgba(23, 162, 184, 1)',
                    'rgba(255, 243, 205, 0.8)'
                ],
                borderWidth: [1, 1, 1, 0]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Initialize timeline chart
function initializeTimelineChart() {
    const ctx = document.getElementById('timelineChart');
    if (!ctx) {
        console.warn('Timeline chart canvas not found');
        return;
    }

    if (!window.Chart) {
        console.error('Chart.js library not available');
        return;
    }

    const ChartLib = window.Chart;

    // Group by month
    const monthlyData = {};
    filteredNcrData.forEach(ncr => {
        const month = ncr.creationDate.substring(0, 7); // YYYY-MM
        monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    // Sort months chronologically
    const sortedMonths = Object.keys(monthlyData).sort();

    // Format labels as "MMM YYYY" (e.g., "Dec 2023", "Jan 2024")
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const labels = sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        return `${monthNames[parseInt(monthNum) - 1]} ${year}`;
    });

    const data = sortedMonths.map(month => monthlyData[month]);

    console.log('Timeline chart data:', { labels, data });

    if (timelineChart !== null) timelineChart.destroy();

    timelineChart = new ChartLib(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'NCRs Created',
                data: data,
                borderColor: 'rgba(23, 52, 81, 1)',
                backgroundColor: 'rgba(23, 52, 81, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        precision: 0
                    }
                }
            }
        }
    });
}

// Apply filters
export function applyFilters() {
    const dateFrom = document.getElementById('filter-date-from').value;
    const dateTo = document.getElementById('filter-date-to').value;
    const status = document.getElementById('filter-status').value;
    const supplier = document.getElementById('filter-supplier').value;
    const department = document.getElementById('filter-department').value;

    filteredNcrData = ncrData.filter(ncr => {
        if (dateFrom && ncr.creationDate < dateFrom) return false;
        if (dateTo && ncr.creationDate > dateTo) return false;
        if (status && ncr.status !== status) return false;
        if (supplier && ncr.supplier !== supplier) return false;
        if (department && ncr.department.toLowerCase() !== department.toLowerCase()) return false;
        return true;
    });

    currentLogPage = 1;
    updateStats();
    initializeCharts();
    renderNCRTable();
    updateLogPagination();
}

// Clear filters
export function clearFilters() {
    document.getElementById('filter-date-from').value = '';
    document.getElementById('filter-date-to').value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-supplier').value = '';
    document.getElementById('filter-department').value = '';

    filteredNcrData = [...ncrData];
    currentLogPage = 1;
    updateStats();
    initializeCharts();
    renderNCRTable();
    updateLogPagination();
}

// Refresh dashboard
export function refreshDashboard() {
    showNotification('Refreshing dashboard...', 'info');
    setTimeout(() => {
        updateStats();
        initializeCharts();
        showNotification('Dashboard refreshed!', 'success');
    }, 500);
}

// Populate audit trail NCR select
function populateAuditNCRSelect() {
    const select = document.getElementById('audit-ncr-select');
    if (!select) return;

    ncrData.forEach(ncr => {
        const option = document.createElement('option');
        option.value = ncr.ncrNumber;
        option.textContent = `${ncr.ncrNumber} - ${ncr.supplier}`;
        select.appendChild(option);
    });
}

// Setup keyboard support for sortable headers
function setupSortableHeaders() {
    const sortableHeaders = document.querySelectorAll('.sortable');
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
                    const match = onclickAttr.match(/sortReportsTable\('([^']+)'\)/);
                    if (match && match[1]) {
                        sortReportsTable(match[1]);
                    }
                }
            }
        });
    });
}

// Render NCR table (local reference needed by applyFilters/clearFilters)
function renderNCRTable() {
    const tbody = document.getElementById('ncr-log-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    const startIndex = (currentLogPage - 1) * logItemsPerPage;
    const endIndex = startIndex + logItemsPerPage;
    const pageData = filteredNcrData.slice(startIndex, endIndex);

    pageData.forEach(ncr => {
        const row = document.createElement('tr');
        row.setAttribute('role', 'row');

        const statusBadgeClass = `status-badge status-${ncr.status}`;
        const statusText = ncr.status.charAt(0).toUpperCase() + ncr.status.slice(1);

        row.innerHTML = `
            <td><strong>${ncr.ncrNumber}</strong></td>
            <td>${ncr.supplier}</td>
            <td>${ncr.creationDate}</td>
            <td><span class="${statusBadgeClass}">${statusText}</span></td>
            <td>${ncr.department}</td>
            <td>${ncr.assignedUser}</td>
            <td>
                <button class="btn btn-primary" onclick="viewNCRDetails('${ncr.ncrNumber}')" aria-label="View NCR ${ncr.ncrNumber}">
                    <i class="fas fa-eye" aria-hidden="true"></i> Details
                </button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// Sort reports table
function sortReportsTable(column) {
    if (reportsCurrentSortColumn === column) {
        reportsCurrentSortDirection = reportsCurrentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        reportsCurrentSortDirection = 'asc';
        reportsCurrentSortColumn = column;
    }

    filteredNcrData.sort((a, b) => {
        let aValue, bValue;

        switch (column) {
            case 'ncr-number':
                // Extract numeric parts for proper sorting (e.g., "2024-001" -> "2024001")
                const aMatch = a.ncrNumber.match(/\d+/g);
                const bMatch = b.ncrNumber.match(/\d+/g);

                if (aMatch && bMatch) {
                    const aNumeric = parseInt(aMatch.join(''));
                    const bNumeric = parseInt(bMatch.join(''));
                    return reportsCurrentSortDirection === 'asc'
                        ? aNumeric - bNumeric
                        : bNumeric - aNumeric;
                }
                // Fallback to string comparison if no numbers found
                aValue = a.ncrNumber;
                bValue = b.ncrNumber;
                break;
            case 'supplier':
                aValue = a.supplier.toLowerCase();
                bValue = b.supplier.toLowerCase();
                break;
            case 'creation-date':
                aValue = new Date(a.creationDate);
                bValue = new Date(b.creationDate);
                break;
            default:
                return 0;
        }

        if (typeof aValue === 'string') {
            return reportsCurrentSortDirection === 'asc'
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
        } else {
            return reportsCurrentSortDirection === 'asc'
                ? aValue - bValue
                : bValue - aValue;
        }
    });

    // Reset to first page when sorting
    currentLogPage = 1;
    updateSortIndicators(column, reportsCurrentSortDirection);
    renderNCRTable();
    updateLogPagination();
}

// Update sort indicators
function updateSortIndicators(activeColumn, direction) {
    const indicators = document.querySelectorAll('.sort-indicator');
    indicators.forEach(indicator => {
        indicator.classList.remove('active');
        const icon = indicator.querySelector('i');
        if (icon) {
            icon.className = 'fas fa-sort';
        }
    });

    const activeIndicator = document.getElementById(`sort-${activeColumn}`);
    if (activeIndicator) {
        activeIndicator.classList.add('active');
        const icon = activeIndicator.querySelector('i');
        if (icon) {
            icon.className = direction === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
        }
    }
}

// Update log pagination
function updateLogPagination() {
    const totalItems = filteredNcrData.length;
    const totalPages = Math.ceil(totalItems / logItemsPerPage);

    const pageNumbersContainer = document.getElementById('log-page-numbers');
    const prevButton = document.getElementById('log-prev-page');
    const nextButton = document.getElementById('log-next-page');
    const paginationInfo = document.getElementById('log-pagination-info');

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-btn ${i === currentLogPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToLogPage(i);
            pageNumbersContainer.appendChild(pageBtn);
        }
    }

    if (prevButton) prevButton.disabled = currentLogPage === 1;
    if (nextButton) nextButton.disabled = currentLogPage === totalPages || totalPages === 0;

    if (paginationInfo) {
        const startIndex = (currentLogPage - 1) * logItemsPerPage;
        const endIndex = Math.min(startIndex + logItemsPerPage, totalItems);
        const actualStart = totalItems > 0 ? startIndex + 1 : 0;
        paginationInfo.textContent = `Showing ${actualStart}-${endIndex} of ${totalItems} NCRs`;
    }
}

// Change log page
function changeLogPage(direction) {
    const totalPages = Math.ceil(filteredNcrData.length / logItemsPerPage);
    const newPage = currentLogPage + direction;

    if (newPage >= 1 && newPage <= totalPages) {
        currentLogPage = newPage;
        renderNCRTable();
        updateLogPagination();
    }
}

// Go to log page
function goToLogPage(pageNumber) {
    currentLogPage = pageNumber;
    renderNCRTable();
    updateLogPagination();
}

// Sort state variables needed by sortReportsTable
let reportsCurrentSortColumn = '';
let reportsCurrentSortDirection = 'asc';
