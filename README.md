# CrossFire NCR System

A web-based Non-Conformance Report (NCR) management system for tracking and managing quality issues throughout the manufacturing and supply chain process. (Project folder: ByteForce-website.)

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

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Libraries**:
  - [Chart.js](https://www.chartjs.org/) v4.4.0 - Data visualization
  - [jsPDF](https://github.com/parallax/jsPDF) v2.5.1 - PDF generation
  - [Font Awesome](https://fontawesome.com/) v6.0.0 - Icons

## Project Structure

```
ByteForce-website/
├── assets/
│   ├── logo/              # Application logos
│   └── git-management/    # Git-related files
├── backup_pages/          # Backup HTML files
├── css/
│   └── styles.css         # Main stylesheet
├── scripts/
│   ├── main.js           # Core application logic
│   └── reports.js        # Reports and analytics functionality
├── qa/                    # Quality Inspector pages
│   ├── index.html        # Dashboard
│   ├── create.html       # Create NCR
│   ├── edit.html         # Edit NCR
│   ├── reports.html      # Reports
│   └── communications.html # Communications
├── eg/                    # Engineering Manager pages
│   ├── index.html        # Dashboard
│   ├── create.html       # Engineering Actions
│   ├── edit.html         # Edit NCR
│   ├── reports.html      # Reports
│   └── communications.html # Communications
├── op/                    # Operations Manager pages
│   ├── index.html        # Dashboard
│   ├── create.html       # Operations Actions
│   ├── edit.html         # Edit NCR
│   ├── reports.html      # Reports
│   └── communications.html # Communications
└── login.html            # Authentication page (entry point)
```

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari)
- A local web server (optional, for development)

### Installation

1. Clone or download the repository
2. Open `login.html` in a web browser
3. Or, for development, use a local web server:
   ```bash
   # Using Python (serves on port 8000)
   python -m http.server 8000
   
   # Using Node.js (serves on port 8080 by default)
   npx http-server
   ```
4. Navigate to `http://localhost:8000/login.html` (Python) or `http://localhost:8080/login.html` (Node.js)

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
- Export to Excel (UI placeholder; file generation not yet implemented)

## Key Pages

- **login.html**: System entry point
- **qa/index.html**: Quality Inspector dashboard
- **eg/index.html**: Engineering Manager dashboard
- **op/index.html**: Operations Manager dashboard
- **qa/create.html, eg/create.html, op/create.html**: NCR creation/action forms
- **qa/edit.html, eg/edit.html, op/edit.html**: NCR editing forms
- **qa/reports.html, eg/reports.html, op/reports.html**: Reporting and analytics
- **qa/communications.html, eg/communications.html, op/communications.html**: Communication hub

## PDF Export

The system includes comprehensive PDF export functionality:
- Exports all summary data from Quality Inspector, Engineering Manager, and Operations Manager sections
- Automatically formats and structures the report
- Downloads to the user's default Downloads folder
- Includes NCR number and timestamp in filename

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
