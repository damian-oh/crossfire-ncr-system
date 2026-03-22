import { toggleSection, collapseSection, expandSection } from '../components/toggle.js';
import { showNotification } from '../components/notifications.js';
import { getQueryParam } from '../utils/dom.js';

// Sample NCR data - 6 suppliers, dates Jan-Dec 2024, 25 total (10 active, 7 closed, 3 reinspection, 5 closing-requested)
export const sampleNCRData = [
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

export function getSampleNCRData() {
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

export function getDetailedNCRData(ncrNumber) {
    const dataMap = getSampleNCRData();
    return dataMap[ncrNumber] || null;
}

// Helper function to map process codes to display names
export function getProcessDisplayName(processCode) {
    const processMap = {
        'supplier-rec-insp': 'Supplier Receiving Inspection',
        'wip-production': 'WIP Production',
        'final-insp': 'Final Inspection',
        'customer-complaint': 'Customer Complaint'
    };
    return processMap[processCode] || processCode;
}

export function getClosedNCRs() {
    return sampleNCRData.filter(ncr => ncr.status === 'closed');
}

export function generateNCRNumber() {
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

export function selectNCR(ncrNumber, creationDate) {
    // Check if we're already on eg_create.html
    const isOnCreatePage = window.location.pathname.includes('eg_create.html');

    if (isOnCreatePage) {
        // On eg_create.html: populate QA Summary and toggle sections
        populateQASummaryFromSelect(ncrNumber, creationDate);
        collapseSection('ncr-list-content', 'ncr-list-toggle', 'Expand NCR list');
        expandSection('qa-summary-content', 'qa-summary-toggle', 'Collapse Quality Inspector Summary section');
    } else {
        // Navigate to eg_create.html with NCR parameters
        window.location.href = `eg_create.html?id=${ncrNumber}&created=${creationDate}`;
    }
}

// Function to populate QA Summary when Select button is clicked in eg_create.html
export function populateQASummaryFromSelect(ncrNumber, creationDate) {
    const dataMap = getSampleNCRData();
    const data = dataMap[ncrNumber];
    if (!data) return;

    // Helper function to format date
    function formatDate(dateString) {
        if (!dateString) return '\u2014';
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
        itemMarkedEl.textContent = data.itemMarked === 'yes' ? 'Yes' : data.itemMarked === 'no' ? 'No' : '\u2014';
    }

    const supplierEl = document.getElementById('qa-summary-supplier');
    if (supplierEl) {
        supplierEl.textContent = data.supplierName || '\u2014';
    }

    const poEl = document.getElementById('qa-summary-po');
    if (poEl) {
        poEl.textContent = data.poNumber || '\u2014';
    }

    const salesOrderEl = document.getElementById('qa-summary-sales-order');
    if (salesOrderEl) {
        salesOrderEl.textContent = data.salesOrder || '\u2014';
    }

    const qtyReceivedEl = document.getElementById('qa-summary-qty-received');
    if (qtyReceivedEl) {
        qtyReceivedEl.textContent = data.quantityReceived != null ? data.quantityReceived.toString() : '\u2014';
    }

    const qtyDefectiveEl = document.getElementById('qa-summary-qty-defective');
    if (qtyDefectiveEl) {
        qtyDefectiveEl.textContent = data.quantityDefective != null ? data.quantityDefective.toString() : '\u2014';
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
        repDateEl.textContent = creationDate ? formatDate(creationDate) : '\u2014';
    }

    const itemDescEl = document.getElementById('qa-summary-item-description');
    if (itemDescEl) {
        itemDescEl.textContent = data.itemDescription || '\u2014';
    }

    const defectDescEl = document.getElementById('qa-summary-defect-description');
    if (defectDescEl) {
        defectDescEl.textContent = data.defectDescription || '\u2014';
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
        if (!dateString) return '\u2014';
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
            openingDateEl.textContent = '\u2014';
        }
    }
}

export function loadNCRForEdit() {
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
export function prefillCreateFromExistingNCR() {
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
