import { showNotification } from '../components/notifications.js';

export function generatePDFReport() {
    // Check if jsPDF is available
    if (typeof window.jspdf === 'undefined') {
        showNotification('PDF library not loaded. Please refresh the page.', 'error');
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
        showNotification('Please select an NCR first before generating the PDF report.', 'error');
        }
        return;
    }

    showNotification(`Generating ${reportTypeLabel} PDF report...`, 'info');

    try {
        // Generate PDF (no logo needed)
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

            // Helper function to get text content from element
            function getTextContent(elementId) {
                const el = document.getElementById(elementId);
                return el ? el.textContent.trim() : '\u2014';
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

                // Draw rounded rectangle - this will be drawn after content, so we need to ensure content stays on top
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
            if (originalRev !== '\u2014' || updatedRev !== '\u2014') {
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

        showNotification(`${reportTypeLabel} PDF report generated and downloaded successfully!`, 'success');
        }
    } catch (error) {
        console.error('Error generating PDF:', error);
        showNotification('Error generating PDF report. Please try again.', 'error');
        }
    }
}
