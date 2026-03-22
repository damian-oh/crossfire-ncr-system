import { showNotification } from '../components/notifications.js';
import { announceToScreenReader } from '../utils/accessibility.js';

// ============================================================
// NCR Form Feature Module
// Extracted from main.js — form validation, NCR management,
// supplier handling, QA / Engineering completion workflows.
// ============================================================

// --------------- Module-level state ---------------
let currentFilter = '';
let currentPage = 1;

// ============================================================
// Form Validation (core helpers — not exported)
// ============================================================

function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');

    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });

    const requiredGroups = form.querySelectorAll('.group.requires-selection');
    requiredGroups.forEach(group => {
        const inputs = group.querySelectorAll('input[type="checkbox"], input[type="radio"]');
        const anyChecked = Array.from(inputs).some(input => input.checked);
        if (!anyChecked) {
            group.classList.add('fieldset-invalid');
            addGroupWarning(group);
            isValid = false;
        }
    });

    return isValid;
}

function validateField(e) {
    const field = e.target;
    const value = field.value.trim();

    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }

    if (field.type === 'email' && value && !isValidEmail(value)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    }

    clearFieldError(e);
    return true;
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    const isTextControl = field.tagName === 'INPUT' || field.tagName === 'TEXTAREA' || field.tagName === 'SELECT';
    if (isTextControl) {
        field.classList.add('has-warning-icon');
    }

    let errorElement = field.parentNode.querySelector('.invalid-feedback');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'invalid-feedback';
        field.parentNode.appendChild(errorElement);
    }
    errorElement.textContent = message;

    const warningContainer = field.closest('.form-group, .group');
    const iconAnchor = field.closest('.warning-anchor');
    const iconParent = iconAnchor || warningContainer;

    if (warningContainer) {
        const isChoiceInput = field.type === 'checkbox' || field.type === 'radio';
        warningContainer.classList.add('has-warning');
        if (isChoiceInput) {
            warningContainer.classList.add('has-warning-inline');
        }
    }

    if (iconParent) {
        let warningIcon = iconParent.querySelector('.field-warning-icon');
        if (!warningIcon) {
            warningIcon = document.createElement('span');
            warningIcon.className = 'field-warning-icon';
            warningIcon.setAttribute('aria-hidden', 'true');
            warningIcon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
            iconParent.appendChild(warningIcon);
        }
        const needsBottomIcon = field.type === 'number' || field.type === 'date' || field.type === 'text' || field.tagName === 'SELECT';
        if (needsBottomIcon) {
            warningIcon.classList.add('field-warning-icon--bottom');
        } else {
            warningIcon.classList.remove('field-warning-icon--bottom');
        }
    }
}

function clearFieldError(e) {
    const field = e.target;
    field.classList.remove('is-invalid');
    field.classList.remove('has-warning-icon');
    const errorElement = field.parentNode.querySelector('.invalid-feedback');
    if (errorElement) {
        errorElement.remove();
    }

    const warningContainer = field.closest('.form-group, .group');
    const iconAnchor = field.closest('.warning-anchor');

    if (iconAnchor) {
        const anchorIcon = iconAnchor.querySelector('.field-warning-icon');
        if (anchorIcon) {
            anchorIcon.remove();
        }
    }

    if (field.type === 'checkbox' || field.type === 'radio') {
        const group = field.closest('.group');
        if (group) {
            const relatedInputs = group.querySelectorAll(`input[name="${field.name}"]`);
            relatedInputs.forEach(input => input.classList.remove('is-invalid'));
            const hasSelection = Array.from(relatedInputs).some(input => input.checked);
            if (hasSelection) {
                group.classList.remove('fieldset-invalid');
                removeGroupWarning(group);
            }
        }
    }

    if (warningContainer) {
        const remainingInvalid = warningContainer.querySelector('.is-invalid');
        if (!remainingInvalid) {
            warningContainer.classList.remove('has-warning');
            warningContainer.classList.remove('has-warning-inline');
            if (!iconAnchor) {
                const warningIcon = warningContainer.querySelector('.field-warning-icon');
                if (warningIcon) {
                    warningIcon.remove();
                }
            }
        }
    }
}

function addGroupWarning(groupElement) {
    if (!groupElement) return;
    groupElement.classList.add('has-warning-inline');
    let warningIcon = groupElement.querySelector('.field-warning-icon');
    if (!warningIcon) {
        warningIcon = document.createElement('span');
        warningIcon.className = 'field-warning-icon';
        warningIcon.setAttribute('aria-hidden', 'true');
        warningIcon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
        groupElement.appendChild(warningIcon);
    }
}

function removeGroupWarning(groupElement) {
    if (!groupElement) return;
    groupElement.classList.remove('has-warning');
    groupElement.classList.remove('has-warning-inline');
    const warningIcon = groupElement.querySelector('.field-warning-icon');
    if (warningIcon) {
        warningIcon.remove();
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ============================================================
// Form Setup & Submission (exported)
// ============================================================

export function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });

    // Real-time validation
    const requiredFields = document.querySelectorAll('input[required], select[required], textarea[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', validateField);
        field.addEventListener('input', clearFieldError);
        field.addEventListener('change', clearFieldError);
    });
}

function handleFormSubmit(e) {
    e.preventDefault();

    if (validateNCRForm(e.target)) {
        showNotification('NCR submitted successfully!', 'success');
        announceToScreenReader('NCR form submitted successfully');

        // In a real application, this would submit to a server
        console.log('Form data:', new FormData(e.target));

        // Reset form after successful submission
        setTimeout(() => {
            e.target.reset();
            if (typeof generateNCRNumber === 'function') {
                generateNCRNumber();
            }
        }, 2000);
    }
}

// ============================================================
// Progress Tracking
// ============================================================

export function setupProgressTracking() {
    updateProgressBar();
}

function updateProgressBar() {
    const progressBar = document.querySelector('.progress-bar');
    if (!progressBar) return;

    // Simulate progress based on form completion
    const form = document.querySelector('form');
    if (!form) return;

    const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');
    const filledFields = Array.from(requiredFields).filter(field => field.value.trim() !== '');
    const progress = (filledFields.length / requiredFields.length) * 100;

    progressBar.style.width = `${Math.min(progress, 100)}%`;
}

// ============================================================
// NCR Management Functions
// ============================================================

export function saveDraft() {
    showNotification('Draft saved successfully!', 'success');
    // In a real application, this would save to localStorage or send to server
}

export function submitNCR(ncrId) {
    if (confirm(`Are you sure you want to submit ${ncrId}?`)) {
        showNotification(`${ncrId} submitted successfully!`, 'success');
        // Update status badge
        const statusBadge = document.querySelector(`[onclick*="${ncrId}"]`)?.closest('tr')?.querySelector('.status-badge');
        if (statusBadge) {
            statusBadge.textContent = 'Submitted';
            statusBadge.className = 'status-badge status-pending';
        }
    }
}

export function requestApproval() {
    showNotification('Approval request sent to stakeholders!', 'success');
}

export function approveNCR() {
    if (confirm('Are you sure you want to approve this NCR?')) {
        showNotification('NCR approved successfully!', 'success');
        // Update status
        const statusBadge = document.querySelector('.status-badge.status-pending');
        if (statusBadge) {
            statusBadge.textContent = 'Approved';
            statusBadge.className = 'status-badge status-approved';
        }
    }
}

export function notifyStakeholders(ncrId) {
    const recipients = prompt('Enter email addresses (comma-separated):');
    if (recipients) {
        showNotification(`Notification sent to stakeholders for ${ncrId}`, 'success');
        console.log('Notifying:', recipients.split(',').map(email => email.trim()));
    }
}

export function viewDetails(ncrId) {
    showNotification(`Viewing details for ${ncrId}`, 'info');
    // In a real application, this would open a detailed view
}

export function viewNCRDetails(ncrId) {
    showNotification(`Opening details for NCR ${ncrId}`, 'info');
    // In a real application, this would open a detailed view modal or navigate to details page
}

export function downloadPDF(ncrId) {
    showNotification(`Generating PDF for NCR ${ncrId}...`, 'info');

    // In a real application, this would generate and download a PDF
    setTimeout(() => {
        showNotification(`PDF for NCR ${ncrId} downloaded successfully!`, 'success');
    }, 2000);
}

// ============================================================
// NCR Filtering & Export
// ============================================================

export function filterNCRs() {
    const statusFilter = document.querySelector('select[aria-label="Filter by status"]');
    const selectedStatus = statusFilter.value;
    const tableRows = document.querySelectorAll('tbody tr[role="row"]');

    tableRows.forEach(row => {
        const statusBadge = row.querySelector('.status-badge');
        const status = statusBadge ? statusBadge.textContent.toLowerCase().trim() : '';

        if (!selectedStatus || status === selectedStatus) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });

    announceToScreenReader(`Filtered NCRs by ${selectedStatus || 'all'} status`);
}

export function filterNCRsByStatus(status) {
    currentFilter = status;
    currentPage = 1; // Reset to first page when filtering

    const tableRows = document.querySelectorAll('#ncr-table-body tr[role="row"]');
    const filterStatus = document.getElementById('filter-status');
    const currentFilterElement = document.getElementById('current-filter');
    const statItems = document.querySelectorAll('.clickable-stat');

    // Update active stat item
    statItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-status') === status) {
            item.classList.add('active');
        }
    });

    // Filter table rows
    let visibleCount = 0;
    tableRows.forEach(row => {
        const rowStatus = row.getAttribute('data-status');

        if (!status || rowStatus === status) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });

    // Update filter status display
    if (status) {
        const statusLabels = {
            'active': 'Active NCRs',
            'closed': 'Closed NCRs',
            'reinspection': 'NCRs requiring re-inspection',
            'closing-requested': 'Closing Requested NCRs'
        };
        currentFilterElement.textContent = statusLabels[status] || status;
        filterStatus.style.display = 'block';
    } else {
        currentFilterElement.textContent = 'All NCRs';
        filterStatus.style.display = 'none';
    }

    // Update pagination after filtering
    if (typeof updatePagination === 'function') {
        updatePagination();
    }

    // Announce to screen reader
    const message = status ? `Filtered to show ${visibleCount} ${status} NCRs` : `Showing all ${visibleCount} NCRs`;
    announceToScreenReader(message);
}

export function clearFilter() {
    currentFilter = '';
    filterNCRsByStatus('');
}

export function exportToExcel() {
    // Simulate Excel export
    showNotification('Exporting NCR data to Excel...', 'info');

    // In a real application, this would generate and download an Excel file
    setTimeout(() => {
        showNotification('NCR data exported to Excel successfully!', 'success');
    }, 2000);
}

// ============================================================
// Enhanced NCR Form Validation
// ============================================================

export function validateNCRForm(form, options = {}) {
    const { silent = false } = options;
    let isValid = true;
    const errors = [];

    // Validate process selection (radio buttons)
    const processCheckboxes = form.querySelectorAll('input[name="process"]');
    const processSelected = Array.from(processCheckboxes).some(cb => cb.checked);
    if (!processSelected) {
        errors.push('Please select at least one process applicable');
        isValid = false;
    }

    // Validate item marked nonconforming
    const itemMarked = form.querySelector('input[name="item-marked"]:checked');
    if (!itemMarked) {
        errors.push('Please indicate if item is marked nonconforming');
        isValid = false;
    }

    // Validate required fields
    const requiredFields = form.querySelectorAll('input[required], textarea[required], select[required]');
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            const label = form.querySelector(`label[for="${field.id}"]`);
            const fieldName = label ? label.textContent.replace('*', '').trim() : field.name;
            errors.push(`${fieldName} is required`);
            isValid = false;
        }
    });

    // Validate quantity relationships
    const qtyReceived = parseInt(form.querySelector('#quantity-received')?.value || 0);
    const qtyDefective = parseInt(form.querySelector('#quantity-defective')?.value || 0);

    if (qtyDefective > qtyReceived) {
        errors.push('Quantity defective cannot exceed quantity received');
        isValid = false;
    }

    if (errors.length > 0 && !silent) {
        showNotification('Please fix the following errors:\n' + errors.join('\n'), 'error');
    }

    return isValid;
}

// ============================================================
// Supplier Management
// ============================================================

export function getStoredSuppliers() {
    const defaults = [
        'Precision Valves Inc.',
        'Gasket Solutions Ltd.',
        'Steel Components Corp.',
        'Rubber Products Inc.',
        'Electrical Systems Ltd.',
        'Metal Works Corp.'
    ];
    try {
        const stored = JSON.parse(localStorage.getItem('suppliers') || '[]');
        if (Array.isArray(stored) && stored.length > 0) return stored;
    } catch (_) {}
    return defaults;
}

export function storeSuppliers(list) {
    localStorage.setItem('suppliers', JSON.stringify(list));
}

export function initializeSupplierDropdown(selectEl) {
    const previousValue = (selectEl.value && selectEl.value !== '__add_new__') ? selectEl.value : '';

    const stored = getStoredSuppliers();
    const existing = Array.from(selectEl.querySelectorAll('option'))
        .filter(o => !o.disabled && o.value && o.value !== '__add_new__')
        .map(o => o.value.trim())
        .filter(Boolean);

    // Merge and de-duplicate case-insensitively
    const merged = [...stored, ...existing];
    const uniqueMap = new Map();
    merged.forEach(name => {
        const trimmed = (name || '').trim();
        if (!trimmed) return;
        const key = trimmed.toLowerCase();
        if (!uniqueMap.has(key)) uniqueMap.set(key, trimmed);
    });
    const names = Array.from(uniqueMap.values()).sort((a,b)=>a.localeCompare(b));

    // Rebuild options cleanly
    selectEl.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select a supplier';
    placeholder.disabled = true;
    placeholder.selected = true;
    selectEl.appendChild(placeholder);

    names.forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        selectEl.appendChild(opt);
    });

    const addNew = document.createElement('option');
    addNew.value = '__add_new__';
    addNew.textContent = 'Add new supplier\u2026';
    selectEl.appendChild(addNew);

    // Restore selection if available
    if (previousValue) {
        const has = Array.from(selectEl.options).some(o => o.value === previousValue);
        if (has) selectEl.value = previousValue;
    }

    // Attach change handler via named function for inline onchange in HTML
    selectEl.addEventListener('change', () => handleSupplierChange(selectEl));
}

export function addSupplierFromButton() {
    const selectEl = document.getElementById('supplier-name');
    if (!selectEl) return;
    const name = prompt('Enter new supplier name:');
    if (name && name.trim()) {
        const trimmed = name.trim();
        const list = getStoredSuppliers();
        // Case-insensitive dedupe
        if (!list.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
            list.push(trimmed);
            storeSuppliers(list);
        }
        initializeSupplierDropdown(selectEl);
        // Restore selection to the newly added normalized casing
        const matched = list.find(s => s.toLowerCase() === trimmed.toLowerCase()) || trimmed;
        selectEl.value = matched;
        showNotification(`Added supplier: ${trimmed}`, 'success');
    }
}

export function handleSupplierChange(selectEl) {
    if (!selectEl) return;
    if (selectEl.value === '__add_new__') {
        const name = prompt('Enter new supplier name:');
        if (name && name.trim()) {
            const trimmed = name.trim();
            const list = getStoredSuppliers();
            if (!list.includes(trimmed)) {
                list.push(trimmed);
                storeSuppliers(list);
            }
            initializeSupplierDropdown(selectEl);
            selectEl.value = trimmed;
            showNotification(`Added supplier: ${trimmed}`, 'success');
        } else {
            // Reset to placeholder if cancelled/empty
            selectEl.value = '';
        }
    }
}

// ============================================================
// QA Portion — validation & completion workflow
// ============================================================

export function highlightAllInvalidFields(form) {
    // Clear previous invalid states
    const previousInvalid = form.querySelectorAll('.is-invalid');
    previousInvalid.forEach(field => {
        field.classList.remove('is-invalid');
        const errorElement = field.parentNode.querySelector('.invalid-feedback');
        if (errorElement) {
            errorElement.remove();
        }
    });

    // Clear invalid states for checkbox/radio groups
    const previousInvalidGroups = form.querySelectorAll('.fieldset-invalid');
    previousInvalidGroups.forEach(group => {
        group.classList.remove('fieldset-invalid');
        removeGroupWarning(group.closest('.group') || group);
    });

    let firstInvalid = null;
    const invalidFields = [];

    // Validate process selection (radio buttons)
    const processCheckboxes = form.querySelectorAll('input[name="process"]');
    const processSelected = Array.from(processCheckboxes).some(cb => cb.checked);
    if (!processSelected) {
        const processGroup = processCheckboxes[0]?.closest('.group');
        if (processGroup) {
            processGroup.classList.add('fieldset-invalid');
            addGroupWarning(processGroup);
            const processLabel = processGroup.querySelector('.subsection-title');
            if (processLabel && !firstInvalid) {
                firstInvalid = processLabel;
            }
        }
    } else {
        const processGroup = processCheckboxes[0]?.closest('.group');
        if (processGroup) {
            removeGroupWarning(processGroup);
        }
    }

    // Validate item marked nonconforming radio buttons
    const itemMarked = form.querySelector('input[name="item-marked"]:checked');
    if (!itemMarked) {
        const itemMarkedRadios = form.querySelectorAll('input[name="item-marked"]');
        if (itemMarkedRadios.length > 0) {
            const itemMarkedGroup = itemMarkedRadios[0].closest('.group');
            if (itemMarkedGroup) {
                itemMarkedGroup.classList.add('fieldset-invalid');
                addGroupWarning(itemMarkedGroup);
                const itemMarkedLabel = itemMarkedGroup.querySelector('.subsection-title');
                if (itemMarkedLabel && !firstInvalid) {
                    firstInvalid = itemMarkedLabel;
                }
            }
        }
    } else {
        const itemMarkedGroup = form.querySelector('input[name="item-marked"]')?.closest('.group');
        if (itemMarkedGroup) {
            removeGroupWarning(itemMarkedGroup);
        }
    }

    // Validate all required input, textarea, and select fields
    const requiredFields = form.querySelectorAll('input[required], textarea[required], select[required]');
    requiredFields.forEach(field => {
        const isEmpty = !field.value || field.value.trim() === '';

        if (isEmpty) {
            field.classList.add('is-invalid');
            showFieldError(field, 'This field is required');
            invalidFields.push(field);

            if (!firstInvalid) {
                firstInvalid = field;
            }
        }
    });

    // Do not auto-scroll or focus; only highlight invalid fields

    return invalidFields.length > 0 || !processSelected || !itemMarked;
}

export function completeQAPortion() {
    const form = document.getElementById('ncrForm');
    if (form) {
        // First, clear any previous invalid states
        const allFields = form.querySelectorAll('.is-invalid, .fieldset-invalid');
        allFields.forEach(el => {
            el.classList.remove('is-invalid', 'fieldset-invalid');
            const errorElement = el.parentNode?.querySelector('.invalid-feedback');
            if (errorElement) {
                errorElement.remove();
            }
        });

        // Check validation and highlight all invalid fields
        const hasInvalidFields = highlightAllInvalidFields(form);

        if (hasInvalidFields) {
            showNotification('Please complete all required fields (highlighted in red) before proceeding.', 'error');
            return;
        }

        // Double-check with validateNCRForm
        const isValid = validateNCRForm(form, { silent: true });
        if (!isValid) {
            highlightAllInvalidFields(form);
            showNotification('Please complete all required fields (highlighted in red) before proceeding.', 'error');
            return;
        }
    }

    // All validations passed, show confirmation modal
    showCompleteQAConfirm();
}

export function showCompleteQAConfirm() {
    const modal = document.getElementById('completeQAModal');
    if (modal) {
        modal.style.display = 'flex';
        // Add Escape key listener
        const escapeHandler = function(e) {
            if (e.key === 'Escape') {
                hideCompleteQAConfirm();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    }
}

export function hideCompleteQAConfirm() {
    const modal = document.getElementById('completeQAModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

export function confirmCompleteQA() {
    // Get NCR number from the page
    const ncrNumberElement = document.getElementById('ncr-number-display') || document.getElementById('ncr-number-display-duplicate');
    const ncrNumber = ncrNumberElement ? ncrNumberElement.textContent.trim() : '';

    // Hide the modal
    hideCompleteQAConfirm();

    // Store NCR number in sessionStorage to show notification on qa_index.html
    if (ncrNumber && ncrNumber !== '\u2014') {
        sessionStorage.setItem('completedNCRNumber', ncrNumber);
    }

    // Navigate to qa_index.html
    location.href = 'qa_index.html';
}

// ============================================================
// Engineering Manager Form — validation & completion workflow
// ============================================================

export function highlightAllInvalidEngineeringFields(form) {
    // Clear previous invalid states
    const previousInvalid = form.querySelectorAll('.is-invalid');
    previousInvalid.forEach(field => {
        field.classList.remove('is-invalid');
        const errorElement = field.parentNode.querySelector('.invalid-feedback');
        if (errorElement) {
            errorElement.remove();
        }
    });

    // Clear invalid states for radio groups
    const previousInvalidGroups = form.querySelectorAll('.fieldset-invalid');
    previousInvalidGroups.forEach(group => {
        group.classList.remove('fieldset-invalid');
        removeGroupWarning(group);
    });

    let hasInvalid = false;
    const invalidFields = [];

    // Validate Section 1: Review by CF Engineering (radio buttons)
    const cfReview = form.querySelector('input[name="cf-review"]:checked');
    if (!cfReview) {
        const cfReviewRadios = form.querySelectorAll('input[name="cf-review"]');
        if (cfReviewRadios.length > 0) {
            const cfReviewFieldset = cfReviewRadios[0].closest('fieldset');
            if (cfReviewFieldset) {
                cfReviewFieldset.classList.add('fieldset-invalid');
                addGroupWarning(cfReviewFieldset);
                hasInvalid = true;
            }
        }
    } else {
        const cfReviewFieldset = form.querySelector('input[name="cf-review"]')?.closest('fieldset');
        if (cfReviewFieldset) {
            cfReviewFieldset.classList.remove('fieldset-invalid');
            removeGroupWarning(cfReviewFieldset);
        }
        // If Repair or Rework is selected, validate Disposition (Section 2) - only if enabled
        if (cfReview.value === 'repair' || cfReview.value === 'rework') {
            const disposition = form.querySelector('#disposition');
            if (disposition && !disposition.disabled) {
                const isEmpty = !disposition.value || disposition.value.trim() === '';
                if (isEmpty) {
                    disposition.classList.add('is-invalid');
                    showFieldError(disposition, 'This field is required');
                    invalidFields.push(disposition);
                    hasInvalid = true;
                }
            }
        }
    }

    // Validate Section 3: Customer Notification (radio buttons)
    const customerNotification = form.querySelector('input[name="customer-notification"]:checked');
    if (!customerNotification) {
        const customerRadios = form.querySelectorAll('input[name="customer-notification"]');
        if (customerRadios.length > 0) {
            const customerFieldset = customerRadios[0].closest('fieldset');
            if (customerFieldset) {
                customerFieldset.classList.add('fieldset-invalid');
                addGroupWarning(customerFieldset);
                hasInvalid = true;
            }
        }
    } else {
        const customerFieldset = form.querySelector('input[name="customer-notification"]')?.closest('fieldset');
        if (customerFieldset) {
            customerFieldset.classList.remove('fieldset-invalid');
            removeGroupWarning(customerFieldset);
        }
        // If Yes is selected, validate Customer Notification Details (Section 3.1) - only if enabled
        if (customerNotification.value === 'yes') {
            const customerNotificationDetails = form.querySelector('#customer-notification-details');
            if (customerNotificationDetails && !customerNotificationDetails.disabled) {
                const isEmpty = !customerNotificationDetails.value || customerNotificationDetails.value.trim() === '';
                if (isEmpty) {
                    customerNotificationDetails.classList.add('is-invalid');
                    showFieldError(customerNotificationDetails, 'This field is required');
                    invalidFields.push(customerNotificationDetails);
                    hasInvalid = true;
                }
            }
        }
    }

    // Validate Section 4: Drawing Update (radio buttons)
    const drawingUpdate = form.querySelector('input[name="drawing-update"]:checked');
    if (!drawingUpdate) {
        const drawingRadios = form.querySelectorAll('input[name="drawing-update"]');
        if (drawingRadios.length > 0) {
            const drawingFieldset = drawingRadios[0].closest('fieldset');
            if (drawingFieldset) {
                drawingFieldset.classList.add('fieldset-invalid');
                addGroupWarning(drawingFieldset);
                hasInvalid = true;
            }
        }
    } else {
        const drawingFieldset = form.querySelector('input[name="drawing-update"]')?.closest('fieldset');
        if (drawingFieldset) {
            drawingFieldset.classList.remove('fieldset-invalid');
            removeGroupWarning(drawingFieldset);
        }
        // If Yes is selected, validate Revision fields (Section 5) - only if enabled
        if (drawingUpdate.value === 'yes') {
            const revisionFields = [
                { id: 'original-rev', name: 'Original Rev. Number' },
                { id: 'updated-rev', name: 'Updated Rev.' },
                { id: 'revision-date', name: 'Revision Date' },
                { id: 'engineer-name', name: 'Name of Engineer' }
            ];
            revisionFields.forEach(fieldInfo => {
                const field = form.querySelector(`#${fieldInfo.id}`);
                if (field && !field.disabled) {
                    const isEmpty = !field.value || field.value.trim() === '';
                    if (isEmpty) {
                        field.classList.add('is-invalid');
                        showFieldError(field, 'This field is required');
                        invalidFields.push(field);
                        hasInvalid = true;
                    }
                }
            });
        }
    }

    // Validate Section 6: Engineering Manager Sign-off
    const engManagerName = form.querySelector('#eng-manager-name');
    const engManagerDate = form.querySelector('#eng-manager-date');
    if (engManagerName && !engManagerName.disabled) {
        const isEmpty = !engManagerName.value || engManagerName.value.trim() === '';
        if (isEmpty) {
            engManagerName.classList.add('is-invalid');
            showFieldError(engManagerName, 'This field is required');
            invalidFields.push(engManagerName);
            hasInvalid = true;
        }
    }
    if (engManagerDate && !engManagerDate.disabled) {
        const isEmpty = !engManagerDate.value || engManagerDate.value.trim() === '';
        if (isEmpty) {
            engManagerDate.classList.add('is-invalid');
            showFieldError(engManagerDate, 'This field is required');
            invalidFields.push(engManagerDate);
            hasInvalid = true;
        }
    }

    // Validate all other required fields (excluding radio buttons and disabled fields)
    const requiredFields = form.querySelectorAll('input[required]:not([type="radio"]), textarea[required], select[required]');
    requiredFields.forEach(field => {
        // Skip if already validated above
        if (field.id === 'disposition' || field.id === 'customer-notification-details' || field.id === 'eng-manager-name' || field.id === 'eng-manager-date' ||
            field.id === 'original-rev' || field.id === 'updated-rev' || field.id === 'revision-date' || field.id === 'engineer-name') {
            return;
        }

        if (!field.disabled) {
            const isEmpty = !field.value || field.value.trim() === '';
            if (isEmpty) {
                field.classList.add('is-invalid');
                showFieldError(field, 'This field is required');
                invalidFields.push(field);
                hasInvalid = true;
            }
        }
    });

    return hasInvalid;
}

export function validateEngineeringForm(form, options = {}) {
    const { silent = false } = options;
    let isValid = true;
    const errors = [];

    // Validate Section 1: Review by CF Engineering
    const cfReview = form.querySelector('input[name="cf-review"]:checked');
    if (!cfReview) {
        errors.push('Please select a review disposition (Use As Is, Repair, Rework, or Scrap)');
        isValid = false;
    } else {
        // If Repair or Rework is selected, Disposition is required
        if (cfReview.value === 'repair' || cfReview.value === 'rework') {
            const disposition = form.querySelector('#disposition');
            if (!disposition || !disposition.value.trim()) {
                errors.push('Disposition is required when Repair or Rework is selected');
                isValid = false;
            }
        }
    }

    // Validate Section 3: Customer Notification
    const customerNotification = form.querySelector('input[name="customer-notification"]:checked');
    if (!customerNotification) {
        errors.push('Please indicate if customer requires notification of NCR');
        isValid = false;
    } else {
        // If Yes is selected, Customer Notification Details is required
        if (customerNotification.value === 'yes') {
            const customerNotificationDetails = form.querySelector('#customer-notification-details');
            if (!customerNotificationDetails || customerNotificationDetails.disabled || !customerNotificationDetails.value.trim()) {
                errors.push('Customer Notification Details is required when customer notification is Yes');
                isValid = false;
            }
        }
    }

    // Validate Section 4: Drawing Update
    const drawingUpdate = form.querySelector('input[name="drawing-update"]:checked');
    if (!drawingUpdate) {
        errors.push('Please indicate if the drawing requires updating');
        isValid = false;
    } else {
        // If Yes is selected, Revision fields are required
        if (drawingUpdate.value === 'yes') {
            const revisionFields = [
                form.querySelector('#original-rev'),
                form.querySelector('#updated-rev'),
                form.querySelector('#revision-date'),
                form.querySelector('#engineer-name')
            ];
            revisionFields.forEach((field, index) => {
                if (!field || !field.value.trim()) {
                    const fieldNames = ['Original Rev. Number', 'Updated Rev.', 'Revision Date', 'Name of Engineer'];
                    errors.push(`${fieldNames[index]} is required when drawing update is Yes`);
                    isValid = false;
                }
            });
        }
    }

    // Validate Section 6: Engineering Manager Sign-off
    const engManagerName = form.querySelector('#eng-manager-name');
    const engManagerDate = form.querySelector('#eng-manager-date');
    if (engManagerName && !engManagerName.disabled && !engManagerName.value.trim()) {
        errors.push('Engineering Manager\'s Name is required');
        isValid = false;
    }
    if (engManagerDate && !engManagerDate.disabled && !engManagerDate.value.trim()) {
        errors.push('Date is required');
        isValid = false;
    }

    // Validate all other required fields (excluding radio buttons and disabled fields)
    const requiredFields = form.querySelectorAll('input[required]:not([type="radio"]), textarea[required], select[required]');
    requiredFields.forEach(field => {
        if (!field.disabled && !field.value.trim()) {
            // Skip if already validated above
            if (field.id !== 'disposition' && field.id !== 'eng-manager-name' && field.id !== 'eng-manager-date' &&
                field.id !== 'original-rev' && field.id !== 'updated-rev' && field.id !== 'revision-date' && field.id !== 'engineer-name') {
                const label = form.querySelector(`label[for="${field.id}"]`);
                const fieldName = label ? label.textContent.replace('*', '').trim() : field.name;
                errors.push(`${fieldName} is required`);
                isValid = false;
            }
        }
    });

    if (errors.length > 0 && !silent) {
        showNotification('Please fix the following errors:\n' + errors.join('\n'), 'error');
    }

    return isValid;
}

export function completeEngineeringPortion() {
    const form = document.getElementById('ncrForm');
    if (form) {
        // First, clear any previous invalid states
        const allFields = form.querySelectorAll('.is-invalid, .fieldset-invalid');
        allFields.forEach(el => {
            el.classList.remove('is-invalid', 'fieldset-invalid');
            const errorElement = el.parentNode?.querySelector('.invalid-feedback');
            if (errorElement) {
                errorElement.remove();
            }
        });

        // Check validation and highlight all invalid fields
        const hasInvalidFields = highlightAllInvalidEngineeringFields(form);

        if (hasInvalidFields) {
            showNotification('Please complete all required fields (highlighted in red) before proceeding.', 'error');
            return;
        }

        // Double-check with validateEngineeringForm
        const isValid = validateEngineeringForm(form, { silent: true });
        if (!isValid) {
            highlightAllInvalidEngineeringFields(form);
            showNotification('Please complete all required fields (highlighted in red) before proceeding.', 'error');
            return;
        }
    }

    // All validations passed, show confirmation modal
    showCompleteEngineeringConfirm();
}

export function showCompleteEngineeringConfirm() {
    const modal = document.getElementById('completeEngineeringModal');
    if (modal) {
        modal.style.display = 'flex';
        // Add Escape key listener
        const escapeHandler = function(e) {
            if (e.key === 'Escape') {
                hideCompleteEngineeringConfirm();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    }
}

export function hideCompleteEngineeringConfirm() {
    const modal = document.getElementById('completeEngineeringModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

export function confirmCompleteEngineering() {
    // Get NCR number from the page
    const ncrNumberElement = document.getElementById('ncr-number-display') || document.getElementById('ncr-number-display-duplicate');
    const ncrNumber = ncrNumberElement ? ncrNumberElement.textContent.trim() : '';

    // Hide the modal
    hideCompleteEngineeringConfirm();

    // Store NCR number in sessionStorage to show notification on eg_index.html
    if (ncrNumber && ncrNumber !== '\u2014') {
        sessionStorage.setItem('completedEngineeringNCRNumber', ncrNumber);
    }

    // Navigate to eg_index.html
    location.href = 'eg_index.html';
}

// ============================================================
// Reset Utilities
// ============================================================

export function resetSuppliers() {
    localStorage.removeItem('suppliers');
    location.reload();
}

export function resetNCRNumber() {
    localStorage.removeItem('lastNCRNumber');
    try {
        showNotification('Auto-number counter cleared. Next NCR will start from +1.', 'success');
    } catch (_) {}
}
