// Create/Edit Page Entry Point (shared across QA, EG, OP create.html and edit.html)
import { loadLayout } from '../../components/layout-loader.js';
import { setupNotifications, closeNotification, showAllNotifications, markAllNotificationsRead, showNotification } from '../components/notifications.js';
import { setupAccessibility } from '../utils/accessibility.js';
import { setupDragAndDrop, removeEvidence, openCamera, openGallery } from '../components/drag-drop.js';
import { toggleSection, toggleEvidenceSection, toggleSignoffSection } from '../components/toggle.js';
import { openModal, closeModal, setupModalClose } from '../components/modal.js';
import { delegateEvent } from '../utils/dom.js';
import {
    setupFormValidation, setupProgressTracking,
    saveDraft, submitNCR,
    completeQAPortion, showCompleteQAConfirm, hideCompleteQAConfirm, confirmCompleteQA,
    completeEngineeringPortion, showCompleteEngineeringConfirm, hideCompleteEngineeringConfirm, confirmCompleteEngineering,
    initializeSupplierDropdown, addSupplierFromButton, handleSupplierChange,
    validateNCRForm, highlightAllInvalidFields
} from '../features/ncr-form.js';
import { generateNCRNumber, loadNCRForEdit, prefillCreateFromExistingNCR, selectNCR, populateQASummaryFromSelect } from '../features/ncr-data.js';
import { getRoleFromPage } from '../utils/roles.js';

const { roleKey: role, config } = getRoleFromPage();
const isEdit = location.pathname.includes('edit.html');

document.addEventListener('DOMContentLoaded', async () => {
    // Load shared header/nav
    await loadLayout({
        ...config,
        activePage: 'create.html',
        logoPath: '../assets/logo/crossfire-logo.PNG',
        basePath: '../'
    });

    // Initialize core systems
    setupAccessibility();
    setupNotifications();
    setupDragAndDrop();
    setupFormValidation();
    setupProgressTracking();

    // Auto-fill sign-off fields
    const qualityRepName = document.getElementById('quality-rep-name');
    const qualityRepDate = document.getElementById('quality-rep-date');
    if (qualityRepName) {
        qualityRepName.value = 'John Smith';
        qualityRepName.setAttribute('readonly', 'true');
    }
    if (qualityRepDate) {
        const today = new Date();
        qualityRepDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        qualityRepDate.setAttribute('readonly', 'true');
    }

    const engManagerName = document.getElementById('eng-manager-name');
    const engManagerDate = document.getElementById('eng-manager-date');
    if (engManagerName) {
        engManagerName.value = 'Alex Smith';
        engManagerName.setAttribute('readonly', 'true');
    }
    if (engManagerDate) {
        const today = new Date();
        engManagerDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        engManagerDate.setAttribute('readonly', 'true');
    }

    // Set creation/opening dates in document header
    const creationDateElement = document.getElementById('ncr-creation-date');
    const openingDateElement = document.getElementById('ncr-opening-date');
    if (creationDateElement || openingDateElement) {
        const params = new URLSearchParams(location.search);
        const createdParam = params.get('created');
        const hasExistingId = !!params.get('id');

        if (createdParam && hasExistingId) {
            try {
                const [y, m, d] = createdParam.split('-').map(Number);
                const createdDate = new Date(y, (m || 1) - 1, d || 1);
                const createdFormatted = createdDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                const openingDate = new Date(createdDate);
                openingDate.setDate(openingDate.getDate() - 1);
                const openingFormatted = openingDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                if (creationDateElement) creationDateElement.textContent = createdFormatted;
                if (openingDateElement) openingDateElement.textContent = openingFormatted;
            } catch (_) {
                const formattedDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                if (creationDateElement) creationDateElement.textContent = formattedDate;
                if (openingDateElement) openingDateElement.textContent = formattedDate;
            }
        } else {
            const formattedDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            if (creationDateElement) creationDateElement.textContent = formattedDate;
            if (openingDateElement) openingDateElement.textContent = formattedDate;
        }
    }

    // Initialize supplier dropdown
    const supplierSelect = document.getElementById('supplier-name');
    if (supplierSelect && supplierSelect.tagName === 'SELECT') {
        initializeSupplierDropdown(supplierSelect);
    }

    // Generate NCR number or prefill/load
    if (!isEdit) {
        const params = new URLSearchParams(location.search);
        if (!params.get('id')) {
            generateNCRNumber();
        }
        prefillCreateFromExistingNCR();
    } else {
        loadNCRForEdit();
    }

    // Setup confirmation modals
    setupModalClose('completeQAModal');
    setupModalClose('completeEngineeringModal');

    // Delegated click handlers
    delegateEvent(document.body, 'click', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        const handlers = {
            saveDraft,
            submitNCR: () => submitNCR(target.dataset.ncrId),
            completeQAPortion,
            showCompleteQAConfirm,
            hideCompleteQAConfirm,
            confirmCompleteQA,
            completeEngineeringPortion,
            showCompleteEngineeringConfirm,
            hideCompleteEngineeringConfirm,
            confirmCompleteEngineering,
            addSupplierFromButton,
            toggleEvidenceSection,
            toggleSignoffSection,
            removeEvidence: () => removeEvidence(target),
            openCamera,
            openGallery,
            showAllNotifications,
            markAllNotificationsRead,
            closeNotification: () => closeNotification(target.dataset.notificationId),
            showNotification: () => showNotification(target.dataset.message, target.dataset.type),
        };
        if (handlers[action]) handlers[action]();
    });

    // Delegated change handlers
    delegateEvent(document.body, 'change', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        if (action === 'handleSupplierChange') {
            handleSupplierChange(target);
        }
    });
});
