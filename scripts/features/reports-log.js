// Reports Log - NCR Table, Filters, Sort, and NCR Selection Modal
import { getDetailedNCRData, getProcessDisplayName } from './ncr-data.js';
import { showNotification } from '../components/notifications.js';
import { formatDate } from '../utils/format.js';
import { toggleSection, expandSection } from '../components/toggle.js';
import { updateStats, initializeCharts } from './reports-charts.js';

let ncrData = [];
let filteredNcrData = [];
let currentLogPage = 1;
let logItemsPerPage = 3;
let reportsCurrentSortColumn = '';
let reportsCurrentSortDirection = 'asc';

// NCR Selection Modal variables
let closedNCRs = [];
let filteredClosedNCRs = [];
let currentNCRPage = 1;
let ncrItemsPerPage = 5;

// Audit trail data (referenced by loadAuditTrail)
const auditTrailData = {};

export function initLogModule(data) {
    ncrData = data;
    filteredNcrData = [...data];
}

export function renderNCRTable() {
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
                <button class="btn btn-primary" data-action="viewNCRDetails" data-ncr-number="${ncr.ncrNumber}" aria-label="View NCR ${ncr.ncrNumber}">
                    <i class="fas fa-eye" aria-hidden="true"></i> Details
                </button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

export function applyLogFilters() {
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
export function clearLogFilters() {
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
export function searchNCRs() {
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

// Sort reports table
export function sortReportsTable(column) {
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
export function setupSortableHeaders() {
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
export function changeLogPage(direction) {
    const totalPages = Math.ceil(filteredNcrData.length / logItemsPerPage);
    const newPage = currentLogPage + direction;

    if (newPage >= 1 && newPage <= totalPages) {
        currentLogPage = newPage;
        renderNCRTable();
        updateLogPagination();
    }
}

// Go to log page
export function goToLogPage(pageNumber) {
    currentLogPage = pageNumber;
    renderNCRTable();
    updateLogPagination();
}

// Change log items per page
export function changeLogItemsPerPage(newValue) {
    logItemsPerPage = parseInt(newValue) || 3;
    currentLogPage = 1; // Reset to first page when changing items per page
    renderNCRTable();
    updateLogPagination();
}

// View NCR details
export function viewNCRDetails(ncrNumber) {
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
export function loadAuditTrail() {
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

// Populate audit trail NCR select
export function populateAuditNCRSelect() {
    const select = document.getElementById('audit-ncr-select');
    if (!select) return;

    ncrData.forEach(ncr => {
        const option = document.createElement('option');
        option.value = ncr.ncrNumber;
        option.textContent = `${ncr.ncrNumber} - ${ncr.supplier}`;
        select.appendChild(option);
    });
}

// Helper function to get closed NCRs
function getClosedNCRs() {
    return ncrData.filter(ncr => ncr.status === 'closed');
}

export function showSelectNCRModal() {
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

export function closeSelectNCRModal(event) {
    const modal = document.getElementById('selectNCRModal');
    if (!modal) return;

    // Close modal when clicking outside (on overlay) or on close button
    if (!event || event.target.id === 'selectNCRModal' ||
        event.target.closest('button[onclick*="closeSelectNCRModal"]') ||
        event.target.classList.contains('fa-times')) {
        modal.style.display = 'none';
    }
}

export function filterNCRList() {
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

export function handleNCRSearchKeydown(event) {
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
                <button type="button" class="btn btn-primary" data-action="selectNCRForReport" data-ncr-number="${ncr.ncrNumber}">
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

export function changeNCRPage(direction) {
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

export function selectNCRForReport(ncrNumber) {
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
                supplierEl.textContent = detailedData.supplierName || selectedNCR.supplier || '\u2014';
            }

            // Sales Order
            const salesOrderEl = document.getElementById('qa-report-summary-sales-order');
            if (salesOrderEl) {
                salesOrderEl.textContent = detailedData.salesOrder || '\u2014';
            }

            // Qty Received
            const qtyReceivedEl = document.getElementById('qa-report-summary-qty-received');
            if (qtyReceivedEl) {
                qtyReceivedEl.textContent = detailedData.quantityReceived != null ? detailedData.quantityReceived.toString() : '\u2014';
            }

            // QA Rep Name (always John Smith)
            const qaRepEl = document.getElementById('qa-report-summary-rep');
            if (qaRepEl) {
                qaRepEl.textContent = 'John Smith';
            }

            // Item Marked
            const itemMarkedEl = document.getElementById('qa-report-summary-item');
            if (itemMarkedEl) {
                itemMarkedEl.textContent = detailedData.itemMarked === 'yes' ? 'Yes' : detailedData.itemMarked === 'no' ? 'No' : '\u2014';
            }

            // PO/Prod No.
            const poEl = document.getElementById('qa-report-summary-po');
            if (poEl) {
                poEl.textContent = detailedData.poNumber || selectedNCR.poNumber || '\u2014';
            }

            // Evidence (sample data - not in detailed data)
            const evidenceEl = document.getElementById('qa-report-summary-evidence');
            if (evidenceEl) {
                evidenceEl.textContent = 'Photos, Test Reports';
            }

            // Qty Defective
            const qtyDefectiveEl = document.getElementById('qa-report-summary-qty-defective');
            if (qtyDefectiveEl) {
                qtyDefectiveEl.textContent = detailedData.quantityDefective != null ? detailedData.quantityDefective.toString() : '\u2014';
            }

            // QA Date will be set after Engineering Manager Completion Date is calculated

            // Item Description
            const itemDescEl = document.getElementById('qa-report-summary-item-description');
            if (itemDescEl) {
                itemDescEl.textContent = detailedData.itemDescription || '\u2014';
            }

            // Defect Description
            const defectDescEl = document.getElementById('qa-report-summary-defect-description');
            if (defectDescEl) {
                defectDescEl.textContent = detailedData.defectDescription || '\u2014';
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
                if (originalRevEl) originalRevEl.textContent = '\u2014';

                const updatedRevEl = document.getElementById('eg-report-summary-updated-rev');
                if (updatedRevEl) updatedRevEl.textContent = '\u2014';

                const revisionDateEl = document.getElementById('eg-report-summary-revision-date');
                if (revisionDateEl) revisionDateEl.textContent = '\u2014';

                const engineerNameEl = document.getElementById('eg-report-summary-engineer-name');
                if (engineerNameEl) engineerNameEl.textContent = '\u2014';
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
                return decisions[value] || value || '\u2014';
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
                    newNCRNumber: '\u2014'
                },
                '2024-006': {
                    preliminaryDecision: 'rework-in-house',
                    carRaised: 'No',
                    carNumber: '\u2014',
                    followUpRequired: 'Yes',
                    followUpType: 'Verification',
                    reInspectionAcceptable: 'Yes',
                    newNCRNumber: '\u2014'
                },
                '2024-009': {
                    preliminaryDecision: 'defer-engineering',
                    carRaised: 'Yes',
                    carNumber: 'CAR-2024-002',
                    followUpRequired: 'No',
                    followUpType: '\u2014',
                    reInspectionAcceptable: 'No',
                    newNCRNumber: '2024-021'
                }
            };

            // Get data for this NCR or use defaults
            // Note: newNCRNumber in default is not used directly - it's calculated based on reInspectionAcceptable
            const currentOpData = opData[ncrNumber] || {
                preliminaryDecision: 'return-to-supplier',
                carRaised: 'No',
                carNumber: '\u2014',
                followUpRequired: 'Yes',
                followUpType: 'Re-inspection',
                reInspectionAcceptable: 'Yes',
                newNCRNumber: '\u2014' // Will be ignored if reInspectionAcceptable is 'Yes'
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
                carNumberEl.textContent = currentOpData.carNumber || '\u2014';
            }

            // Follow-up Required?
            const followUpEl = document.getElementById('op-report-summary-follow-up');
            if (followUpEl) {
                followUpEl.textContent = currentOpData.followUpRequired === 'Yes' ? 'Yes' : 'No';
            }

            // Type
            const typeEl = document.getElementById('op-report-summary-type');
            if (typeEl) {
                typeEl.textContent = currentOpData.followUpType || '\u2014';
            }

            // Expected Date (one week later from completion date, only if follow-up is required)
            const expectedDateEl = document.getElementById('op-report-summary-expected-date');
            if (expectedDateEl) {
                if (currentOpData.followUpRequired === 'Yes') {
                    expectedDateEl.textContent = formatDate(expectedDate);
                } else {
                    expectedDateEl.textContent = '\u2014';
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
                    newNCREl.textContent = '\u2014';
                } else {
                    // Re-inspection is not acceptable, so populate new NCR number
                    // Use provided value or generate one based on current NCR number
                    if (currentOpData.newNCRNumber && currentOpData.newNCRNumber !== '\u2014') {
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
                            newNCREl.textContent = '\u2014';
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
            const opManagerNameEl = document.getElementById('op-report-summary-manager-name');
            if (opManagerNameEl) {
                opManagerNameEl.textContent = 'Sarah Johnson';
            }

            // Completion Date (same as Date)
            const opCompletionDateEl = document.getElementById('op-report-summary-completion-date');
            if (opCompletionDateEl) {
                opCompletionDateEl.textContent = formatDate(completionDate);
            }

            // Expand Operations Manager Summary section
            expandSection(
                'op-report-summary-content',
                'op-report-summary-toggle',
                'Expand Operations Manager Summary section',
                'Collapse Operations Manager Summary section'
            );
        }

        showNotification(`Selected NCR: ${ncrNumber}`, 'success');

        // Scroll to the selected NCR label
        if (selectedLabel) {
            selectedLabel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
}
