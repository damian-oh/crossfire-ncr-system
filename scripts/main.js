// CrossFire NCR System - Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupDragAndDrop();
    setupFormValidation();
    setupNotifications();
    setupProgressTracking();
    // Only auto-generate NCR number on the create page when not coming from an existing NCR
    if (location.pathname.endsWith('qa_create.html')) {
        const params = new URLSearchParams(location.search);
        const existingId = params.get('id');
        if (!existingId) {
            generateNCRNumber();
        }
    }
    setupAccessibility();
    // Initialize dashboard table features only if present
    if (document.getElementById('ncr-table-body')) {
        initializePagination();
    }
    if (document.querySelector('.sortable')) {
        setupSortableHeaders();
    }
    // Initialize Engineering Action NCR list pagination if present
    if (document.getElementById('eng-action-ncr-table-body')) {
        initializeEngActionPagination();
    }

    // Auto-fill Quality Representative name and date on create page
    const qualityRepName = document.getElementById('quality-rep-name');
    const qualityRepDate = document.getElementById('quality-rep-date');
    if (qualityRepName) {
        qualityRepName.value = 'John Smith';
        qualityRepName.setAttribute('readonly', 'true');
    }
    if (qualityRepDate) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        qualityRepDate.value = `${yyyy}-${mm}-${dd}`;
        qualityRepDate.setAttribute('readonly', 'true');
    }

    // Auto-fill Engineering Manager Sign-off name and date on eg_create.html and eg_edit.html
    const engManagerName = document.getElementById('eng-manager-name');
    const engManagerDate = document.getElementById('eng-manager-date');
    if (engManagerName) {
        engManagerName.value = 'Alex Smith';
        engManagerName.setAttribute('readonly', 'true');
    }
    if (engManagerDate) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        engManagerDate.value = `${yyyy}-${mm}-${dd}`;
        engManagerDate.setAttribute('readonly', 'true');
    }

    // Add event listeners to clear invalid states when user starts filling fields
    if (location.pathname.endsWith('qa_create.html') || location.pathname.endsWith('qa_edit.html')) {
        const form = document.getElementById('ncrForm');
        if (form) {
            // Clear invalid state on input/change for text fields, textareas, and selects
            form.addEventListener('input', function(e) {
                if (e.target.classList.contains('is-invalid')) {
                    clearFieldError({ target: e.target });
                }
            });
            form.addEventListener('change', function(e) {
                if (e.target.classList.contains('is-invalid')) {
                    clearFieldError({ target: e.target });
                }
                // Clear invalid state for checkbox/radio groups when selected
                if (e.target.type === 'checkbox' || e.target.type === 'radio') {
                    const group = e.target.closest('.group');
                    if (group && group.classList.contains('fieldset-invalid')) {
                        // Check if the selection is now valid
                        if ((e.target.type === 'checkbox' || e.target.type === 'radio') && e.target.name === 'process') {
                            const processSelected = Array.from(form.querySelectorAll('input[name="process"]')).some(cb => cb.checked);
                            if (processSelected) {
                                group.classList.remove('fieldset-invalid');
                            }
                        } else if (e.target.type === 'radio' && e.target.name === 'item-marked') {
                            const itemMarked = form.querySelector('input[name="item-marked"]:checked');
                            if (itemMarked) {
                                group.classList.remove('fieldset-invalid');
                            }
                        }
                    }
                }
            });
        }
    }

    // Set Creation Date and Opening Date in document header (default for new NCRs)
    const creationDateElement = document.getElementById('ncr-creation-date');
    const openingDateElement = document.getElementById('ncr-opening-date');
    if (creationDateElement || openingDateElement) {
        const params = new URLSearchParams(location.search);
        const createdParam = params.get('created');
        const hasExistingId = !!params.get('id');

        if (createdParam && hasExistingId) {
            // When coming from an existing NCR (e.g., re-inspection), use the provided created date
            try {
                const [y, m, d] = createdParam.split('-').map(Number);
                const createdDate = new Date(y, (m || 1) - 1, d || 1);
                const createdFormatted = createdDate.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                // Opening date is one day BEFORE the creation date
                const openingDate = new Date(createdDate);
                openingDate.setDate(openingDate.getDate() - 1);
                const openingFormatted = openingDate.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                if (creationDateElement) {
                    creationDateElement.textContent = createdFormatted;
                }
                if (openingDateElement) {
                    openingDateElement.textContent = openingFormatted;
                }
            } catch (_) {
                const today = new Date();
                const formattedDate = today.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
                if (creationDateElement) {
                    creationDateElement.textContent = formattedDate;
                }
                if (openingDateElement) {
                    openingDateElement.textContent = formattedDate;
                }
            }
        } else {
            // Default: use today's date
            const today = new Date();
            const formattedDate = today.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            if (creationDateElement) {
                creationDateElement.textContent = formattedDate;
            }
            if (openingDateElement) {
                // Opening date is typically the same as creation date for new NCRs
                openingDateElement.textContent = formattedDate;
            }
        }
    }

    // Initialize supplier dropdown if present
    const supplierSelect = document.getElementById('supplier-name');
    if (supplierSelect && supplierSelect.tagName === 'SELECT') {
        initializeSupplierDropdown(supplierSelect);
    }

    // If on Create page with an existing NCR id (e.g., re-inspection), prefill fields from sample data
    if (location.pathname.endsWith('qa_create.html')) {
        prefillCreateFromExistingNCR();
    }

    // If on Edit page, load NCR data by id
    if (location.pathname.endsWith('qa_edit.html')) {
        loadNCRForEdit();
    }
}

// NCR Number Generation
function generateNCRNumber() {
    // Use header display element on create page, fall back to input if present
    const ncrNumberDisplay = document.getElementById('ncr-number-display');
    const ncrNumberDisplayDuplicate = document.getElementById('ncr-number-display-duplicate');
    const ncrNumberField = document.getElementById('ncr-number');
    if (!ncrNumberDisplay && !ncrNumberField && !ncrNumberDisplayDuplicate) return;

    const currentYear = new Date().getFullYear();
    const lastNCRNumber = localStorage.getItem('lastNCRNumber') || '000';
    const nextNumber = String(parseInt(lastNCRNumber) + 1).padStart(3, '0');
    const ncrNumber = `${currentYear}-${nextNumber}`;
    
    if (ncrNumberField) {
        ncrNumberField.value = ncrNumber;
    }
    if (ncrNumberDisplay) {
        ncrNumberDisplay.textContent = ncrNumber;
    }
    const dup = ncrNumberDisplayDuplicate;
    if (dup) {
        dup.textContent = ncrNumber;
    }
    localStorage.setItem('lastNCRNumber', nextNumber);
}

// Accessibility Setup
function setupAccessibility() {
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

function addSkipLinks() {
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

function setupLiveRegions() {
    // Create live region for announcements
    const liveRegion = document.createElement('div');
    liveRegion.id = 'live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    document.body.appendChild(liveRegion);
}

// Drag and Drop Functionality
function setupDragAndDrop() {
    const uploadArea = document.getElementById('evidenceUpload');
    const fileInput = document.getElementById('fileInput');
    
    if (!uploadArea || !fileInput) return;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    uploadArea.addEventListener('drop', handleDrop, false);
    
    // Handle file input change
    fileInput.addEventListener('change', handleFiles, false);
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlight(e) {
    document.getElementById('evidenceUpload').classList.add('dragover');
}

function unhighlight(e) {
    document.getElementById('evidenceUpload').classList.remove('dragover');
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles({ target: { files: files } });
}

function handleFiles(e) {
    const files = e.target.files;
    Array.from(files).forEach(file => {
        if (validateFile(file)) {
            addEvidenceFile(file);
        }
    });
}

function validateFile(file) {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/avi', 'application/pdf'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!validTypes.includes(file.type)) {
        showNotification('Invalid file type. Please upload images, videos, or PDF documents.', 'error');
        return false;
    }
    
    if (file.size > maxSize) {
        showNotification('File too large. Please upload files smaller than 10MB.', 'error');
        return false;
    }
    
    return true;
}

function addEvidenceFile(file) {
    const thumbnailsContainer = document.getElementById('evidenceThumbnails');
    if (!thumbnailsContainer) return;

    const thumbnail = document.createElement('div');
    thumbnail.className = 'evidence-thumbnail';
    
    const img = document.createElement('img');
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.innerHTML = '×';
    removeBtn.onclick = () => removeEvidence(removeBtn);
    
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        // Create placeholder for non-image files
        img.src = createFilePlaceholder(file.type, file.name);
    }
    
    thumbnail.appendChild(img);
    thumbnail.appendChild(removeBtn);
    thumbnailsContainer.appendChild(thumbnail);
    
    showNotification(`Added evidence file: ${file.name}`, 'success');
}

function createFilePlaceholder(type, name) {
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, 120, 120);
    
    // Icon
    ctx.fillStyle = '#999';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('📄', 60, 50);
    
    // File name
    ctx.font = '12px Arial';
    ctx.fillText(name.substring(0, 15), 60, 80);
    
    return canvas.toDataURL();
}

function removeEvidence(button) {
    button.parentElement.remove();
    showNotification('Evidence file removed', 'info');
}

// Camera and Gallery Functions
function openCamera() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.onchange = function(e) {
        if (e.target.files.length > 0) {
            handleFiles(e);
        }
    };
    input.click();
}

function openGallery() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*';
    input.multiple = true;
    input.onchange = function(e) {
        if (e.target.files.length > 0) {
            handleFiles(e);
        }
    };
    input.click();
}

// Form Validation
function setupFormValidation() {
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
    
    if (validateForm(e.target)) {
        showNotification('Form submitted successfully!', 'success');
        // In a real application, this would submit to a server
        console.log('Form data:', new FormData(e.target));
    }
}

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

// Notification System
function setupNotifications() {
    // Load notification state from localStorage
    loadNotificationState();
    
    // Set up notification event listeners
    setupNotificationEventListeners();
}

function loadNotificationState() {
    const hiddenNotifications = JSON.parse(localStorage.getItem('hiddenNotifications') || '[]');
    hiddenNotifications.forEach(notificationId => {
        const notification = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (notification) {
            notification.classList.add('hidden');
        }
    });
    
    // Update "No notifications" message visibility after loading state
    updateNoNotificationsMessage();
}

function updateNoNotificationsMessage() {
    const notificationsContainer = document.getElementById('notifications-container');
    if (!notificationsContainer) return;
    
    const visibleNotifications = notificationsContainer.querySelectorAll('.notification:not(.hidden)');
    const noNotificationsMessage = document.getElementById('no-notifications-message');
    
    if (noNotificationsMessage) {
        if (visibleNotifications.length === 0) {
            noNotificationsMessage.style.display = 'flex';
        } else {
            noNotificationsMessage.style.display = 'none';
        }
    }
}

function setupNotificationEventListeners() {
    // Add keyboard support for close buttons
    const closeButtons = document.querySelectorAll('.notification-close');
    closeButtons.forEach(button => {
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

function closeNotification(notificationId) {
    const notification = document.querySelector(`[data-notification-id="${notificationId}"]`);
    if (!notification) return;
    
    // Add fade-out animation
    notification.classList.add('fade-out');
    
    // Hide notification after animation
    setTimeout(() => {
        notification.classList.add('hidden');
        
        // Save state to localStorage
        const hiddenNotifications = JSON.parse(localStorage.getItem('hiddenNotifications') || '[]');
        if (!hiddenNotifications.includes(notificationId)) {
            hiddenNotifications.push(notificationId);
            localStorage.setItem('hiddenNotifications', JSON.stringify(hiddenNotifications));
        }
        
        // Reposition remaining notifications
        positionNotifications();
        
        // Update "No notifications" message visibility
        updateNoNotificationsMessage();
        
        // Announce to screen reader
        announceToScreenReader('Notification closed');
    }, 300);
}

function showAllNotifications() {
    // Only work with static notifications in the Recent Notifications section
    const notificationsContainer = document.getElementById('notifications-container');
    if (!notificationsContainer) return;
    
    const notifications = notificationsContainer.querySelectorAll('.notification.hidden');
    
    if (notifications.length === 0) {
        showNotification('All notifications are already visible', 'info');
        return;
    }
    
    // Clear the hidden notifications from localStorage
    localStorage.removeItem('hiddenNotifications');
    
    // Show all hidden notifications
    notifications.forEach((notification, index) => {
        // Remove hidden class and any conflicting inline styles
        notification.classList.remove('hidden');
        notification.removeAttribute('style');
        
        // Reset any transform that might be causing clipping
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
        
        // Add fade-in animation with a small delay
        setTimeout(() => {
            notification.classList.add('fade-in');
        }, index * 100);
    });
    
    // Update "No notifications" message visibility
    updateNoNotificationsMessage();
    
    // Show confirmation message
    showNotification(`${notifications.length} notification(s) restored`, 'success');
    announceToScreenReader(`${notifications.length} notifications restored`);
}

function markAllNotificationsRead() {
    // Only work with static notifications in the Recent Notifications section
    const notificationsContainer = document.getElementById('notifications-container');
    if (!notificationsContainer) return;
    
    const notifications = notificationsContainer.querySelectorAll('.notification:not(.hidden)');
    const hiddenNotifications = JSON.parse(localStorage.getItem('hiddenNotifications') || '[]');
    
    // Hide all notifications immediately
    notifications.forEach(notification => {
        const notificationId = notification.getAttribute('data-notification-id');
        if (notificationId && !hiddenNotifications.includes(notificationId)) {
            hiddenNotifications.push(notificationId);
        }
        
        // Hide notification immediately without animation
        notification.classList.add('hidden');
    });
    
    // Show "No notifications" message immediately after hiding notifications
    const noNotificationsMessage = document.getElementById('no-notifications-message');
    if (noNotificationsMessage) {
        noNotificationsMessage.style.display = 'flex';
    }
    
    // Save state to localStorage
    localStorage.setItem('hiddenNotifications', JSON.stringify(hiddenNotifications));
    
    // Show confirmation message
    showNotification('All notifications marked as read', 'success');
    announceToScreenReader('All notifications marked as read');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} dynamic`;
    
    // Generate unique ID for the notification
    const notificationId = 'temp-' + Date.now();
    notification.setAttribute('data-notification-id', notificationId);
    
    const icon = getNotificationIcon(type);
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <div>${message}</div>
        <button class="notification-close" onclick="closeNotification('${notificationId}')" aria-label="Close notification">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Set initial centered positioning BEFORE insert to avoid right-to-center jump
    notification.style.position = 'fixed';
    notification.style.left = '0';
    notification.style.right = '0';
    notification.style.margin = '0 auto';
    notification.style.transform = 'none';
    notification.style.top = '100px';
    // Match CSS sizing immediately to avoid width transition from 100% -> 90%
    notification.style.width = '90%';
    notification.style.maxWidth = '600px';
    notification.style.boxSizing = 'border-box';
    // Disable CSS animation that might momentarily reposition
    notification.style.animation = 'none';
    // Add to body for fixed positioning
    document.body.appendChild(notification);
    
    // Position multiple notifications properly
    positionNotifications();
    
    // Add keyboard support for the close button
    const closeButton = notification.querySelector('.notification-close');
    closeButton.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.click();
        }
    });
    
    // Auto-hide after 5 seconds (only for temporary notifications)
    setTimeout(() => {
        if (!notification.classList.contains('hidden')) {
            closeNotification(notificationId);
        }
    }, 5000);
    
    // Smooth scroll to notification
    setTimeout(() => {
        notification.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start',
            inline: 'nearest'
        });
    }, 100);
}

function positionNotifications() {
    const notifications = document.querySelectorAll('.notification.dynamic:not(.hidden)');
    const headerHeight = 100; // Match the top value in CSS
    const notificationSpacing = 10; // Space between notifications
    
    notifications.forEach((notification, index) => {
        const topPosition = headerHeight + (index * (notification.offsetHeight + notificationSpacing));
        notification.style.top = `${topPosition}px`;
    });
}

function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

// Progress Tracking
function setupProgressTracking() {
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

// NCR Management Functions
function saveDraft() {
    showNotification('Draft saved successfully!', 'success');
    // In a real application, this would save to localStorage or send to server
}

function submitNCR(ncrId) {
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

function requestApproval() {
    showNotification('Approval request sent to stakeholders!', 'success');
}

function approveNCR() {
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

function notifyStakeholders(ncrId) {
    const recipients = prompt('Enter email addresses (comma-separated):');
    if (recipients) {
        showNotification(`Notification sent to stakeholders for ${ncrId}`, 'success');
        console.log('Notifying:', recipients.split(',').map(email => email.trim()));
    }
}

function viewDetails(ncrId) {
    showNotification(`Viewing details for ${ncrId}`, 'info');
    // In a real application, this would open a detailed view
}

// Utility Functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
}

// New Functions for Updated Interface
function filterNCRs() {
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

function exportToExcel() {
    // Simulate Excel export
    showNotification('Exporting NCR data to Excel...', 'info');
    
    // In a real application, this would generate and download an Excel file
    setTimeout(() => {
        showNotification('NCR data exported to Excel successfully!', 'success');
    }, 2000);
}

function viewNCRDetails(ncrId) {
    showNotification(`Opening details for NCR ${ncrId}`, 'info');
    // In a real application, this would open a detailed view modal or navigate to details page
}

function downloadPDF(ncrId) {
    showNotification(`Generating PDF for NCR ${ncrId}...`, 'info');
    
    // In a real application, this would generate and download a PDF
    setTimeout(() => {
        showNotification(`PDF for NCR ${ncrId} downloaded successfully!`, 'success');
    }, 2000);
}

// Enhanced Form Validation
function validateNCRForm(form, options = {}) {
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

// Enhanced Notification with Screen Reader Support
function announceToScreenReader(message) {
    const liveRegion = document.getElementById('live-region');
    if (liveRegion) {
        liveRegion.textContent = message;
    }
}

// Enhanced Form Submission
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
            generateNCRNumber();
        }, 2000);
    }
}

// Help text toggle functionality
function toggleHelp(helpId) {
    const helpElement = document.getElementById(helpId);
    if (!helpElement) return;
    
    const isVisible = helpElement.style.display !== 'none';
    
    if (isVisible) {
        helpElement.style.display = 'none';
        announceToScreenReader('Help text hidden');
    } else {
        helpElement.style.display = 'block';
        announceToScreenReader('Help text shown');
    }
}

// NCR List Accordion Toggle
function toggleNCRList() {
    const content = document.getElementById('ncr-list-content');
    const toggleBtn = document.getElementById('ncr-list-toggle');
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const icon = toggleBtn.querySelector('i');

    // Toggle class for CSS transition
    if (isExpanded) {
        // Collapsing: remove show class, change to chevron-down
        content.classList.remove('show');
        toggleBtn.setAttribute('aria-label', 'Expand NCR list');
        toggleBtn.setAttribute('aria-expanded', 'false');
        if (icon) {
            // Remove chevron-up, ensure chevron-down is present, preserve fas class
            icon.classList.remove('fa-chevron-up');
            icon.classList.add('fa-chevron-down');
            if (!icon.classList.contains('fas')) {
                icon.classList.add('fas');
            }
            icon.setAttribute('aria-hidden', 'true');
        }
    } else {
        // Expanding: add show class, change to chevron-up
        content.classList.add('show');
        toggleBtn.setAttribute('aria-label', 'Collapse NCR list');
        toggleBtn.setAttribute('aria-expanded', 'true');
        if (icon) {
            // Remove chevron-down, ensure chevron-up is present, preserve fas class
            icon.classList.remove('fa-chevron-down');
            icon.classList.add('fa-chevron-up');
            if (!icon.classList.contains('fas')) {
                icon.classList.add('fas');
            }
            icon.setAttribute('aria-hidden', 'true');
        }
    }

    // Announce
    announceToScreenReader(isExpanded ? 'NCR list collapsed' : 'NCR list expanded');
}

// Collapsible toggles for Create page sections
function toggleEvidenceSection() {
    const content = document.getElementById('evidence-section-content');
    const toggleBtn = document.getElementById('evidence-toggle');
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const newExpanded = (!isExpanded).toString();

    if (isExpanded) {
        content.classList.remove('show');
        toggleBtn.setAttribute('aria-label', 'Expand Evidence Upload section');
    } else {
        content.classList.add('show');
        toggleBtn.setAttribute('aria-label', 'Collapse Evidence Upload section');
    }

    toggleBtn.setAttribute('aria-expanded', newExpanded);
    announceToScreenReader(isExpanded ? 'Evidence Upload section collapsed' : 'Evidence Upload section expanded');
}

function toggleSignoffSection() {
    const content = document.getElementById('signoff-section-content');
    const toggleBtn = document.getElementById('signoff-toggle');
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const newExpanded = (!isExpanded).toString();

    if (isExpanded) {
        content.classList.remove('show');
        toggleBtn.setAttribute('aria-label', 'Expand Quality Representative Sign-off section');
    } else {
        content.classList.add('show');
        toggleBtn.setAttribute('aria-label', 'Collapse Quality Representative Sign-off section');
    }

    toggleBtn.setAttribute('aria-expanded', newExpanded);
    announceToScreenReader(isExpanded ? 'Sign-off section collapsed' : 'Sign-off section expanded');
}

// Pagination functionality
let currentPage = 1;
let itemsPerPage = 3;
let currentFilter = '';

function initializePagination() {
    // Get the items-per-page selector and use its selected value, or default to 3
    const itemsPerPageSelect = document.getElementById('items-per-page');
    if (itemsPerPageSelect) {
        // Use the selected value from HTML, or fall back to the default
        const selectedValue = itemsPerPageSelect.value || '3';
        itemsPerPage = parseInt(selectedValue) || 3;
        itemsPerPageSelect.value = itemsPerPage.toString();
    }
    updatePagination();
    showPage(1);
}

function showPage(pageNumber) {
    const tableRows = document.querySelectorAll('#ncr-table-body tr[role="row"]');
    const startIndex = (pageNumber - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    
    // Check if Engineering review filter is active
    const engReviewCheckbox = document.getElementById('eng-review-checkbox');
    const engReviewActive = engReviewCheckbox && engReviewCheckbox.checked && currentFilter === 'active';
    
    let visibleRows = Array.from(tableRows).filter(row => {
        // Filter by status
        if (currentFilter && row.getAttribute('data-status') !== currentFilter) {
            return false;
        }
        // If Engineering review filter is active, only include rows that need review
        if (engReviewActive) {
            const needsReview = row.getAttribute('data-needs-eng-review') === 'true';
            if (!needsReview) {
                return false;
            }
        }
        return true; // Include all rows that match the filter, regardless of display style
    });
    
    // Hide all rows first
    tableRows.forEach(row => {
        row.style.display = 'none';
    });
    
    // Show only the rows for the current page
    for (let i = startIndex; i < endIndex && i < visibleRows.length; i++) {
        if (visibleRows[i]) {
            visibleRows[i].style.display = '';
        }
    }
    
    // Re-apply Engineering review filter if active (hide rows that don't need review)
    if (engReviewActive) {
        visibleRows.forEach(row => {
            const needsReview = row.getAttribute('data-needs-eng-review') === 'true';
            if (!needsReview) {
                row.style.setProperty('display', 'none', 'important');
            }
        });
    }
    
    updatePaginationControls(visibleRows.length);
    updatePaginationInfo(visibleRows.length, startIndex, endIndex);
}

function updatePaginationControls(totalVisibleItems) {
    const totalPages = Math.ceil(totalVisibleItems / itemsPerPage);
    const pageNumbersContainer = document.getElementById('page-numbers');
    const prevButton = document.getElementById('prev-page');
    const nextButton = document.getElementById('next-page');
    
    // Update page numbers
    pageNumbersContainer.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.onclick = () => goToPage(i);
        pageNumbersContainer.appendChild(pageBtn);
    }
    
    // Update navigation buttons
    prevButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === totalPages;
}

function updatePaginationInfo(totalItems, startIndex, endIndex) {
    const paginationInfo = document.getElementById('pagination-info');
    const actualEnd = Math.min(endIndex, totalItems);
    paginationInfo.textContent = `Showing ${startIndex + 1}-${actualEnd} of ${totalItems} NCRs`;
}

function goToPage(pageNumber) {
    currentPage = pageNumber;
    showPage(pageNumber);
    announceToScreenReader(`Navigated to page ${pageNumber}`);
}

function changePage(direction) {
    const newPage = currentPage + direction;
    const tableRows = document.querySelectorAll('#ncr-table-body tr[role="row"]');
    
    // Check if Engineering review filter is active
    const engReviewCheckbox = document.getElementById('eng-review-checkbox');
    const engReviewActive = engReviewCheckbox && engReviewCheckbox.checked && currentFilter === 'active';
    
    let visibleRows = Array.from(tableRows).filter(row => {
        // Filter by status
        if (currentFilter && row.getAttribute('data-status') !== currentFilter) {
            return false;
        }
        // If Engineering review filter is active, only include rows that need review
        if (engReviewActive) {
            const needsReview = row.getAttribute('data-needs-eng-review') === 'true';
            if (!needsReview) {
                return false;
            }
        }
        return true; // Include all rows that match the filter, regardless of display style
    });
    const totalPages = Math.ceil(visibleRows.length / itemsPerPage);
    
    if (newPage >= 1 && newPage <= totalPages) {
        goToPage(newPage);
    }
}

function updatePagination() {
    const tableRows = document.querySelectorAll('#ncr-table-body tr[role="row"]');
    
    // Check if Engineering review filter is active
    const engReviewCheckbox = document.getElementById('eng-review-checkbox');
    const engReviewActive = engReviewCheckbox && engReviewCheckbox.checked && currentFilter === 'active';
    
    let visibleRows = Array.from(tableRows).filter(row => {
        // Filter by status
        if (currentFilter && row.getAttribute('data-status') !== currentFilter) {
            return false;
        }
        // If Engineering review filter is active, only include rows that need review
        if (engReviewActive) {
            const needsReview = row.getAttribute('data-needs-eng-review') === 'true';
            if (!needsReview) {
                return false;
            }
        }
        return true; // Include all rows that match the filter, regardless of display style
    });
    
    const totalPages = Math.ceil(visibleRows.length / itemsPerPage);
    
    // Reset to page 1 if current page is beyond available pages
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = 1;
    }
    
    showPage(currentPage);
}

function changeItemsPerPage(newValue) {
    itemsPerPage = parseInt(newValue);
    currentPage = 1; // Reset to first page when changing items per page
    updatePagination();
    announceToScreenReader(`Changed items per page to ${itemsPerPage}`);
}

// Engineering Action NCR List Pagination
let engActionCurrentPage = 1;
let engActionItemsPerPage = 3;

function initializeEngActionPagination() {
    const itemsPerPageSelect = document.getElementById('eng-action-items-per-page');
    if (itemsPerPageSelect) {
        const selectedValue = itemsPerPageSelect.value || '3';
        engActionItemsPerPage = parseInt(selectedValue) || 3;
        itemsPerPageSelect.value = engActionItemsPerPage.toString();
    }
    updateEngActionPagination();
    showEngActionPage(1);
}

function showEngActionPage(pageNumber) {
    const tableRows = document.querySelectorAll('#eng-action-ncr-table-body tr[role="row"]');
    const startIndex = (pageNumber - 1) * engActionItemsPerPage;
    const endIndex = startIndex + engActionItemsPerPage;
    
    tableRows.forEach((row, index) => {
        if (index >= startIndex && index < endIndex) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
    
    engActionCurrentPage = pageNumber;
    updateEngActionPagination();
}

function updateEngActionPagination() {
    const tableRows = document.querySelectorAll('#eng-action-ncr-table-body tr[role="row"]');
    const totalItems = tableRows.length;
    const totalPages = Math.ceil(totalItems / engActionItemsPerPage);
    
    // Reset to page 1 if current page is beyond available pages
    if (engActionCurrentPage > totalPages && totalPages > 0) {
        engActionCurrentPage = 1;
    }
    
    // Update page numbers
    const pageNumbersContainer = document.getElementById('eng-action-page-numbers');
    const prevButton = document.getElementById('eng-action-prev-page');
    const nextButton = document.getElementById('eng-action-next-page');
    const paginationInfo = document.getElementById('eng-action-pagination-info');
    
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-btn ${i === engActionCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToEngActionPage(i);
            pageNumbersContainer.appendChild(pageBtn);
        }
    }
    
    // Update navigation buttons
    if (prevButton) {
        prevButton.disabled = engActionCurrentPage === 1;
    }
    if (nextButton) {
        nextButton.disabled = engActionCurrentPage === totalPages || totalPages === 0;
    }
    
    // Update pagination info
    if (paginationInfo) {
        const startIndex = (engActionCurrentPage - 1) * engActionItemsPerPage;
        const endIndex = Math.min(startIndex + engActionItemsPerPage, totalItems);
        const actualStart = totalItems > 0 ? startIndex + 1 : 0;
        paginationInfo.textContent = `Showing ${actualStart}-${endIndex} of ${totalItems} NCRs`;
    }
}

function goToEngActionPage(pageNumber) {
    showEngActionPage(pageNumber);
    if (window.announceToScreenReader) {
        announceToScreenReader(`Navigated to page ${pageNumber}`);
    }
}

function changeEngActionPage(direction) {
    const tableRows = document.querySelectorAll('#eng-action-ncr-table-body tr[role="row"]');
    const totalItems = tableRows.length;
    const totalPages = Math.ceil(totalItems / engActionItemsPerPage);
    const newPage = engActionCurrentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        goToEngActionPage(newPage);
    }
}

function changeEngActionItemsPerPage(newValue) {
    engActionItemsPerPage = parseInt(newValue);
    engActionCurrentPage = 1; // Reset to first page when changing items per page
    showEngActionPage(1); // Immediately show the first page with new items per page
    if (window.announceToScreenReader) {
        announceToScreenReader(`Changed items per page to ${engActionItemsPerPage}`);
    }
}

// Select NCR function
function selectNCR(ncrNumber, creationDate) {
    // Check if we're already on eg_create.html
    const isOnCreatePage = window.location.pathname.includes('eg_create.html');
    
    if (isOnCreatePage) {
        // On eg_create.html: populate QA Summary and toggle sections
        populateQASummaryFromSelect(ncrNumber, creationDate);
        collapseNCRListSection();
        expandQASummarySection();
    } else {
        // Navigate to eg_create.html with NCR parameters
        window.location.href = `eg_create.html?id=${ncrNumber}&created=${creationDate}`;
    }
}

// Function to populate QA Summary when Select button is clicked in eg_create.html
function populateQASummaryFromSelect(ncrNumber, creationDate) {
    if (typeof getSampleNCRData !== 'function') return;
    const dataMap = getSampleNCRData();
    const data = dataMap[ncrNumber];
    if (!data) return;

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

    // Helper function to format date
    function formatDate(dateString) {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    // Populate QA Summary fields
    const processEl = document.getElementById('qa-summary-process');
    if (processEl && data.processes && data.processes.length > 0) {
        const processNames = data.processes.map(p => getProcessDisplayName(p)).join(', ');
        processEl.textContent = processNames;
    }

    const itemMarkedEl = document.getElementById('qa-summary-item-marked');
    if (itemMarkedEl) {
        itemMarkedEl.textContent = data.itemMarked === 'yes' ? 'Yes' : data.itemMarked === 'no' ? 'No' : '—';
    }

    const supplierEl = document.getElementById('qa-summary-supplier');
    if (supplierEl) {
        supplierEl.textContent = data.supplierName || '—';
    }

    const poEl = document.getElementById('qa-summary-po');
    if (poEl) {
        poEl.textContent = data.poNumber || '—';
    }

    const salesOrderEl = document.getElementById('qa-summary-sales-order');
    if (salesOrderEl) {
        salesOrderEl.textContent = data.salesOrder || '—';
    }

    const qtyReceivedEl = document.getElementById('qa-summary-qty-received');
    if (qtyReceivedEl) {
        qtyReceivedEl.textContent = data.quantityReceived != null ? data.quantityReceived.toString() : '—';
    }

    const qtyDefectiveEl = document.getElementById('qa-summary-qty-defective');
    if (qtyDefectiveEl) {
        qtyDefectiveEl.textContent = data.quantityDefective != null ? data.quantityDefective.toString() : '—';
    }

    const evidenceEl = document.getElementById('qa-summary-evidence');
    if (evidenceEl) {
        evidenceEl.textContent = 'Photos, Test Reports';
    }

    const repNameEl = document.getElementById('qa-summary-rep-name');
    if (repNameEl) {
        repNameEl.textContent = 'John Smith';
    }

    const repDateEl = document.getElementById('qa-summary-rep-date');
    if (repDateEl) {
        repDateEl.textContent = creationDate ? formatDate(creationDate) : '—';
    }

    const itemDescEl = document.getElementById('qa-summary-item-description');
    if (itemDescEl) {
        itemDescEl.textContent = data.itemDescription || '—';
    }

    const defectDescEl = document.getElementById('qa-summary-defect-description');
    if (defectDescEl) {
        defectDescEl.textContent = data.defectDescription || '—';
    }

    // Update NCR number display in header
    const ncrNumberDisplay = document.getElementById('ncr-number-display');
    if (ncrNumberDisplay) {
        ncrNumberDisplay.textContent = ncrNumber;
    }

    // Update NCR number display duplicate (if exists)
    const ncrNumberDisplayDuplicate = document.getElementById('ncr-number-display-duplicate');
    if (ncrNumberDisplayDuplicate) {
        ncrNumberDisplayDuplicate.textContent = ncrNumber;
    }

    // Helper function to format date for header (long format)
    function formatDateLong(dateString) {
        if (!dateString) return '—';
        try {
            const [y, m, d] = dateString.split('-').map(Number);
            const date = new Date(y, (m || 1) - 1, d || 1);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (_) {
            return dateString;
        }
    }

    // Update Creation Date
    const creationDateEl = document.getElementById('ncr-creation-date');
    if (creationDateEl && creationDate) {
        creationDateEl.textContent = formatDateLong(creationDate);
    }

    // Update Opening Date (1 day before Creation Date)
    const openingDateEl = document.getElementById('ncr-opening-date');
    if (openingDateEl && creationDate) {
        try {
            const [y, m, d] = creationDate.split('-').map(Number);
            const createdDate = new Date(y, (m || 1) - 1, d || 1);
            const openingDate = new Date(createdDate);
            openingDate.setDate(openingDate.getDate() - 1);
            openingDateEl.textContent = openingDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (_) {
            openingDateEl.textContent = '—';
        }
    }
}

// Function to collapse NCR list section
function collapseNCRListSection() {
    const content = document.getElementById('ncr-list-content');
    const toggleBtn = document.getElementById('ncr-list-toggle');
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (!isExpanded) return; // Already collapsed

    content.classList.remove('show');
    toggleBtn.setAttribute('aria-label', 'Expand NCR list');
    toggleBtn.setAttribute('aria-expanded', 'false');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
        icon.classList.remove('fa-chevron-up');
        icon.classList.add('fa-chevron-down');
    }
}

// Function to expand QA Summary section
function expandQASummarySection() {
    const content = document.getElementById('qa-summary-content');
    const toggleBtn = document.getElementById('qa-summary-toggle');
    if (!content || !toggleBtn) return;

    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) return; // Already expanded

    content.classList.add('show');
    toggleBtn.setAttribute('aria-label', 'Collapse Quality Inspector Summary section');
    toggleBtn.setAttribute('aria-expanded', 'true');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
        icon.classList.remove('fa-chevron-down');
        icon.classList.add('fa-chevron-up');
    }
}

function clearFilter() {
    filterNCRsByStatus('');
}

// Enhanced NCR filtering functionality
function filterNCRsByStatus(status) {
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
    updatePagination();
    
    // Announce to screen reader
    const message = status ? `Filtered to show ${visibleCount} ${status} NCRs` : `Showing all ${visibleCount} NCRs`;
    announceToScreenReader(message);
}

function clearFilter() {
    currentFilter = '';
    filterNCRsByStatus('');
}

// Table Sorting Functionality
let currentSortColumn = '';
let currentSortDirection = 'asc';

function sortTable(column) {
    const tableBody = document.getElementById('ncr-table-body');
    const rows = Array.from(tableBody.querySelectorAll('tr[role="row"]'));
    
    // Determine sort direction
    if (currentSortColumn === column) {
        currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortDirection = 'asc';
        currentSortColumn = column;
    }
    
    // Update sort indicators
    updateSortIndicators(column, currentSortDirection);
    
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
                
                return currentSortDirection === 'asc' ? 
                    parseInt(aNumeric) - parseInt(bNumeric) : 
                    parseInt(bNumeric) - parseInt(aNumeric);
                    
            case 'supplier-name':
                aValue = a.cells[1].textContent.trim().toLowerCase();
                bValue = b.cells[1].textContent.trim().toLowerCase();
                return currentSortDirection === 'asc' ? 
                    aValue.localeCompare(bValue) : 
                    bValue.localeCompare(aValue);
                    
            case 'created-date':
                aValue = new Date(a.cells[4].textContent.trim());
                bValue = new Date(b.cells[4].textContent.trim());
                return currentSortDirection === 'asc' ? 
                    aValue - bValue : 
                    bValue - aValue;
                    
            default:
                return 0;
        }
    });
    
    // Re-append sorted rows to table
    rows.forEach(row => tableBody.appendChild(row));
    
    // Reapply current filter and pagination
    if (currentFilter) {
        filterNCRsByStatus(currentFilter);
    } else {
        updatePagination();
    }
    
    // Announce to screen reader
    const columnNames = {
        'ncr-number': 'NCR Number',
        'supplier-name': 'Supplier Name',
        'created-date': 'Created Date'
    };
    announceToScreenReader(`Table sorted by ${columnNames[column]} in ${currentSortDirection}ending order`);
}

function updateSortIndicators(activeColumn, direction) {
    // Reset all sort indicators
    const indicators = document.querySelectorAll('.sort-indicator');
    indicators.forEach(indicator => {
        indicator.classList.remove('active');
        const icon = indicator.querySelector('i');
        icon.className = 'fas fa-sort';
    });
    
    // Update active column indicator
    const activeIndicator = document.getElementById(`sort-${activeColumn}`);
    if (activeIndicator) {
        activeIndicator.classList.add('active');
        const icon = activeIndicator.querySelector('i');
        icon.className = direction === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
    }
}

// Add keyboard support for sortable headers
function setupSortableHeaders() {
    const sortableHeaders = document.querySelectorAll('.sortable');
    sortableHeaders.forEach(header => {
        header.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const column = this.onclick.toString().match(/sortTable\('([^']+)'\)/)[1];
                sortTable(column);
            }
        });
    });
}

// Export functions for global access
window.saveDraft = saveDraft;
window.submitNCR = submitNCR;
window.requestApproval = requestApproval;
window.approveNCR = approveNCR;
window.notifyStakeholders = notifyStakeholders;
window.viewDetails = viewDetails;
window.viewNCRDetails = viewNCRDetails;
window.downloadPDF = downloadPDF;
window.filterNCRs = filterNCRs;
window.filterNCRsByStatus = filterNCRsByStatus;
window.clearFilter = clearFilter;
window.exportToExcel = exportToExcel;
window.openCamera = openCamera;
window.openGallery = openGallery;
window.removeEvidence = removeEvidence;
window.closeNotification = closeNotification;
window.markAllNotificationsRead = markAllNotificationsRead;
window.showAllNotifications = showAllNotifications;
window.toggleHelp = toggleHelp;
window.goToPage = goToPage;
window.changePage = changePage;
window.changeItemsPerPage = changeItemsPerPage;
window.sortTable = sortTable;
window.toggleNCRList = toggleNCRList;
window.toggleEvidenceSection = toggleEvidenceSection;
window.toggleSignoffSection = toggleSignoffSection;
window.selectNCR = selectNCR;
window.populateQASummaryFromSelect = populateQASummaryFromSelect;
window.collapseNCRListSection = collapseNCRListSection;
window.expandQASummarySection = expandQASummarySection;
window.initializeEngActionPagination = initializeEngActionPagination;
window.goToEngActionPage = goToEngActionPage;
window.changeEngActionPage = changeEngActionPage;
window.changeEngActionItemsPerPage = changeEngActionItemsPerPage;

// Supplier dropdown management
function getStoredSuppliers() {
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

function storeSuppliers(list) {
    localStorage.setItem('suppliers', JSON.stringify(list));
}

function initializeSupplierDropdown(selectEl) {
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
    addNew.textContent = 'Add new supplier…';
    selectEl.appendChild(addNew);

    // Restore selection if available
    if (previousValue) {
        const has = Array.from(selectEl.options).some(o => o.value === previousValue);
        if (has) selectEl.value = previousValue;
    }

    // Attach change handler via named function for inline onchange in HTML
    selectEl.addEventListener('change', () => handleSupplierChange(selectEl));
}

function addSupplierFromButton() {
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

window.addSupplierFromButton = addSupplierFromButton;

function handleSupplierChange(selectEl) {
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

window.handleSupplierChange = handleSupplierChange;

function highlightAllInvalidFields(form) {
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

function completeQAPortion() {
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

function showCompleteQAConfirm() {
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

function hideCompleteQAConfirm() {
    const modal = document.getElementById('completeQAModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function confirmCompleteQA() {
    // Get NCR number from the page
    const ncrNumberElement = document.getElementById('ncr-number-display') || document.getElementById('ncr-number-display-duplicate');
    const ncrNumber = ncrNumberElement ? ncrNumberElement.textContent.trim() : '';
    
    // Hide the modal
    hideCompleteQAConfirm();
    
    // Store NCR number in sessionStorage to show notification on qa_index.html
    if (ncrNumber && ncrNumber !== '—') {
        sessionStorage.setItem('completedNCRNumber', ncrNumber);
    }
    
    // Navigate to qa_index.html
    location.href = 'qa_index.html';
}

window.completeQAPortion = completeQAPortion;
window.showCompleteQAConfirm = showCompleteQAConfirm;
window.hideCompleteQAConfirm = hideCompleteQAConfirm;
window.confirmCompleteQA = confirmCompleteQA;

// -------- Engineering Manager Form Validation --------
function highlightAllInvalidEngineeringFields(form) {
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

function validateEngineeringForm(form, options = {}) {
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

function completeEngineeringPortion() {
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

function showCompleteEngineeringConfirm() {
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

function hideCompleteEngineeringConfirm() {
    const modal = document.getElementById('completeEngineeringModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function confirmCompleteEngineering() {
    // Get NCR number from the page
    const ncrNumberElement = document.getElementById('ncr-number-display') || document.getElementById('ncr-number-display-duplicate');
    const ncrNumber = ncrNumberElement ? ncrNumberElement.textContent.trim() : '';
    
    // Hide the modal
    hideCompleteEngineeringConfirm();
    
    // Store NCR number in sessionStorage to show notification on eg_index.html
    if (ncrNumber && ncrNumber !== '—') {
        sessionStorage.setItem('completedEngineeringNCRNumber', ncrNumber);
    }
    
    // Navigate to eg_index.html
    location.href = 'eg_index.html';
}

window.completeEngineeringPortion = completeEngineeringPortion;
window.showCompleteEngineeringConfirm = showCompleteEngineeringConfirm;
window.hideCompleteEngineeringConfirm = hideCompleteEngineeringConfirm;
window.confirmCompleteEngineering = confirmCompleteEngineering;

// -------- Edit Page Prefill --------
function getQueryParam(name) {
    const params = new URLSearchParams(location.search);
    return params.get(name);
}

// Utility: reset supplier list to defaults and reload the page
function resetSuppliers() {
    localStorage.removeItem('suppliers');
    location.reload();
}

window.resetSuppliers = resetSuppliers;

// Utility: clear auto-generated NCR number counter (for development/testing)
function resetNCRNumber() {
    localStorage.removeItem('lastNCRNumber');
    try {
        showNotification('Auto-number counter cleared. Next NCR will start from +1.', 'success');
    } catch (_) {}
}

window.resetNCRAutoNumber = resetNCRAutoNumber;

function getSampleNCRData() {
    // Sample dataset to prefill the edit page - matches reports.js data (6 suppliers)
    return {
        '2024-001': {
            ncrNumber: '2024-001',
            supplierName: 'Precision Valves Inc.',
            itemDescription: 'Valve Assembly V-001 (SAP: 12345)',
            defectDescription: 'Surface scratches observed on housing; exceeds spec limit.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10001',
            salesOrder: 'SO-50001',
            quantityReceived: 100,
            quantityDefective: 5
        },
        '2024-002': {
            ncrNumber: '2024-002',
            supplierName: 'Metal Works Corp.',
            itemDescription: 'Pipe Fitting PF-205 (SAP: 67890)',
            defectDescription: 'Thread damage observed on multiple parts.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10002',
            salesOrder: 'SO-50002',
            quantityReceived: 120,
            quantityDefective: 7
        },
        '2024-003': {
            ncrNumber: '2024-003',
            supplierName: 'Gasket Solutions Ltd.',
            itemDescription: 'Gasket G-150 (SAP: 54321)',
            defectDescription: 'Dimensions out of tolerance on inner diameter.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10003',
            salesOrder: 'SO-50003',
            quantityReceived: 250,
            quantityDefective: 12
        },
        '2024-004': {
            ncrNumber: '2024-004',
            supplierName: 'Steel Components Corp.',
            itemDescription: 'Steel Plate SP-200 (SAP: 11111)',
            defectDescription: 'Warping detected after heat treatment.',
            processes: ['wip-production'],
            itemMarked: 'no',
            poNumber: 'PO-10004',
            salesOrder: 'SO-50004',
            quantityReceived: 60,
            quantityDefective: 6
        },
        '2024-005': {
            ncrNumber: '2024-005',
            supplierName: 'Electrical Systems Ltd.',
            itemDescription: 'Control Panel CP-400 (SAP: 33333)',
            defectDescription: 'Wiring mislabeling on terminal block.',
            processes: ['wip-production'],
            itemMarked: 'no',
            poNumber: 'PO-10005',
            salesOrder: 'SO-50005',
            quantityReceived: 25,
            quantityDefective: 2
        },
        '2024-006': {
            ncrNumber: '2024-006',
            supplierName: 'Hydraulic Systems Inc.',
            itemDescription: 'Hydraulic Cylinder HC-500 (SAP: 44444)',
            defectDescription: 'Seal leakage detected during pressure testing.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10006',
            salesOrder: 'SO-50006',
            quantityReceived: 40,
            quantityDefective: 3
        },
        '2024-007': {
            ncrNumber: '2024-007',
            supplierName: 'Precision Valves Inc.',
            itemDescription: 'Valve Assembly V-002 (SAP: 55555)',
            defectDescription: 'Material hardness below specification.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10007',
            salesOrder: 'SO-50007',
            quantityReceived: 150,
            quantityDefective: 8
        },
        '2024-008': {
            ncrNumber: '2024-008',
            supplierName: 'Metal Works Corp.',
            itemDescription: 'Pipe Fitting PF-210 (SAP: 66666)',
            defectDescription: 'Surface finish not meeting requirements.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10008',
            salesOrder: 'SO-50008',
            quantityReceived: 200,
            quantityDefective: 15
        },
        '2024-009': {
            ncrNumber: '2024-009',
            supplierName: 'Gasket Solutions Ltd.',
            itemDescription: 'Gasket G-200 (SAP: 77777)',
            defectDescription: 'Compression set exceeds tolerance limits.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10009',
            salesOrder: 'SO-50009',
            quantityReceived: 300,
            quantityDefective: 18
        },
        '2024-010': {
            ncrNumber: '2024-010',
            supplierName: 'Steel Components Corp.',
            itemDescription: 'Steel Plate SP-300 (SAP: 88888)',
            defectDescription: 'Dimensional variance in thickness.',
            processes: ['wip-production'],
            itemMarked: 'no',
            poNumber: 'PO-10010',
            salesOrder: 'SO-50010',
            quantityReceived: 80,
            quantityDefective: 5
        },
        '2024-011': {
            ncrNumber: '2024-011',
            supplierName: 'Electrical Systems Ltd.',
            itemDescription: 'Control Panel CP-500 (SAP: 99999)',
            defectDescription: 'Component misalignment in assembly.',
            processes: ['wip-production'],
            itemMarked: 'no',
            poNumber: 'PO-10011',
            salesOrder: 'SO-50011',
            quantityReceived: 30,
            quantityDefective: 2
        },
        '2024-012': {
            ncrNumber: '2024-012',
            supplierName: 'Hydraulic Systems Inc.',
            itemDescription: 'Hydraulic Pump HP-600 (SAP: 10101)',
            defectDescription: 'Excessive noise during operation.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10012',
            salesOrder: 'SO-50012',
            quantityReceived: 50,
            quantityDefective: 4
        },
        '2024-013': {
            ncrNumber: '2024-013',
            supplierName: 'Precision Valves Inc.',
            itemDescription: 'Valve Assembly V-003 (SAP: 20202)',
            defectDescription: 'Coating adhesion failure.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10013',
            salesOrder: 'SO-50013',
            quantityReceived: 90,
            quantityDefective: 6
        },
        '2024-014': {
            ncrNumber: '2024-014',
            supplierName: 'Metal Works Corp.',
            itemDescription: 'Pipe Fitting PF-215 (SAP: 30303)',
            defectDescription: 'Corrosion spots detected on surface.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10014',
            salesOrder: 'SO-50014',
            quantityReceived: 180,
            quantityDefective: 12
        },
        '2024-015': {
            ncrNumber: '2024-015',
            supplierName: 'Gasket Solutions Ltd.',
            itemDescription: 'Gasket G-250 (SAP: 40404)',
            defectDescription: 'Material composition variance.',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10015',
            salesOrder: 'SO-50015',
            quantityReceived: 350,
            quantityDefective: 20
        },
        '2024-016': {
            ncrNumber: '2024-016',
            supplierName: 'Steel Components Corp.',
            itemDescription: 'Steel Plate SP-400 (SAP: 50505)',
            defectDescription: '',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10016',
            salesOrder: 'SO-50016',
            quantityReceived: 70,
            quantityDefective: 4
        },
        '2024-017': {
            ncrNumber: '2024-017',
            supplierName: 'Electrical Systems Ltd.',
            itemDescription: 'Control Panel CP-600 (SAP: 60606)',
            defectDescription: '',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10017',
            salesOrder: 'SO-50017',
            quantityReceived: 35,
            quantityDefective: 2
        },
        '2024-018': {
            ncrNumber: '2024-018',
            supplierName: 'Hydraulic Systems Inc.',
            itemDescription: 'Hydraulic Motor HM-700 (SAP: 70707)',
            defectDescription: '',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10018',
            salesOrder: 'SO-50018',
            quantityReceived: 45,
            quantityDefective: 3
        },
        '2024-019': {
            ncrNumber: '2024-019',
            supplierName: 'Precision Valves Inc.',
            itemDescription: 'Valve Assembly V-004 (SAP: 80808)',
            defectDescription: 'Performance test failure.',
            processes: ['wip-production'],
            itemMarked: 'no',
            poNumber: 'PO-10019',
            salesOrder: 'SO-50019',
            quantityReceived: 110,
            quantityDefective: 7
        },
        '2024-020': {
            ncrNumber: '2024-020',
            supplierName: 'Metal Works Corp.',
            itemDescription: 'Pipe Fitting PF-220 (SAP: 90909)',
            defectDescription: '',
            processes: ['supplier-rec-insp'],
            itemMarked: 'yes',
            poNumber: 'PO-10020',
            salesOrder: 'SO-50020',
            quantityReceived: 160,
            quantityDefective: 9
        }
    };
}

function loadNCRForEdit() {
    const id = getQueryParam('id');
    if (!id) return;
    const dataMap = getSampleNCRData();
    const data = dataMap[id];
    if (!data) return;
    const requiresReinspection = getQueryParam('reinspection') === '1';

    // Set NCR number displays
    const headerNcr = document.getElementById('ncr-number-display');
    if (headerNcr) headerNcr.textContent = data.ncrNumber;
    const dupNcr = document.getElementById('ncr-number-display-duplicate');
    if (dupNcr) dupNcr.textContent = data.ncrNumber;

    // Item and defect descriptions
    const itemDesc = document.getElementById('item-description');
    if (itemDesc) itemDesc.value = data.itemDescription || '';
    const defectDesc = document.getElementById('defect-description');
    if (defectDesc) defectDesc.value = requiresReinspection ? '' : (data.defectDescription || '');

    // Supplier select
    const supplierSelect = document.getElementById('supplier-name');
    if (supplierSelect) {
        // Ensure dropdown contains option
        let found = Array.from(supplierSelect.options).some(o => (o.value || o.textContent) === data.supplierName);
        if (!found) {
            const opt = document.createElement('option');
            opt.value = data.supplierName;
            opt.textContent = data.supplierName;
            supplierSelect.insertBefore(opt, supplierSelect.lastElementChild); // before Add new
        }
        supplierSelect.value = data.supplierName;
    }

    // Other details
    const po = document.getElementById('po-number'); if (po) po.value = data.poNumber || '';
    const so = document.getElementById('sales-order'); if (so) so.value = data.salesOrder || '';
    const qtyR = document.getElementById('quantity-received'); if (qtyR) qtyR.value = data.quantityReceived ?? '';
    const qtyD = document.getElementById('quantity-defective'); if (qtyD) qtyD.value = data.quantityDefective ?? '';

    // Processes (radio buttons - only first one will be selected if multiple provided)
    if (Array.isArray(data.processes) && data.processes.length > 0) {
        const firstProcess = data.processes[0];
        const radio = document.getElementById(firstProcess);
        if (radio) radio.checked = true;
    }
    // Item marked radios
    const yes = document.getElementById('nonconforming-yes');
    const no = document.getElementById('nonconforming-no');
    if (data.itemMarked === 'yes' && yes) yes.checked = true;
    if (data.itemMarked === 'no' && no) no.checked = true;

    // Use Created Date provided in query to set QA Date if present
    const created = getQueryParam('created');
    const qaDate = document.getElementById('quality-rep-date');
    if (created && qaDate) {
        qaDate.value = created;
    }

    // Set Creation Date and Opening Date in document header
    const creationDateElement = document.getElementById('ncr-creation-date');
    const openingDateElement = document.getElementById('ncr-opening-date');
    if (created) {
        // Parse the created date (YYYY-MM-DD) as a LOCAL date to avoid timezone shifts
        const parseLocalYMD = (ymd) => {
            try {
                const [y, m, d] = ymd.split('-').map(Number);
                return new Date(y, (m || 1) - 1, d || 1);
            } catch (_) {
                return new Date(created); // fallback
            }
        };
        const createdDate = parseLocalYMD(created);
        const createdFormatted = createdDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Opening date is one day BEFORE the creation date
        const openingDate = new Date(createdDate);
        openingDate.setDate(openingDate.getDate() - 1);
        const openingFormatted = openingDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        if (creationDateElement) {
            creationDateElement.textContent = createdFormatted;
        }
        if (openingDateElement) {
            openingDateElement.textContent = openingFormatted;
        }
    } else if (creationDateElement || openingDateElement) {
        // Fallback to today if no created date in query
        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        if (creationDateElement) {
            creationDateElement.textContent = formattedDate;
        }
        if (openingDateElement) {
            const fallbackOpen = new Date(today);
            fallbackOpen.setDate(fallbackOpen.getDate() - 1);
            openingDateElement.textContent = fallbackOpen.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }
}

// Prefill QA Create page when coming from an existing NCR (e.g., Re-Insp from dashboard)
function prefillCreateFromExistingNCR() {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!id) return;

    const dataMap = getSampleNCRData();
    const data = dataMap[id];
    if (!data) return;

    // Set NCR number displays to match the existing NCR
    const headerNcr = document.getElementById('ncr-number-display');
    if (headerNcr) headerNcr.textContent = data.ncrNumber;
    const dupNcr = document.getElementById('ncr-number-display-duplicate');
    if (dupNcr) dupNcr.textContent = data.ncrNumber;

    // Item and defect descriptions
    const itemDesc = document.getElementById('item-description');
    if (itemDesc) itemDesc.value = data.itemDescription || '';
    const defectDesc = document.getElementById('defect-description');
    if (defectDesc) defectDesc.value = data.defectDescription || '';

    // Supplier select
    const supplierSelect = document.getElementById('supplier-name');
    if (supplierSelect) {
        // Ensure dropdown contains option
        let found = Array.from(supplierSelect.options).some(o => (o.value || o.textContent) === data.supplierName);
        if (!found) {
            const opt = document.createElement('option');
            opt.value = data.supplierName;
            opt.textContent = data.supplierName;
            supplierSelect.insertBefore(opt, supplierSelect.lastElementChild); // before Add new
        }
        supplierSelect.value = data.supplierName;
    }

    // Other details
    const po = document.getElementById('po-number'); if (po) po.value = data.poNumber || '';
    const so = document.getElementById('sales-order'); if (so) so.value = data.salesOrder || '';
    const qtyR = document.getElementById('quantity-received'); if (qtyR) qtyR.value = data.quantityReceived ?? '';
    const qtyD = document.getElementById('quantity-defective'); if (qtyD) qtyD.value = data.quantityDefective ?? '';

    // Processes (radio buttons - only first one will be selected if multiple provided)
    if (Array.isArray(data.processes) && data.processes.length > 0) {
        const firstProcess = data.processes[0];
        const radio = document.getElementById(firstProcess);
        if (radio) radio.checked = true;
    }
    // Item marked radios
    const yes = document.getElementById('nonconforming-yes');
    const no = document.getElementById('nonconforming-no');
    if (data.itemMarked === 'yes' && yes) yes.checked = true;
    if (data.itemMarked === 'no' && no) no.checked = true;

    // Use Created Date provided in query to set QA Date if present
    const created = params.get('created');
    const qaDate = document.getElementById('quality-rep-date');
    if (created && qaDate) {
        qaDate.value = created;
    }
}
