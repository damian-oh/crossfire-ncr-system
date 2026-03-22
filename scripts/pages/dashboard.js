// Dashboard Page Entry Point (shared across QA, EG, OP)
import { loadLayout } from '../../components/layout-loader.js';
import { Pagination } from '../components/pagination.js';
import { setupSortableHeaders, sortTable, updateSortIndicators } from '../components/sort.js';
import { setupNotifications, closeNotification, showAllNotifications, markAllNotificationsRead, showNotification } from '../components/notifications.js';
import { setupAccessibility } from '../utils/accessibility.js';
import { delegateEvent } from '../utils/dom.js';
import { toggleSection, toggleNCRList } from '../components/toggle.js';
import { filterNCRsByStatus, clearFilter, filterNCRs, exportToExcel, saveDraft, submitNCR, requestApproval, approveNCR, notifyStakeholders, viewDetails, viewNCRDetails, downloadPDF } from '../features/ncr-form.js';
import { selectNCR } from '../features/ncr-data.js';
import { getRoleFromPage } from '../utils/roles.js';

const { config } = getRoleFromPage();

// Sort state
let currentSortColumn = null;
let currentSortDirection = 'asc';

document.addEventListener('DOMContentLoaded', async () => {
    // Load shared header/nav
    await loadLayout({
        ...config,
        activePage: 'index.html',
        logoPath: '../assets/logo/crossfire-logo.PNG',
        basePath: '../'
    });

    // Initialize core systems
    setupAccessibility();
    setupNotifications();

    // Initialize dashboard table pagination if present
    if (document.getElementById('ncr-table-body')) {
        const pager = new Pagination({
            tableBodyId: 'ncr-table-body',
            paginationInfoId: 'pagination-info',
            pageNumbersContainerId: 'page-numbers',
            prevButtonId: 'prev-btn',
            nextButtonId: 'next-btn',
            itemsPerPageSelectId: 'items-per-page',
            defaultPerPage: 10
        });
        pager.init();

        // Expose pagination methods for data-action handlers
        window._dashboardPager = pager;
    }

    // Initialize Engineering Action pagination if present
    if (document.getElementById('eng-action-ncr-table-body')) {
        const engPager = new Pagination({
            tableBodyId: 'eng-action-ncr-table-body',
            paginationInfoId: 'eng-action-pagination-info',
            pageNumbersContainerId: 'eng-action-page-numbers',
            prevButtonId: 'eng-action-prev-btn',
            nextButtonId: 'eng-action-next-btn',
            itemsPerPageSelectId: 'eng-action-items-per-page',
            defaultPerPage: 5
        });
        engPager.init();
        window._engActionPager = engPager;
    }

    // Setup sortable table headers
    if (document.querySelector('.sortable')) {
        setupSortableHeaders(document, (column) => {
            const result = sortTable('ncr-table-body', column, { currentSortColumn, currentSortDirection });
            currentSortColumn = result.currentSortColumn;
            currentSortDirection = result.currentSortDirection;
            updateSortIndicators(document, currentSortColumn, currentSortDirection);
        });
    }

    // Delegated event handling for data-action buttons
    delegateEvent(document.body, 'click', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        const handlers = {
            saveDraft,
            submitNCR: () => submitNCR(target.dataset.ncrId),
            requestApproval,
            approveNCR,
            notifyStakeholders: () => notifyStakeholders(target.dataset.ncrId),
            viewDetails: () => viewDetails(target.dataset.ncrId),
            viewNCRDetails: () => viewNCRDetails(target.dataset.ncrId),
            downloadPDF: () => downloadPDF(target.dataset.ncrId),
            filterNCRs,
            clearFilter,
            exportToExcel,
            toggleNCRList,
            showAllNotifications,
            markAllNotificationsRead,
            closeNotification: () => closeNotification(target.dataset.notificationId),
            selectNCR: () => selectNCR(target.dataset.ncrNumber, target.dataset.creationDate),
            showNotification: () => showNotification(target.dataset.message, target.dataset.type),
            goToPage: () => window._dashboardPager?.goToPage(parseInt(target.dataset.page)),
            changePage: () => window._dashboardPager?.changePage(parseInt(target.dataset.direction)),
        };
        if (handlers[action]) handlers[action]();
    });

    // Delegated change handlers
    delegateEvent(document.body, 'change', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        if (action === 'changeItemsPerPage') {
            window._dashboardPager?.changeItemsPerPage(parseInt(target.value));
        } else if (action === 'filterNCRsByStatus') {
            filterNCRsByStatus(target.value);
        } else if (action === 'changeEngActionItemsPerPage') {
            window._engActionPager?.changeItemsPerPage(parseInt(target.value));
        }
    });
});
