# CrossFire NCR System

A web-based Non-Conformance Report (NCR) management system for tracking and managing quality issues throughout the manufacturing and supply chain process.

## Overview

The CrossFire NCR System is a comprehensive quality management application that enables organizations to document, track, and resolve non-conformance issues. The system supports a multi-stage workflow involving Quality Inspectors, Engineering Managers, and Operations Managers.

## Features

### Role-Based Access
- **Quality Inspector (QA)**: Create and manage initial NCR reports
- **Engineering Manager (EG)**: Review and provide engineering disposition
- **Operations Manager (OP)**: Make final decisions and manage corrective actions

### Core Functionality
- **NCR Creation & Management**: Create, edit, and track non-conformance reports
- **Workflow Tracking**: Monitor NCR status through multiple stages
- **Dashboard Analytics**: Visual statistics and KPIs for each role
- **Reports & Export**: Generate comprehensive PDF reports with all summary data
- **Communications**: Internal messaging and collaboration features
- **Data Visualization**: Charts and graphs for supplier analysis, status tracking, and timeline views

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6 Modules)
- **Libraries**:
  - [Chart.js](https://www.chartjs.org/) v4.4.0 - Data visualization
  - [jsPDF](https://github.com/parallax/jsPDF) v2.5.1 - PDF generation
  - [Font Awesome](https://fontawesome.com/) v6.0.0 - Icons
- **No build tools required** - Uses native ES6 modules

## Project Structure

```
crossfire-ncr-system/
├── components/                    # Shared HTML partials & loader
│   ├── header.html               # Shared header markup
│   ├── nav.html                  # Shared navigation markup
│   └── layout-loader.js          # Fetches and injects partials
├── css/                           # Component-based stylesheets
│   ├── styles.css                # Manifest (@import of all below)
│   ├── variables.css             # CSS custom properties
│   ├── base.css                  # Reset & global styles
│   ├── layout.css                # Header, nav, container
│   ├── cards.css                 # Cards, stats, status badges
│   ├── buttons.css               # Button variants
│   ├── forms.css                 # Forms, validation, evidence upload
│   ├── tables.css                # Tables, sorting, pagination
│   ├── notifications.css         # Notification system
│   ├── reports.css               # Charts, filters, audit trail
│   ├── utilities.css             # Helpers, responsive, accessibility
│   └── login.css                 # Login page-specific
├── scripts/
│   ├── utils/                    # Shared utilities
│   │   ├── format.js             # Date/currency formatting
│   │   ├── dom.js                # Event delegation, DOM helpers
│   │   └── accessibility.js      # Screen reader, skip links
│   ├── components/               # Reusable UI components
│   │   ├── toggle.js             # Universal collapsible sections
│   │   ├── pagination.js         # Reusable Pagination class
│   │   ├── sort.js               # Table sorting & indicators
│   │   ├── notifications.js      # Notification show/close/state
│   │   ├── drag-drop.js          # File upload via drag-and-drop
│   │   └── modal.js              # Modal open/close/escape
│   ├── features/                 # Business logic modules
│   │   ├── ncr-form.js           # Form validation, submission
│   │   ├── ncr-data.js           # Sample data, NCR selection
│   │   ├── communications.js     # Email templates, messaging
│   │   ├── reports-charts.js     # Chart.js initialization
│   │   ├── reports-pdf.js        # PDF report generation
│   │   ├── reports-export.js     # Excel export
│   │   └── reports-log.js        # NCR log table, filters
│   └── pages/                    # Thin page entry points
│       ├── login.js              # Login page init
│       ├── dashboard.js          # Dashboard init (all roles)
│       ├── create.js             # Create/edit init (all roles)
│       ├── communications.js     # Communications init (all roles)
│       └── reports.js            # Reports init (all roles)
├── qa/                            # Quality Inspector pages
├── eg/                            # Engineering Manager pages
├── op/                            # Operations Manager pages
├── assets/logo/                   # Application logos
├── backup_pages/                  # Legacy backup files
└── login.html                     # Entry point
```

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari)
- A local HTTP server (required for ES6 modules)

### Installation

1. Clone or download the repository
2. Start a local web server:
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js
   npx serve .
   ```
3. Navigate to `http://localhost:8000/login.html`

> **Note**: Opening files directly via `file://` will not work because ES6 modules require HTTP serving due to CORS restrictions.

## Usage

### Login
Access the system through the login page. The system supports role-based navigation:
- Quality Inspector → QA dashboard
- Engineering Manager → Engineering dashboard
- Operations Manager → Operations dashboard

### Creating an NCR
1. Navigate to the appropriate "Create" page for your role
2. Fill in the required NCR information
3. Submit the form to create a new NCR

### Generating Reports
1. Navigate to the Reports page
2. Select an NCR from the closed NCRs list
3. Review the populated summary sections
4. Click "Export to PDF" to generate a comprehensive report

### Dashboard Features
- View statistics and KPIs
- Filter NCRs by date, status, supplier, or department
- Analyze trends with interactive charts

## Architecture

### Separation of Concerns
- **View (HTML)**: Pure markup with `data-action` attributes for event binding. Shared header/nav loaded via `components/layout-loader.js`.
- **Style (CSS)**: Component-based files imported via a single manifest (`styles.css`). No inline styles.
- **Functionality (JS)**: ES6 modules organized by responsibility. No inline scripts. No global `window.*` exports.

### Adding a New Page
1. Create the HTML file with `<div id="app-header"></div>` and `<div id="app-nav"></div>` placeholders
2. Add `data-role="qa|eg|op"` to `<body>`
3. Create or reuse a page entry point in `scripts/pages/`
4. Use `data-action="functionName"` for event binding

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Edge
- Safari

## Notes

- This is a client-side application with sample data
- In a production environment, integrate with a backend API for data persistence
- All data is currently stored in browser memory (JavaScript objects)

## License

This project is proprietary software for CrossFire NCR System.

## Support

For issues or questions, please contact the development team.
