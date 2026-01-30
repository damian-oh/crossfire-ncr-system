// Reports Page JavaScript - wrapped in IIFE to avoid variable conflicts
(function() {
'use strict';

let ncrData = [];
let filteredNcrData = [];
let currentLogPage = 1;
let logItemsPerPage = 3;
let reportsCurrentSortColumn = '';
let reportsCurrentSortDirection = 'asc';
let supplierChart = null;
let statusChart = null;
let timelineChart = null;
// NCR Selection Modal variables
let closedNCRs = [];
let filteredClosedNCRs = [];
let currentNCRPage = 1;
let ncrItemsPerPage = 5;

// Sample NCR data - 6 suppliers, dates Jan-Dec 2024, 25 total (10 active, 7 closed, 3 reinspection, 5 closing-requested)
const sampleNCRData = [
    // January 2024
    { ncrNumber: '2024-001', supplier: 'Precision Valves Inc.', creationDate: '2024-01-15', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10001' },
    { ncrNumber: '2024-002', supplier: 'Metal Works Corp.', creationDate: '2024-01-22', status: 'closed', department: 'Quality', assignedUser: 'John Smith', poNumber: 'PO-10002' },
    // February 2024
    { ncrNumber: '2024-003', supplier: 'Gasket Solutions Ltd.', creationDate: '2024-02-08', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10003' },
    { ncrNumber: '2024-004', supplier: 'Steel Components Corp.', creationDate: '2024-02-18', status: 'closed', department: 'Quality', assignedUser: 'John Smith', poNumber: 'PO-10004' },
    // March 2024
    { ncrNumber: '2024-005', supplier: 'Electrical Systems Ltd.', creationDate: '2024-03-05', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10005' },
    { ncrNumber: '2024-006', supplier: 'Hydraulic Systems Inc.', creationDate: '2024-03-20', status: 'closed', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10006' },
    // April 2024
    { ncrNumber: '2024-007', supplier: 'Precision Valves Inc.', creationDate: '2024-04-12', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10007' },
    // May 2024
    { ncrNumber: '2024-008', supplier: 'Metal Works Corp.', creationDate: '2024-05-03', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10008' },
    { ncrNumber: '2024-009', supplier: 'Gasket Solutions Ltd.', creationDate: '2024-05-25', status: 'closed', department: 'Quality', assignedUser: 'John Smith', poNumber: 'PO-10009' },
    // June 2024
    { ncrNumber: '2024-010', supplier: 'Steel Components Corp.', creationDate: '2024-06-10', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10010' },
    { ncrNumber: '2024-011', supplier: 'Electrical Systems Ltd.', creationDate: '2024-06-28', status: 'closed', department: 'Quality', assignedUser: 'John Smith', poNumber: 'PO-10011' },
    // July 2024
    { ncrNumber: '2024-012', supplier: 'Hydraulic Systems Inc.', creationDate: '2024-07-15', status: 'active', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10012' },
    { ncrNumber: '2024-013', supplier: 'Precision Valves Inc.', creationDate: '2024-07-30', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10013' },
    // August 2024
    { ncrNumber: '2024-014', supplier: 'Metal Works Corp.', creationDate: '2024-08-14', status: 'closed', department: 'Quality', assignedUser: 'John Smith', poNumber: 'PO-10014' },
    // September 2024
    { ncrNumber: '2024-015', supplier: 'Gasket Solutions Ltd.', creationDate: '2024-09-05', status: 'active', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10015' },
    { ncrNumber: '2024-016', supplier: 'Steel Components Corp.', creationDate: '2024-09-19', status: 'closed', department: 'Quality', assignedUser: 'John Smith', poNumber: 'PO-10016' },
    // October 2024
    { ncrNumber: '2024-017', supplier: 'Electrical Systems Ltd.', creationDate: '2024-10-11', status: 'reinspection', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10017' },
    // November 2024
    { ncrNumber: '2024-018', supplier: 'Hydraulic Systems Inc.', creationDate: '2024-11-07', status: 'reinspection', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10018' },
    { ncrNumber: '2024-019', supplier: 'Precision Valves Inc.', creationDate: '2024-11-22', status: 'active', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10019' },
    // December 2024
    { ncrNumber: '2024-020', supplier: 'Metal Works Corp.', creationDate: '2024-12-05', status: 'reinspection', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10020' },
    // Closing Requested NCRs
    { ncrNumber: '2024-021', supplier: 'Precision Valves Inc.', creationDate: '2024-02-15', status: 'closing-requested', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10021' },
    { ncrNumber: '2024-022', supplier: 'Gasket Solutions Ltd.', creationDate: '2024-05-20', status: 'closing-requested', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10022' },
    { ncrNumber: '2024-023', supplier: 'Electrical Systems Ltd.', creationDate: '2024-08-10', status: 'closing-requested', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10023' },
    { ncrNumber: '2024-024', supplier: 'Metal Works Corp.', creationDate: '2024-10-25', status: 'closing-requested', department: 'Engineering', assignedUser: 'Alex Smith', poNumber: 'PO-10024' },
    { ncrNumber: '2024-025', supplier: 'Steel Components Corp.', creationDate: '2024-12-15', status: 'closing-requested', department: 'Operations', assignedUser: 'Sarah Johnson', poNumber: 'PO-10025' }
];

// Initialize page
let chartRetryCount = 0;
const maxChartRetries = 50; // 5 seconds max wait time

function initializeReportsPage() {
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
function startInitialization() {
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

// Start initialization
startInitialization();

// Populate supplier filter dropdown
function populateSupplierFilter() {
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

// Update statistics
function updateStats() {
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

// Initialize charts
function initializeCharts() {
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
function applyFilters() {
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
function clearFilters() {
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

// Apply log filters (for Detailed NCR Log section)
function applyLogFilters() {
    const ncrNumber = document.getElementById('log-filter-ncr-number').value.trim().toLowerCase();
    const supplier = document.getElementById('log-filter-supplier').value;
    const dateFrom = document.getElementById('log-filter-date-from').value;
    const dateTo = document.getElementById('log-filter-date-to').value;
    const status = document.getElementById('log-filter-status').value;
    const department = document.getElementById('log-filter-department').value;
    
    filteredNcrData = ncrData.filter(ncr => {
        // Filter by NCR number
        if (ncrNumber && !ncr.ncrNumber.toLowerCase().includes(ncrNumber)) {
            return false;
        }
        
        // Filter by supplier
        if (supplier && ncr.supplier !== supplier) {
            return false;
        }
        
        // Filter by date range
        if (dateFrom && ncr.creationDate < dateFrom) {
            return false;
        }
        if (dateTo && ncr.creationDate > dateTo) {
            return false;
        }
        
        // Filter by status
        if (status && ncr.status !== status) {
            return false;
        }
        
        // Filter by department
        if (department && ncr.department.toLowerCase() !== department.toLowerCase()) {
            return false;
        }
        
        return true;
    });
    
    // Reapply current sort if one is active
    if (reportsCurrentSortColumn) {
        // Temporarily store current sort state
        const savedColumn = reportsCurrentSortColumn;
        const savedDirection = reportsCurrentSortDirection;
        // Reset sort state so sortReportsTable treats it as a new sort
        reportsCurrentSortColumn = '';
        reportsCurrentSortDirection = 'asc';
        // Now sort with the saved column
        sortReportsTable(savedColumn);
        // If we need descending, toggle once
        if (savedDirection === 'desc' && reportsCurrentSortDirection === 'asc') {
            sortReportsTable(savedColumn);
        }
    }
    
    currentLogPage = 1;
    updateStats();
    initializeCharts();
    renderNCRTable();
    updateLogPagination();
}

// Clear log filters
function clearLogFilters() {
    document.getElementById('log-filter-ncr-number').value = '';
    document.getElementById('log-filter-supplier').value = '';
    document.getElementById('log-filter-date-from').value = '';
    document.getElementById('log-filter-date-to').value = '';
    document.getElementById('log-filter-status').value = '';
    document.getElementById('log-filter-department').value = '';
    
    filteredNcrData = [...ncrData];
    currentLogPage = 1;
    updateStats();
    initializeCharts();
    renderNCRTable();
    updateLogPagination();
}

// Search NCRs (kept for backward compatibility, but now uses applyLogFilters)
function searchNCRs() {
    // This function is kept for backward compatibility
    // If there's a search-input field, we'll use it to filter by NCR number
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            document.getElementById('log-filter-ncr-number').value = searchTerm;
        } else {
            document.getElementById('log-filter-ncr-number').value = '';
        }
    }
    applyLogFilters();
}

// Render NCR table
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

// Change log items per page
function changeLogItemsPerPage(newValue) {
    logItemsPerPage = parseInt(newValue) || 3;
    currentLogPage = 1; // Reset to first page when changing items per page
    renderNCRTable();
    updateLogPagination();
}

function toggleCollapsibleSection({ contentId, toggleId, expandLabel, collapseLabel }) {
    const content = document.getElementById(contentId);
    const toggleBtn = document.getElementById(toggleId);
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const icon = toggleBtn.querySelector('i');

    if (isExpanded) {
        content.classList.remove('show');
        toggleBtn.setAttribute('aria-label', expandLabel);
        toggleBtn.setAttribute('aria-expanded', 'false');
        if (icon) {
            icon.classList.remove('fa-chevron-up');
            icon.classList.add('fa-chevron-down');
            if (!icon.classList.contains('fas')) {
                icon.classList.add('fas');
            }
            icon.setAttribute('aria-hidden', 'true');
        }
    } else {
        content.classList.add('show');
        toggleBtn.setAttribute('aria-label', collapseLabel);
        toggleBtn.setAttribute('aria-expanded', 'true');
        if (icon) {
            icon.classList.remove('fa-chevron-down');
            icon.classList.add('fa-chevron-up');
            if (!icon.classList.contains('fas')) {
                icon.classList.add('fas');
            }
            icon.setAttribute('aria-hidden', 'true');
        }
    }
}

// Toggle log section
function toggleLogSection() {
    toggleCollapsibleSection({
        contentId: 'log-section-content',
        toggleId: 'log-section-toggle',
        expandLabel: 'Expand Detailed NCR Log section',
        collapseLabel: 'Collapse Detailed NCR Log section'
    });
}

// Toggle dashboard section
function toggleDashboardSection() {
    toggleCollapsibleSection({
        contentId: 'dashboard-section-content',
        toggleId: 'dashboard-toggle',
        expandLabel: 'Expand Summary Dashboard section',
        collapseLabel: 'Collapse Summary Dashboard section'
    });
}

// Toggle report generation section
function toggleReportGenerationSection() {
    toggleCollapsibleSection({
        contentId: 'report-generation-content',
        toggleId: 'report-generation-toggle',
        expandLabel: 'Expand Report Generation section',
        collapseLabel: 'Collapse Report Generation section'
    });
}

// Toggle QA summary within reports
function toggleQAReportSummarySection() {
    toggleCollapsibleSection({
        contentId: 'qa-report-summary-content',
        toggleId: 'qa-report-summary-toggle',
        expandLabel: 'Expand Quality Inspector Summary section',
        collapseLabel: 'Collapse Quality Inspector Summary section'
    });
}

// Toggle Engineering summary within reports
function toggleEngineeringReportSummarySection() {
    toggleCollapsibleSection({
        contentId: 'eg-report-summary-content',
        toggleId: 'eg-report-summary-toggle',
        expandLabel: 'Expand Engineering Manager Summary section',
        collapseLabel: 'Collapse Engineering Manager Summary section'
    });
}

// Toggle Operations Manager summary within reports
function toggleOperationsReportSummarySection() {
    toggleCollapsibleSection({
        contentId: 'op-report-summary-content',
        toggleId: 'op-report-summary-toggle',
        expandLabel: 'Expand Operations Manager Summary section',
        collapseLabel: 'Collapse Operations Manager Summary section'
    });
}

// View NCR details
function viewNCRDetails(ncrNumber) {
    // Navigate to appropriate page based on status
    const ncr = ncrData.find(n => n.ncrNumber === ncrNumber);
    if (!ncr) return;
    
    if (ncr.status === 'reinspection') {
        window.location.href = `qa_create.html?id=${ncrNumber}&created=${ncr.creationDate}&reinspection=1`;
    } else if (ncr.status === 'closing-requested') {
        if (ncr.department === 'Engineering') {
            window.location.href = `eg_create.html?id=${ncrNumber}&created=${ncr.creationDate}`;
        } else {
            window.location.href = `op_create.html?id=${ncrNumber}&created=${ncr.creationDate}`;
        }
    } else if (ncr.department === 'Engineering') {
        window.location.href = `eg_create.html?id=${ncrNumber}&created=${ncr.creationDate}`;
    } else {
        window.location.href = `qa_edit.html?id=${ncrNumber}&created=${ncr.creationDate}`;
    }
}

// Load audit trail
function loadAuditTrail() {
    const select = document.getElementById('audit-ncr-select');
    const content = document.getElementById('audit-trail-content');
    if (!select || !content) return;
    
    const ncrNumber = select.value;
    if (!ncrNumber) {
        content.innerHTML = '<p class="text-muted">Select an NCR from the dropdown above to view its history and audit trail.</p>';
        return;
    }
    
    const trail = auditTrailData[ncrNumber] || [];
    const ncr = ncrData.find(n => n.ncrNumber === ncrNumber);
    
    if (trail.length === 0) {
        content.innerHTML = `<p class="text-muted">No audit trail available for NCR ${ncrNumber}.</p>`;
        return;
    }
    
    let html = `<h4>Audit Trail for NCR ${ncrNumber}</h4>`;
    if (ncr) {
        html += `<p><strong>Supplier:</strong> ${ncr.supplier} | <strong>Status:</strong> ${ncr.status.charAt(0).toUpperCase() + ncr.status.slice(1)} | <strong>Department:</strong> ${ncr.department}</p>`;
    }
    
    trail.forEach(item => {
        html += `
            <div class="audit-trail-item">
                <div class="audit-trail-item-header">
                    <span class="audit-trail-item-action">${item.action}</span>
                    <span class="audit-trail-item-timestamp">${item.timestamp}</span>
                </div>
                <div class="audit-trail-item-details">
                    ${item.details}
                </div>
                <div class="audit-trail-item-user">
                    <i class="fas fa-user" aria-hidden="true"></i> ${item.user}
                </div>
            </div>
        `;
    });
    
    content.innerHTML = html;
}

// Refresh dashboard
function refreshDashboard() {
    if (window.showNotification) {
        window.showNotification('Refreshing dashboard...', 'info');
    }
    setTimeout(() => {
        updateStats();
        initializeCharts();
        if (window.showNotification) {
            window.showNotification('Dashboard refreshed!', 'success');
        }
    }, 500);
}

// Export functions
function exportAllToExcel() {
    if (window.showNotification) {
        window.showNotification('Exporting all NCR data to Excel...', 'info');
    }
    // In a real application, this would generate and download an Excel file
    setTimeout(() => {
        if (window.showNotification) {
            window.showNotification('All NCR data exported to Excel successfully!', 'success');
        }
    }, 2000);
}

function exportAllToPDF() {
    if (window.showNotification) {
        window.showNotification('Exporting all NCR data to PDF...', 'info');
    }
    // In a real application, this would generate and download a PDF file
    setTimeout(() => {
        if (window.showNotification) {
            window.showNotification('All NCR data exported to PDF successfully!', 'success');
        }
    }, 2000);
}

function exportTableToExcel() {
    if (window.showNotification) {
        window.showNotification('Exporting Detailed NCR Log table to Excel...', 'info');
    }
    // In a real application, this would generate and download an Excel file
    setTimeout(() => {
        if (window.showNotification) {
            window.showNotification('Detailed NCR Log table exported to Excel successfully!', 'success');
        }
    }, 2000);
}

function generatePDFReport() {
    // Check if jsPDF is available
    if (typeof window.jspdf === 'undefined') {
        if (window.showNotification) {
            window.showNotification('PDF library not loaded. Please refresh the page.', 'error');
        }
        return;
    }
    
    const reportTypeSelect = document.querySelector('input[name="report-type"]:checked');
    const reportType = reportTypeSelect ? reportTypeSelect.value : 'report';
    const reportTypeLabel = reportType === 'full-internal' ? 'Full Internal' : 
                           reportType === 'supplier' ? 'Supplier' : 'Report';
    
    // Get selected NCR number
    const selectedNCRNumber = document.getElementById('selected-ncr-number');
    const ncrNumber = selectedNCRNumber ? selectedNCRNumber.textContent.trim() : 'N/A';
    
    if (!ncrNumber || ncrNumber === 'N/A') {
        if (window.showNotification) {
            window.showNotification('Please select an NCR first before generating the PDF report.', 'error');
        }
        return;
    }
    
    if (window.showNotification) {
        window.showNotification(`Generating ${reportTypeLabel} PDF report...`, 'info');
    }
    
    try {
        // Generate PDF (no logo needed)
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
            
            // Helper function to get text content from element
            function getTextContent(elementId) {
                const el = document.getElementById(elementId);
                return el ? el.textContent.trim() : '—';
            }
            
            // Set up PDF styling
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 20;
            const lineHeight = 7;
            let yPos = margin;
            const sectionPadding = 8;
            const sectionMargin = 15; // Increased margin between sections
            const borderRadius = 4;
            
            // Helper function to add a new page if needed
            function checkNewPage(requiredSpace = 20) {
                if (yPos + requiredSpace > pageHeight - margin) {
                    doc.addPage();
                    yPos = margin;
                    return true;
                }
                return false;
            }
            
            // Helper function to draw a section background
            // This should be called before drawing section content, with estimated height
            // We use a large estimated height to ensure it covers the entire section
            function drawSectionBackgroundBefore(startY, estimatedHeight) {
                const bgColor = [240, 240, 240]; // Light gray
                doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
                doc.setDrawColor(200, 200, 200); // Border color
                doc.setLineWidth(0.5);
                
                // Calculate background rectangle position
                const rectX = margin - sectionPadding;
                const rectY = startY - sectionPadding - lineHeight - 3; // Account for header
                const rectWidth = pageWidth - 2 * margin + 2 * sectionPadding;
                // Use estimated height, but make it large enough to cover most sections
                const rectHeight = Math.min(estimatedHeight + 2 * sectionPadding + lineHeight + 3, pageHeight - rectY - margin);
                
                // Draw rounded rectangle (background drawn first, content will be on top)
                doc.roundedRect(rectX, rectY, rectWidth, rectHeight, borderRadius, borderRadius, 'FD'); // FD = fill and draw
            }
            
            // Helper function to redraw section background with actual height (after content is drawn)
            // This ensures the background covers the entire section
            function redrawSectionBackground(startY, endY) {
                const bgColor = [240, 240, 240]; // Light gray
                doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
                doc.setDrawColor(200, 200, 200); // Border color
                doc.setLineWidth(0.5);
                
                // Calculate background rectangle position
                const rectX = margin - sectionPadding;
                const rectY = startY - sectionPadding - lineHeight - 3; // Account for header
                const rectWidth = pageWidth - 2 * margin + 2 * sectionPadding;
                const rectHeight = endY - startY + 2 * sectionPadding + lineHeight + 3;
                
                // Draw rounded rectangle - this will be on top, so we need to redraw content
                // Actually, better approach: save the content positions and redraw after background
                // For now, just draw the background - it might cover content, but we'll fix this
                doc.roundedRect(rectX, rectY, rectWidth, rectHeight, borderRadius, borderRadius, 'FD');
            }
            
            // Helper function to add a section header
            function addSectionHeader(title) {
                checkNewPage(15);
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                doc.setTextColor(23, 52, 81); // Primary color
                doc.text(title, margin, yPos);
                yPos += lineHeight + 3;
                doc.setFontSize(10);
                doc.setFont(undefined, 'normal');
                doc.setTextColor(0, 0, 0);
            }
            
            // Helper function to add a field in two-column layout
            function addFieldTwoColumn(label, value, column = 1, columnWidth = (pageWidth - 2 * margin - 10) / 2) {
                checkNewPage(10);
                const columnGap = 10;
                const xPos = margin + (column === 1 ? 0 : columnWidth + columnGap);
                const labelText = label + ':';
                const spacing = 5; // Fixed spacing between label and value
                
                doc.setFont(undefined, 'bold');
                doc.text(labelText, xPos, yPos);
                doc.setFont(undefined, 'normal');
                const labelWidth = doc.getTextWidth(labelText);
                const maxValueWidth = columnWidth - labelWidth - spacing - 5;
                const valueLines = doc.splitTextToSize(value, maxValueWidth);
                doc.text(valueLines, xPos + labelWidth + spacing, yPos);
                yPos += valueLines.length * lineHeight;
            }
            
            // Helper function to add a field (single column)
            function addField(label, value, indent = 0) {
                checkNewPage(10);
                const xPos = margin + indent;
                const labelText = label + ':';
                const spacing = 5; // Fixed spacing between label and value
                
                doc.setFont(undefined, 'bold');
                doc.text(labelText, xPos, yPos);
                doc.setFont(undefined, 'normal');
                const labelWidth = doc.getTextWidth(labelText);
                doc.text(value, xPos + labelWidth + spacing, yPos);
                yPos += lineHeight;
            }
            
            // Header section - no logo
            yPos = margin;
            
            // Title (left-aligned, larger font size)
            doc.setFontSize(20);
            doc.setFont(undefined, 'bold');
            doc.setTextColor(23, 52, 81);
            doc.text('CrossFire NCR System - Report', margin, yPos);
            yPos += lineHeight + 2;
            
            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.text(`NCR Number: ${ncrNumber}`, margin, yPos);
            yPos += lineHeight + 2;
            
            doc.setFontSize(10);
            doc.text(`Report Type: ${reportTypeLabel}`, margin, yPos);
            yPos += lineHeight + 10;
            
            // Add description of Non-conformance report
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.setTextColor(0, 0, 0);
            const descriptionText = 'A Non-conformance Report (NCR) documents quality issues, defects, or deviations from specifications to ensure proper tracking, resolution, and prevention of future occurrences.';
            const descriptionWidth = pageWidth - 2 * margin;
            const descriptionLines = doc.splitTextToSize(descriptionText, descriptionWidth);
            doc.text(descriptionLines, margin, yPos);
            yPos += descriptionLines.length * lineHeight + 10;
        
        // Add margin before Quality Inspector Summary to avoid covering Report Type
        yPos += sectionMargin;
        
        // Quality Inspector Summary - Two Column Layout
        const qaSectionStartY = yPos;
        const qaEstimatedHeight = 150; // Large estimated height for QA section
        drawSectionBackgroundBefore(qaSectionStartY, qaEstimatedHeight);
        addSectionHeader('Quality Inspector Summary');
        
        const columnWidth = (pageWidth - 2 * margin - 10) / 2; // Subtract gap between columns
        const columnGap = 10;
        let leftColumnY = yPos;
        let rightColumnY = yPos;
        
        // Left Column
        addFieldTwoColumn('Process', getTextContent('qa-report-summary-process'), 1, columnWidth);
        leftColumnY = yPos;
        yPos = rightColumnY;
        
        // Right Column
        addFieldTwoColumn('Item Marked', getTextContent('qa-report-summary-item'), 2, columnWidth);
        rightColumnY = yPos;
        yPos = Math.max(leftColumnY, rightColumnY);
        leftColumnY = yPos;
        rightColumnY = yPos;
        
        // Left Column
        addFieldTwoColumn('Supplier', getTextContent('qa-report-summary-supplier'), 1, columnWidth);
        leftColumnY = yPos;
        yPos = rightColumnY;
        
        // Right Column
        addFieldTwoColumn('PO/Prod No.', getTextContent('qa-report-summary-po'), 2, columnWidth);
        rightColumnY = yPos;
        yPos = Math.max(leftColumnY, rightColumnY);
        leftColumnY = yPos;
        rightColumnY = yPos;
        
        // Left Column
        addFieldTwoColumn('Sales Order', getTextContent('qa-report-summary-sales-order'), 1, columnWidth);
        leftColumnY = yPos;
        yPos = rightColumnY;
        
        // Right Column
        addFieldTwoColumn('Evidence', getTextContent('qa-report-summary-evidence'), 2, columnWidth);
        rightColumnY = yPos;
        yPos = Math.max(leftColumnY, rightColumnY);
        leftColumnY = yPos;
        rightColumnY = yPos;
        
        // Left Column
        addFieldTwoColumn('Qty Received', getTextContent('qa-report-summary-qty-received'), 1, columnWidth);
        leftColumnY = yPos;
        yPos = rightColumnY;
        
        // Right Column
        addFieldTwoColumn('Qty Defective', getTextContent('qa-report-summary-qty-defective'), 2, columnWidth);
        rightColumnY = yPos;
        yPos = Math.max(leftColumnY, rightColumnY);
        leftColumnY = yPos;
        rightColumnY = yPos;
        
        // Left Column
        addFieldTwoColumn('QA Rep Name', getTextContent('qa-report-summary-rep'), 1, columnWidth);
        leftColumnY = yPos;
        yPos = rightColumnY;
        
        // Right Column
        addFieldTwoColumn('QA Date', getTextContent('qa-report-summary-date'), 2, columnWidth);
        rightColumnY = yPos;
        yPos = Math.max(leftColumnY, rightColumnY);
        
        // Item Description (full width)
        const itemDescription = getTextContent('qa-report-summary-item-description');
        checkNewPage(15);
        yPos += 3;
        doc.setFont(undefined, 'bold');
        doc.text('Item Description:', margin, yPos);
        yPos += lineHeight;
        doc.setFont(undefined, 'normal');
        const descWidth = pageWidth - 2 * margin;
        const itemDescLines = doc.splitTextToSize(itemDescription, descWidth);
        doc.text(itemDescLines, margin, yPos);
        yPos += itemDescLines.length * lineHeight;
        
        // Defect Description (full width)
        const defectDescription = getTextContent('qa-report-summary-defect-description');
        checkNewPage(15);
        yPos += 3;
        doc.setFont(undefined, 'bold');
        doc.text('Defect Description:', margin, yPos);
        yPos += lineHeight;
        doc.setFont(undefined, 'normal');
        const defectDescLines = doc.splitTextToSize(defectDescription, descWidth);
        doc.text(defectDescLines, margin, yPos);
        yPos += defectDescLines.length * lineHeight;
        
        // Quality Inspector Name and Completion Date (two columns)
        yPos += 3;
        leftColumnY = yPos;
        rightColumnY = yPos;
        addFieldTwoColumn('Quality Inspector Name', getTextContent('qa-report-summary-quality-name'), 1, columnWidth);
        leftColumnY = yPos;
        yPos = rightColumnY;
        addFieldTwoColumn('Completion Date', getTextContent('qa-report-summary-completion-date'), 2, columnWidth);
        rightColumnY = yPos;
        yPos = Math.max(leftColumnY, rightColumnY);
        
        const qaSectionEndY = yPos;
        // Redraw background with actual height to ensure full coverage
        // Note: This will be drawn after content, so we need to ensure content stays on top
        // For now, we'll use a large estimated height in the initial draw
        // If section is much longer, we may need to handle page breaks differently
        
        // Force new page after Quality Inspector Summary - Page 1 ends here
        // Page 2 will start with Engineering Manager Summary
        doc.addPage();
        yPos = margin;
        
        // Add margin before Engineering Manager Summary to create space from page top
        yPos += sectionMargin;
        
        // Engineering Manager Summary - Single column with nested two-column sections
        const hasEngineeringSummary = document.getElementById('eg-report-summary-review') !== null;
        if (hasEngineeringSummary) {
            const egSectionStartY = yPos;
            const egEstimatedHeight = 80; // Reduced container height
            drawSectionBackgroundBefore(egSectionStartY, egEstimatedHeight);
            addSectionHeader('Engineering Manager Summary');
            
            addField('Review by CF Engineering', getTextContent('eg-report-summary-review'));
            addField('Disposition', getTextContent('eg-report-summary-disposition'));
            addField('Customer Notification', getTextContent('eg-report-summary-customer-notification'));
            addField('Drawing Update', getTextContent('eg-report-summary-drawing-update'));
            
            const originalRev = getTextContent('eg-report-summary-original-rev');
            const updatedRev = getTextContent('eg-report-summary-updated-rev');
            if (originalRev !== '—' || updatedRev !== '—') {
                yPos += 3;
                leftColumnY = yPos;
                rightColumnY = yPos;
                addFieldTwoColumn('Original Rev. No.', originalRev, 1, columnWidth);
                leftColumnY = yPos;
                yPos = rightColumnY;
                addFieldTwoColumn('Updated Rev. No.', updatedRev, 2, columnWidth);
                rightColumnY = yPos;
                yPos = Math.max(leftColumnY, rightColumnY);
                leftColumnY = yPos;
                rightColumnY = yPos;
                
                addFieldTwoColumn('Revision Date', getTextContent('eg-report-summary-revision-date'), 1, columnWidth);
                leftColumnY = yPos;
                yPos = rightColumnY;
                addFieldTwoColumn('Name of Engineer', getTextContent('eg-report-summary-engineer-name'), 2, columnWidth);
                rightColumnY = yPos;
                yPos = Math.max(leftColumnY, rightColumnY);
            }
            
            yPos += 3;
            leftColumnY = yPos;
            rightColumnY = yPos;
            addFieldTwoColumn('Engineering Manager Name', getTextContent('eg-report-summary-manager-name'), 1, columnWidth);
            leftColumnY = yPos;
            yPos = rightColumnY;
            addFieldTwoColumn('Completion Date', getTextContent('eg-report-summary-completion-date'), 2, columnWidth);
            rightColumnY = yPos;
            yPos = Math.max(leftColumnY, rightColumnY);
            
            const egSectionEndY = yPos;
            // Background was drawn before content, so it should be behind
            
            // Calculate where the Engineering Manager Summary background ends
            // Background extends from egSectionStartY - sectionPadding - lineHeight - 3
            // to egSectionStartY + egEstimatedHeight + sectionPadding
            const egBackgroundEndY = egSectionStartY + egEstimatedHeight + sectionPadding + lineHeight + 3;
            
            // Ensure Operations Manager Summary starts after Engineering Manager Summary background
            // Add margin between Engineering Manager Summary and Operations Manager Summary
            // Use single margin since container height is reduced
            yPos = Math.max(egSectionEndY, egBackgroundEndY) + sectionMargin;
        } else {
            // If no Engineering Summary, still add some space
            yPos += sectionMargin;
        }
        
        // Operations Manager Summary - Mixed layout (stays on Page 2)
        const hasOperationsSummary = document.getElementById('op-report-summary-preliminary-decision') !== null;
        if (hasOperationsSummary) {
            const opSectionStartY = yPos;
            const opEstimatedHeight = 90; // Reduced height to minimize trailing empty space
            drawSectionBackgroundBefore(opSectionStartY, opEstimatedHeight);
            addSectionHeader('Operations Manager Summary');
            
            // Preliminary Decision (full width)
            addField('Preliminary Decision', getTextContent('op-report-summary-preliminary-decision'));
            
            // Was a CAR raised? and CAR # (two columns)
            leftColumnY = yPos;
            rightColumnY = yPos;
            addFieldTwoColumn('Was a CAR raised?', getTextContent('op-report-summary-car-raised'), 1, columnWidth);
            leftColumnY = yPos;
            yPos = rightColumnY;
            addFieldTwoColumn('CAR #', getTextContent('op-report-summary-car-number'), 2, columnWidth);
            rightColumnY = yPos;
            yPos = Math.max(leftColumnY, rightColumnY);
            
            // Follow-up Required? (full width)
            addField('Follow-up Required?', getTextContent('op-report-summary-follow-up'));
            
            // Type and Expected Date (two columns)
            leftColumnY = yPos;
            rightColumnY = yPos;
            addFieldTwoColumn('Type', getTextContent('op-report-summary-type'), 1, columnWidth);
            leftColumnY = yPos;
            yPos = rightColumnY;
            addFieldTwoColumn('Expected Date', getTextContent('op-report-summary-expected-date'), 2, columnWidth);
            rightColumnY = yPos;
            yPos = Math.max(leftColumnY, rightColumnY);
            
            // Re-Inspection Acceptable? and New NCR Number (two columns)
            leftColumnY = yPos;
            rightColumnY = yPos;
            addFieldTwoColumn('Re-Inspection Acceptable?', getTextContent('op-report-summary-re-inspection'), 1, columnWidth);
            leftColumnY = yPos;
            yPos = rightColumnY;
            addFieldTwoColumn('New NCR Number', getTextContent('op-report-summary-new-ncr'), 2, columnWidth);
            rightColumnY = yPos;
            yPos = Math.max(leftColumnY, rightColumnY);
            
            // Inspector's Name and Date (two columns)
            leftColumnY = yPos;
            rightColumnY = yPos;
            addFieldTwoColumn('Inspector\'s Name', getTextContent('op-report-summary-inspector-name'), 1, columnWidth);
            leftColumnY = yPos;
            yPos = rightColumnY;
            addFieldTwoColumn('Date', getTextContent('op-report-summary-date'), 2, columnWidth);
            rightColumnY = yPos;
            yPos = Math.max(leftColumnY, rightColumnY);
            
            // Operations Manager Name and Completion Date (two columns with border-top effect)
            yPos += 3;
            leftColumnY = yPos;
            rightColumnY = yPos;
            addFieldTwoColumn('Operations Manager Name', getTextContent('op-report-summary-manager-name'), 1, columnWidth);
            leftColumnY = yPos;
            yPos = rightColumnY;
            addFieldTwoColumn('Completion Date', getTextContent('op-report-summary-completion-date'), 2, columnWidth);
            rightColumnY = yPos;
            yPos = Math.max(leftColumnY, rightColumnY);
            
            const opSectionEndY = yPos;
            // Background was drawn before content, so it should be behind
            
            yPos += sectionMargin;
        }
        
        // Add disclaimer (stay on page 2, don't create new page)
        const disclaimerText = 'This report is generated for internal use only. All information contained herein is confidential and proprietary.';
        // Add some space before disclaimer
        yPos += 5;
        // Ensure disclaimer fits on page 2 - if too close to bottom, adjust position
        const disclaimerHeight = 15; // Estimated height for disclaimer
        const signOffHeight = 25;
        const minSpaceNeeded = disclaimerHeight + signOffHeight + 10;
        if (yPos + minSpaceNeeded > pageHeight - margin) {
            // Adjust position to fit both disclaimer and sign-off
            yPos = pageHeight - margin - minSpaceNeeded;
        }
        doc.setFontSize(8);
        doc.setFont(undefined, 'italic');
        doc.setTextColor(100, 100, 100); // Gray color
        const disclaimerWidth = pageWidth - 2 * margin;
        const disclaimerLines = doc.splitTextToSize(disclaimerText, disclaimerWidth);
        doc.text(disclaimerLines, margin, yPos);
        yPos += disclaimerLines.length * lineHeight + 5;
        
        // Add sign-off at bottom right (stay on page 2)
        // Add margin before sign-off
        yPos += 10; // Add margin before sign-off
        // Position sign-off at bottom right, ensuring it fits on page 2
        // Move sign-off further down by reducing bottom margin
        const signOffY = pageHeight - (margin / 2) - signOffHeight;
        // Position sign-off at bottom if we have space, otherwise keep current position
        if (yPos < signOffY - 5) {
            yPos = signOffY;
        }
        
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(0, 0, 0);
        const today = new Date();
        const signOffText = [
            'Operations Manager',
            'Sarah Johnson',
            'Date: ' + today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        ];
        const signOffX = pageWidth - margin;
        signOffText.forEach((line, index) => {
            doc.text(line, signOffX, yPos + (index * lineHeight), { align: 'right' });
        });
        
            // Generate filename with timestamp
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
            const filename = `NCR_Report_${ncrNumber}_${timestamp}.pdf`;
            
            // Save the PDF - this will trigger download to user's Downloads folder
            doc.save(filename);
            
        if (window.showNotification) {
            window.showNotification(`${reportTypeLabel} PDF report generated and downloaded successfully!`, 'success');
        }
    } catch (error) {
        console.error('Error generating PDF:', error);
        if (window.showNotification) {
            window.showNotification('Error generating PDF report. Please try again.', 'error');
        }
    }
}

function generateExcelReport() {
    const reportTypeSelect = document.querySelector('input[name="report-type"]:checked');
    const reportType = reportTypeSelect ? reportTypeSelect.value : 'report';
    const reportTypeLabel = reportType === 'full-internal' ? 'Full Internal' : 
                           reportType === 'supplier' ? 'Supplier' : 'Report';
    
    if (window.showNotification) {
        window.showNotification(`Generating ${reportTypeLabel} Excel report...`, 'info');
    }
    // In a real application, this would generate and download an Excel file
    setTimeout(() => {
        if (window.showNotification) {
            window.showNotification(`${reportTypeLabel} Excel report generated and downloaded successfully!`, 'success');
        }
    }, 2000);
}

// NCR Selection Modal Functions
function getClosedNCRs() {
    return ncrData.filter(ncr => ncr.status === 'closed');
}

function showSelectNCRModal() {
    const modal = document.getElementById('selectNCRModal');
    if (!modal) return;
    
    // Get closed NCRs
    closedNCRs = getClosedNCRs();
    filteredClosedNCRs = [...closedNCRs];
    currentNCRPage = 1;
    
    // Reset search
    const searchInput = document.getElementById('ncr-search');
    if (searchInput) {
        searchInput.value = '';
    }
    
    // Render the list
    renderNCRList();
    
    // Show modal
    modal.style.display = 'flex';
    
    // Focus on search input
    if (searchInput) {
        setTimeout(() => searchInput.focus(), 100);
    }
}

function closeSelectNCRModal(event) {
    const modal = document.getElementById('selectNCRModal');
    if (!modal) return;
    
    // Close modal when clicking outside (on overlay) or on close button
    if (!event || event.target.id === 'selectNCRModal' || 
        event.target.closest('button[onclick*="closeSelectNCRModal"]') ||
        event.target.classList.contains('fa-times')) {
        modal.style.display = 'none';
    }
}

function filterNCRList() {
    const searchInput = document.getElementById('ncr-search');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredClosedNCRs = [...closedNCRs];
    } else {
        filteredClosedNCRs = closedNCRs.filter(ncr => 
            ncr.ncrNumber.toLowerCase().includes(searchTerm)
        );
    }
    
    currentNCRPage = 1;
    renderNCRList();
}

function handleNCRSearchKeydown(event) {
    if (event.key === 'Escape') {
        closeSelectNCRModal(event);
    }
}

function renderNCRList() {
    const tbody = document.getElementById('ncr-list-body');
    if (!tbody) return;
    
    // Clear existing rows
    tbody.innerHTML = '';
    
    if (filteredClosedNCRs.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="4" style="text-align: center; padding: 2rem; color: var(--medium-gray);">No closed NCRs found</td>';
        tbody.appendChild(row);
        updateNCRPagination();
        return;
    }
    
    // Calculate pagination
    const startIndex = (currentNCRPage - 1) * ncrItemsPerPage;
    const endIndex = Math.min(startIndex + ncrItemsPerPage, filteredClosedNCRs.length);
    const pageNCRs = filteredClosedNCRs.slice(startIndex, endIndex);
    
    // Render NCRs for current page
    pageNCRs.forEach(ncr => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${ncr.ncrNumber}</strong></td>
            <td>${ncr.supplier}</td>
            <td>${formatDate(ncr.creationDate)}</td>
            <td>
                <button type="button" class="btn btn-primary" onclick="event.preventDefault(); event.stopPropagation(); selectNCRForReport('${ncr.ncrNumber}'); return false;" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">
                    Select
                </button>
            </td>
        `;
        
        // Add hover effect
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = 'rgba(23, 52, 81, 0.05)';
        });
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
        });
        
        // Prevent row click from doing anything
        row.addEventListener('click', function(e) {
            // Only prevent if clicking on the row itself, not on the button
            if (e.target.tagName !== 'BUTTON' && !e.target.closest('button')) {
                e.stopPropagation();
            }
        });
        
        tbody.appendChild(row);
    });
    
    updateNCRPagination();
}

function updateNCRPagination() {
    const total = filteredClosedNCRs.length;
    const startIndex = (currentNCRPage - 1) * ncrItemsPerPage;
    const endIndex = Math.min(startIndex + ncrItemsPerPage, total);
    
    // Update pagination info
    const paginationInfo = document.getElementById('ncr-pagination-info');
    if (paginationInfo) {
        if (total === 0) {
            paginationInfo.textContent = 'Showing 0-0 of 0';
        } else {
            paginationInfo.textContent = `Showing ${startIndex + 1}-${endIndex} of ${total}`;
        }
    }
    
    // Update pagination buttons
    const prevBtn = document.getElementById('ncr-prev-btn');
    const nextBtn = document.getElementById('ncr-next-btn');
    
    if (prevBtn) {
        prevBtn.disabled = currentNCRPage === 1;
    }
    if (nextBtn) {
        nextBtn.disabled = endIndex >= total;
    }
}

function changeNCRPage(direction) {
    const total = filteredClosedNCRs.length;
    const totalPages = Math.ceil(total / ncrItemsPerPage);
    
    if (direction === -1 && currentNCRPage > 1) {
        currentNCRPage--;
        renderNCRList();
    } else if (direction === 1 && currentNCRPage < totalPages) {
        currentNCRPage++;
        renderNCRList();
    }
}

// Helper function to get detailed NCR data
function getDetailedNCRData(ncrNumber) {
    // Try to get from main.js if available
    if (typeof getSampleNCRData === 'function') {
        const dataMap = getSampleNCRData();
        return dataMap[ncrNumber] || null;
    }
    return null;
}

// Helper function to map process codes to display names
function getProcessDisplayName(processCode) {
    const processMap = {
        'supplier-rec-insp': 'Supplier Receiving Inspection',
        'wip-production': 'WIP Production',
        'final-insp': 'Final Inspection',
        'customer-complaint': 'Customer Complaint'
    };
    return processMap[processCode] || processCode;
}

// Helper function to expand a section programmatically
function expandSection(contentId, toggleId, expandLabel, collapseLabel) {
    const content = document.getElementById(contentId);
    const toggleBtn = document.getElementById(toggleId);
    if (!content || !toggleBtn) return;
    
    // Check if already expanded
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) return;
    
    // Expand the section
    content.classList.add('show');
    toggleBtn.setAttribute('aria-label', collapseLabel);
    toggleBtn.setAttribute('aria-expanded', 'true');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
        icon.classList.remove('fa-chevron-down');
        icon.classList.add('fa-chevron-up');
        if (!icon.classList.contains('fas')) {
            icon.classList.add('fas');
        }
    }
}

function selectNCRForReport(ncrNumber) {
    // Prevent any navigation - this function should not navigate away
    const selectedNCR = closedNCRs.find(ncr => ncr.ncrNumber === ncrNumber);
    
    if (selectedNCR) {
        // Close modal
        const modal = document.getElementById('selectNCRModal');
        if (modal) {
            modal.style.display = 'none';
        }
        
        // Get detailed NCR data
        const detailedData = getDetailedNCRData(ncrNumber);
        
        // Show selected NCR label
        const selectedLabel = document.getElementById('selected-ncr-label');
        const selectedNumberSpan = document.getElementById('selected-ncr-number');
        if (selectedLabel) {
            selectedLabel.style.display = 'block';
        }
        if (selectedNumberSpan) {
            selectedNumberSpan.textContent = ncrNumber;
        }
        
        // Populate QA Summary Section
        if (detailedData) {
            // Process
            const processEl = document.getElementById('qa-report-summary-process');
            if (processEl && detailedData.processes && detailedData.processes.length > 0) {
                const processNames = detailedData.processes.map(p => getProcessDisplayName(p)).join(', ');
                processEl.textContent = processNames;
            }
            
            // Supplier
            const supplierEl = document.getElementById('qa-report-summary-supplier');
            if (supplierEl) {
                supplierEl.textContent = detailedData.supplierName || selectedNCR.supplier || '—';
            }
            
            // Sales Order
            const salesOrderEl = document.getElementById('qa-report-summary-sales-order');
            if (salesOrderEl) {
                salesOrderEl.textContent = detailedData.salesOrder || '—';
            }
            
            // Qty Received
            const qtyReceivedEl = document.getElementById('qa-report-summary-qty-received');
            if (qtyReceivedEl) {
                qtyReceivedEl.textContent = detailedData.quantityReceived != null ? detailedData.quantityReceived.toString() : '—';
            }
            
            // QA Rep Name (always John Smith)
            const qaRepEl = document.getElementById('qa-report-summary-rep');
            if (qaRepEl) {
                qaRepEl.textContent = 'John Smith';
            }
            
            // Item Marked
            const itemMarkedEl = document.getElementById('qa-report-summary-item');
            if (itemMarkedEl) {
                itemMarkedEl.textContent = detailedData.itemMarked === 'yes' ? 'Yes' : detailedData.itemMarked === 'no' ? 'No' : '—';
            }
            
            // PO/Prod No.
            const poEl = document.getElementById('qa-report-summary-po');
            if (poEl) {
                poEl.textContent = detailedData.poNumber || selectedNCR.poNumber || '—';
            }
            
            // Evidence (sample data - not in detailed data)
            const evidenceEl = document.getElementById('qa-report-summary-evidence');
            if (evidenceEl) {
                evidenceEl.textContent = 'Photos, Test Reports';
            }
            
            // Qty Defective
            const qtyDefectiveEl = document.getElementById('qa-report-summary-qty-defective');
            if (qtyDefectiveEl) {
                qtyDefectiveEl.textContent = detailedData.quantityDefective != null ? detailedData.quantityDefective.toString() : '—';
            }
            
            // QA Date will be set after Engineering Manager Completion Date is calculated
            
            // Item Description
            const itemDescEl = document.getElementById('qa-report-summary-item-description');
            if (itemDescEl) {
                itemDescEl.textContent = detailedData.itemDescription || '—';
            }
            
            // Defect Description
            const defectDescEl = document.getElementById('qa-report-summary-defect-description');
            if (defectDescEl) {
                defectDescEl.textContent = detailedData.defectDescription || '—';
            }
            
            // Quality Inspector Name (always John Smith)
            const qualityNameEl = document.getElementById('qa-report-summary-quality-name');
            if (qualityNameEl) {
                qualityNameEl.textContent = 'John Smith';
            }
        }
        
        // Check if Engineering Manager Summary section exists
        const hasEngineeringSummary = document.getElementById('eg-report-summary-review') !== null;
        
        // Populate Engineering Manager Summary Section (only if it exists)
        if (hasEngineeringSummary) {
            // Review by CF Engineering
            const reviewEl = document.getElementById('eg-report-summary-review');
            if (reviewEl) {
                reviewEl.textContent = 'Yes';
            }
            
            // Disposition
            const dispositionEl = document.getElementById('eg-report-summary-disposition');
            if (dispositionEl) {
                dispositionEl.textContent = 'Use As Is';
            }
            
            // Customer Notification
            const customerNotifEl = document.getElementById('eg-report-summary-customer-notification');
            if (customerNotifEl) {
                customerNotifEl.textContent = 'No';
            }
            
            // Drawing Update (Yes for 2024-002, 2024-006, 2024-009; No for others)
            const drawingUpdateEl = document.getElementById('eg-report-summary-drawing-update');
            if (drawingUpdateEl) {
                const revisionNCRs = ['2024-002', '2024-006', '2024-009'];
                drawingUpdateEl.textContent = revisionNCRs.includes(ncrNumber) ? 'Yes' : 'No';
            }
            
            // Engineering Manager Name (always Alex Smith)
            const managerNameEl = document.getElementById('eg-report-summary-manager-name');
            if (managerNameEl) {
                managerNameEl.textContent = 'Alex Smith';
            }
            
            // Calculate dates: Engineering Manager Completion Date is the creation date
            // QA Date and QA Completion Date are 1 week before Engineering Manager Completion Date
            const egCompletionDate = new Date(selectedNCR.creationDate);
            const qaDate = new Date(egCompletionDate);
            qaDate.setDate(qaDate.getDate() - 7); // 1 week before
            
            // Engineering Manager Completion Date
            const egCompletionDateEl = document.getElementById('eg-report-summary-completion-date');
            if (egCompletionDateEl) {
                egCompletionDateEl.textContent = formatDate(selectedNCR.creationDate);
            }
            
            // QA Date (1 week before Engineering Manager Completion Date)
            const qaDateEl = document.getElementById('qa-report-summary-date');
            if (qaDateEl) {
                qaDateEl.textContent = formatDate(qaDate.toISOString().split('T')[0]);
            }
            
            // QA Completion Date (1 week before Engineering Manager Completion Date)
            const completionDateEl = document.getElementById('qa-report-summary-completion-date');
            if (completionDateEl) {
                completionDateEl.textContent = formatDate(qaDate.toISOString().split('T')[0]);
            }
            
            // For specific NCRs (2024-002, 2024-006, 2024-009), populate revision fields
            const revisionNCRs = ['2024-002', '2024-006', '2024-009'];
            if (revisionNCRs.includes(ncrNumber)) {
                // Original Rev. No.
                const originalRevEl = document.getElementById('eg-report-summary-original-rev');
                if (originalRevEl) {
                    originalRevEl.textContent = 'A';
                }
                
                // Updated Rev. No.
                const updatedRevEl = document.getElementById('eg-report-summary-updated-rev');
                if (updatedRevEl) {
                    updatedRevEl.textContent = 'B';
                }
                
                // Revision Date (same as Engineering Manager Completion Date)
                const revisionDateEl = document.getElementById('eg-report-summary-revision-date');
                if (revisionDateEl) {
                    revisionDateEl.textContent = formatDate(selectedNCR.creationDate);
                }
                
                // Name of Engineer (always Alex Smith)
                const engineerNameEl = document.getElementById('eg-report-summary-engineer-name');
                if (engineerNameEl) {
                    engineerNameEl.textContent = 'Alex Smith';
                }
            } else {
                // Clear revision fields for other NCRs
                const originalRevEl = document.getElementById('eg-report-summary-original-rev');
                if (originalRevEl) originalRevEl.textContent = '—';
                
                const updatedRevEl = document.getElementById('eg-report-summary-updated-rev');
                if (updatedRevEl) updatedRevEl.textContent = '—';
                
                const revisionDateEl = document.getElementById('eg-report-summary-revision-date');
                if (revisionDateEl) revisionDateEl.textContent = '—';
                
                const engineerNameEl = document.getElementById('eg-report-summary-engineer-name');
                if (engineerNameEl) engineerNameEl.textContent = '—';
            }
        } else {
            // For QA reports page (no Engineering Manager Summary), use creation date directly for QA dates
            const qaDateEl = document.getElementById('qa-report-summary-date');
            if (qaDateEl) {
                qaDateEl.textContent = formatDate(selectedNCR.creationDate);
            }
            
            const completionDateEl = document.getElementById('qa-report-summary-completion-date');
            if (completionDateEl) {
                completionDateEl.textContent = formatDate(selectedNCR.creationDate);
            }
        }
        
        // Expand QA summary section
        expandSection(
            'qa-report-summary-content',
            'qa-report-summary-toggle',
            'Expand Quality Inspector Summary section',
            'Collapse Quality Inspector Summary section'
        );
        
        // Expand Engineering Manager Summary section (only if it exists)
        if (hasEngineeringSummary) {
            expandSection(
                'eg-report-summary-content',
                'eg-report-summary-toggle',
                'Expand Engineering Manager Summary section',
                'Collapse Engineering Manager Summary section'
            );
        }
        
        // Check if Operations Manager Summary section exists
        const hasOperationsSummary = document.getElementById('op-report-summary-preliminary-decision') !== null;
        
        // Populate Operations Manager Summary Section (only if it exists)
        if (hasOperationsSummary) {
            // Helper function to get display text for preliminary decision
            function getPreliminaryDecisionDisplay(value) {
                const decisions = {
                    'return-to-supplier': 'Return to Supplier for either \'rework\' or \'replacement\'',
                    'rework-in-house': 'Rework \'In-House\'',
                    'defer-engineering': 'Defer for HBC Engineering Review',
                    'scrap-in-house': 'Scrap in House'
                };
                return decisions[value] || value || '—';
            }
            
            // Sample data based on NCR number - you can customize this
            // For demonstration, using different values for different NCRs
            const opData = {
                '2024-002': {
                    preliminaryDecision: 'return-to-supplier',
                    carRaised: 'Yes',
                    carNumber: 'CAR-2024-001',
                    followUpRequired: 'Yes',
                    followUpType: 'Re-inspection',
                    reInspectionAcceptable: 'Yes',
                    newNCRNumber: '—'
                },
                '2024-006': {
                    preliminaryDecision: 'rework-in-house',
                    carRaised: 'No',
                    carNumber: '—',
                    followUpRequired: 'Yes',
                    followUpType: 'Verification',
                    reInspectionAcceptable: 'Yes',
                    newNCRNumber: '—'
                },
                '2024-009': {
                    preliminaryDecision: 'defer-engineering',
                    carRaised: 'Yes',
                    carNumber: 'CAR-2024-002',
                    followUpRequired: 'No',
                    followUpType: '—',
                    reInspectionAcceptable: 'No',
                    newNCRNumber: '2024-021'
                }
            };
            
            // Get data for this NCR or use defaults
            // Note: newNCRNumber in default is not used directly - it's calculated based on reInspectionAcceptable
            const currentOpData = opData[ncrNumber] || {
                preliminaryDecision: 'return-to-supplier',
                carRaised: 'No',
                carNumber: '—',
                followUpRequired: 'Yes',
                followUpType: 'Re-inspection',
                reInspectionAcceptable: 'Yes',
                newNCRNumber: '—' // Will be ignored if reInspectionAcceptable is 'Yes'
            };
            
            // Calculate dates: Date and Completion Date are one week after Engineering Manager Completion Date
            // Expected Date is one week later from Operations Manager Completion Date
            // Engineering Manager Completion Date is the NCR creation date
            const egCompletionDate = new Date(selectedNCR.creationDate);
            const opCompletionDateObj = new Date(egCompletionDate);
            opCompletionDateObj.setDate(opCompletionDateObj.getDate() + 7); // 1 week after Engineering Manager Completion Date
            const completionDate = opCompletionDateObj.toISOString().split('T')[0];
            
            const expectedDateObj = new Date(opCompletionDateObj);
            expectedDateObj.setDate(expectedDateObj.getDate() + 7); // 1 week after Operations Manager Completion Date
            const expectedDate = expectedDateObj.toISOString().split('T')[0];
            
            // Preliminary Decision
            const preliminaryDecisionEl = document.getElementById('op-report-summary-preliminary-decision');
            if (preliminaryDecisionEl) {
                preliminaryDecisionEl.textContent = getPreliminaryDecisionDisplay(currentOpData.preliminaryDecision);
            }
            
            // Was a CAR raised?
            const carRaisedEl = document.getElementById('op-report-summary-car-raised');
            if (carRaisedEl) {
                carRaisedEl.textContent = currentOpData.carRaised === 'Yes' ? 'Yes' : 'No';
            }
            
            // CAR #
            const carNumberEl = document.getElementById('op-report-summary-car-number');
            if (carNumberEl) {
                carNumberEl.textContent = currentOpData.carNumber || '—';
            }
            
            // Follow-up Required?
            const followUpEl = document.getElementById('op-report-summary-follow-up');
            if (followUpEl) {
                followUpEl.textContent = currentOpData.followUpRequired === 'Yes' ? 'Yes' : 'No';
            }
            
            // Type
            const typeEl = document.getElementById('op-report-summary-type');
            if (typeEl) {
                typeEl.textContent = currentOpData.followUpType || '—';
            }
            
            // Expected Date (one week later from completion date, only if follow-up is required)
            const expectedDateEl = document.getElementById('op-report-summary-expected-date');
            if (expectedDateEl) {
                if (currentOpData.followUpRequired === 'Yes') {
                    expectedDateEl.textContent = formatDate(expectedDate);
                } else {
                    expectedDateEl.textContent = '—';
                }
            }
            
            // Re-Inspection Acceptable?
            const reInspectionEl = document.getElementById('op-report-summary-re-inspection');
            const isReInspectionAcceptable = currentOpData.reInspectionAcceptable === 'Yes';
            if (reInspectionEl) {
                reInspectionEl.textContent = isReInspectionAcceptable ? 'Yes' : 'No';
            }
            
            // New NCR Number
            // If Re-Inspection Acceptable is "No", populate New NCR Number
            // If Re-Inspection Acceptable is "Yes", leave it empty
            const newNCREl = document.getElementById('op-report-summary-new-ncr');
            if (newNCREl) {
                if (isReInspectionAcceptable) {
                    // Re-inspection is acceptable, so no new NCR needed
                    newNCREl.textContent = '—';
                } else {
                    // Re-inspection is not acceptable, so populate new NCR number
                    // Use provided value or generate one based on current NCR number
                    if (currentOpData.newNCRNumber && currentOpData.newNCRNumber !== '—') {
                        newNCREl.textContent = currentOpData.newNCRNumber;
                    } else {
                        // Generate a new NCR number by incrementing the current one
                        const ncrMatch = ncrNumber.match(/(\d{4})-(\d+)/);
                        if (ncrMatch) {
                            const year = ncrMatch[1];
                            const num = parseInt(ncrMatch[2], 10);
                            const newNCR = `${year}-${String(num + 1).padStart(3, '0')}`;
                            newNCREl.textContent = newNCR;
                        } else {
                            newNCREl.textContent = '—';
                        }
                    }
                }
            }
            
            // Inspector's Name (always Sarah Johnson)
            const inspectorNameEl = document.getElementById('op-report-summary-inspector-name');
            if (inspectorNameEl) {
                inspectorNameEl.textContent = 'Sarah Johnson';
            }
            
            // Date (same as Completion Date)
            const dateEl = document.getElementById('op-report-summary-date');
            if (dateEl) {
                dateEl.textContent = formatDate(completionDate);
            }
            
            // Operations Manager Name (always Sarah Johnson)
            const managerNameEl = document.getElementById('op-report-summary-manager-name');
            if (managerNameEl) {
                managerNameEl.textContent = 'Sarah Johnson';
            }
            
            // Completion Date (same as Date)
            const completionDateEl = document.getElementById('op-report-summary-completion-date');
            if (completionDateEl) {
                completionDateEl.textContent = formatDate(completionDate);
            }
            
            // Expand Operations Manager Summary section
            expandSection(
                'op-report-summary-content',
                'op-report-summary-toggle',
                'Expand Operations Manager Summary section',
                'Collapse Operations Manager Summary section'
            );
        }
        
        // Show notification
        if (window.showNotification) {
            window.showNotification(`Selected NCR: ${ncrNumber}`, 'success');
        }
        
        // Scroll to the selected NCR label
        if (selectedLabel) {
            selectedLabel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
}

function formatDate(dateString) {
    if (!dateString) return '—';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Export functions to window
window.sortReportsTable = sortReportsTable;
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
window.applyLogFilters = applyLogFilters;
window.clearLogFilters = clearLogFilters;
window.searchNCRs = searchNCRs;
window.changeLogPage = changeLogPage;
window.goToLogPage = goToLogPage;
window.changeLogItemsPerPage = changeLogItemsPerPage;
window.toggleLogSection = toggleLogSection;
window.toggleDashboardSection = toggleDashboardSection;
window.toggleReportGenerationSection = toggleReportGenerationSection;
window.toggleQAReportSummarySection = toggleQAReportSummarySection;
window.toggleEngineeringReportSummarySection = toggleEngineeringReportSummarySection;
window.toggleOperationsReportSummarySection = toggleOperationsReportSummarySection;
window.viewNCRDetails = viewNCRDetails;
window.loadAuditTrail = loadAuditTrail;
window.refreshDashboard = refreshDashboard;
window.exportAllToExcel = exportAllToExcel;
window.exportAllToPDF = exportAllToPDF;
window.exportTableToExcel = exportTableToExcel;
window.generatePDFReport = generatePDFReport;
window.generateExcelReport = generateExcelReport;
window.showSelectNCRModal = showSelectNCRModal;
window.closeSelectNCRModal = closeSelectNCRModal;
window.filterNCRList = filterNCRList;
window.handleNCRSearchKeydown = handleNCRSearchKeydown;
window.changeNCRPage = changeNCRPage;
window.selectNCRForReport = selectNCRForReport;

})(); // End of IIFE

