// Reports Page Entry Point (shared across QA, EG, OP)
import { loadLayout } from '../../components/layout-loader.js';
import { setupNotifications, closeNotification, showAllNotifications, markAllNotificationsRead, showNotification } from '../components/notifications.js';
import { setupAccessibility } from '../utils/accessibility.js';
import { delegateEvent } from '../utils/dom.js';
import { toggleLogSection, toggleDashboardSection, toggleReportGenerationSection, toggleQAReportSummarySection, toggleEngineeringReportSummarySection, toggleOperationsReportSummarySection } from '../components/toggle.js';
import { initializeReportsPage, applyFilters, clearFilters, refreshDashboard } from '../features/reports-charts.js';
import { applyLogFilters, clearLogFilters, searchNCRs, sortReportsTable, showSelectNCRModal, closeSelectNCRModal, filterNCRList, handleNCRSearchKeydown, changeNCRPage, changeLogPage, goToLogPage, changeLogItemsPerPage, selectNCRForReport, viewNCRDetails, loadAuditTrail } from '../features/reports-log.js';
import { generatePDFReport } from '../features/reports-pdf.js';
import { exportAllToExcel, exportAllToPDF, exportTableToExcel, generateExcelReport } from '../features/reports-export.js';
import { getRoleFromPage } from '../utils/roles.js';

const { config } = getRoleFromPage();

document.addEventListener('DOMContentLoaded', async () => {
    // Load shared header/nav
    await loadLayout({
        ...config,
        activePage: 'reports.html',
        logoPath: '../assets/logo/crossfire-logo.PNG',
        basePath: '../'
    });

    // Initialize core systems
    setupAccessibility();
    setupNotifications();

    // Initialize reports-specific functionality
    initializeReportsPage();

    // Delegated click handlers
    delegateEvent(document.body, 'click', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        const handlers = {
            applyFilters,
            clearFilters,
            applyLogFilters,
            clearLogFilters,
            refreshDashboard,
            generatePDFReport,
            generateExcelReport,
            exportAllToExcel,
            exportAllToPDF,
            exportTableToExcel,
            toggleLogSection,
            toggleDashboardSection,
            toggleReportGenerationSection,
            toggleQAReportSummarySection,
            toggleEngineeringReportSummarySection,
            toggleOperationsReportSummarySection,
            showSelectNCRModal,
            closeSelectNCRModal: () => closeSelectNCRModal(e),
            viewNCRDetails: () => viewNCRDetails(target.dataset.ncrNumber),
            loadAuditTrail,
            selectNCRForReport: () => selectNCRForReport(target.dataset.ncrNumber),
            showAllNotifications,
            markAllNotificationsRead,
            closeNotification: () => closeNotification(target.dataset.notificationId),
            showNotification: () => showNotification(target.dataset.message, target.dataset.type),
            sortReportsTable: () => sortReportsTable(target.dataset.column),
            changeLogPage: () => changeLogPage(parseInt(target.dataset.direction)),
            goToLogPage: () => goToLogPage(parseInt(target.dataset.page)),
            changeNCRPage: () => changeNCRPage(parseInt(target.dataset.direction)),
        };
        if (handlers[action]) handlers[action]();
    });

    // Delegated change handlers
    delegateEvent(document.body, 'change', '[data-action]', (e, target) => {
        const action = target.dataset.action;
        if (action === 'changeLogItemsPerPage') {
            changeLogItemsPerPage(parseInt(target.value));
        }
    });

    // Delegated input/keydown for search
    delegateEvent(document.body, 'input', '[data-action="searchNCRs"]', () => {
        searchNCRs();
    });

    delegateEvent(document.body, 'keydown', '[data-action="handleNCRSearchKeydown"]', (e) => {
        handleNCRSearchKeydown(e);
    });

    delegateEvent(document.body, 'input', '[data-action="filterNCRList"]', () => {
        filterNCRList();
    });
});
