# AO3 History Explorer

Search your Archive of Our Own reading history, compare counts and find your way back to a work. Built by [Zara](https://github.com/Zara-1052).

[Open the web app](https://ao3-history.zalibhai.com/) · [Get AO3 History Exporter](https://github.com/Zara-1052/AO3-History-Exporter) · [Firefox add-on](https://addons.mozilla.org/en-US/firefox/addon/ao3-history-exporter/)

![History table in light mode with synthetic example works](docs/history-table.png)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [System Requirements](#system-requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Technical Details](#technical-details)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## Overview

AO3 History Explorer allows you to:

- Analyze your AO3 reading history with detailed statistics
- Filter and sort your reading history in ways not possible on AO3 itself
- Visualize your reading patterns with charts and graphs
- Export your history in multiple formats (JSON, CSV, Excel)

The application consists of two components:
1. A browser extension that exports your AO3 reading history data
2. This web application that processes, displays, and analyzes that data

**For privacy, use Download JSON and open the file here.** Explorer reads that file in your browser. Only your theme and column layout are saved locally. The exporter's older direct link puts the history in the URL query, which reaches the web host before Explorer can remove it from the address bar. Long URLs may fail to load.

## Features

### Data Import
- Direct JSON file upload for previously exported data
- URL parameter support for extension integration

### Interactive Data Table
- Sort by any column. Keep the work title in view while you scroll.
- Search titles, authors, fandoms, tags and series.
- Pick from 22 columns. Add kudos, relationships, tags, language and other details, or hide fields you rarely use.
- Set date and numeric ranges, search within a column, include or exclude exact values and require several tags.
- Open works, authors, series and tags on AO3. Copy a work link from the pinned title column.

### Statistics & Visualizations
- Summary statistics:
  - Total works read
  - Total words across available works
  - Average word count
  - Most visited work
  - Top authors
  - Top fandoms
- Visual charts:
  - Fandom distribution
  - Word count distribution
  - Rating distribution
  - Category distribution (M/M, F/F, etc.)

### Export Options
- Export to Excel (.xlsx)
- Export to CSV
- Export to JSON

### User Experience
- Dark/light mode toggle
- Responsive design
- Keyboard-accessible sorting and filter dialogs
- Adjustable page sizes of 10, 20, 50 or 100 entries

## System Requirements

- Modern web browser (Chrome, Firefox, Edge, Safari)
- For extension users: Chrome or Firefox with the AO3-History-Exporter extension installed

## Installation

### Web Application Setup (for developers)

```bash
# Clone the repository
git clone https://github.com/Zara-1052/AO3-History-Explorer.git
cd AO3-History-Explorer

# Install dependencies
npm ci

# Start development server
npm run dev

# Run the filter and sorting tests with Node.js 24
npm test

# Build for production
npm run build
```

### Browser Extension Setup

Visit the [AO3-History-Exporter](https://github.com/Zara-1052/AO3-History-Exporter) repository for installation instructions.

## Usage

### Load your history

Open your History page on AO3 with the [exporter](https://github.com/Zara-1052/AO3-History-Exporter#usage) installed. Select **Export Reading History**, then **Download JSON**. Drop that file onto Explorer or choose **Choose JSON file**. Reloading the page clears the loaded history and your filters.

### Find a work

Select **Columns** to show, hide or move columns. The title stays pinned. Fandoms appear under the title until you add a separate Fandoms column. **Restore defaults** brings back the original eight columns.

Select a heading to sort, or its funnel to filter. **Filters** also lists hidden columns. Pick a fandom, then choose a **Rating**, a **Category** such as F/F or Gen, or a specific pairing under **Relationships**. Each checklist reflects the other filters and search text. Previously selected values stay available so you can remove them.

Enable **Kudos** once in **Columns**. Click its heading to see the most kudosed matches first. Numeric columns start highest first and a second click reverses the order.

- Different columns must all match. Within a column, including several values matches any of them unless you select **Require every included value**. An excluded value always rules out a work.
- **Search values** narrows the checklist. **Text filters** tests the actual contents of the column, ignoring case. Numeric and date limits include both endpoints. Unknown dates do not match a range.
- A filter stays active when you hide its column. Select its name above the table to edit it, or use **Clear all** to clear the search and every filter.
- Select a title to open AO3 in another tab. Use the copy icon beside it to copy its link. If the browser blocks clipboard access, use the link's context menu.

### Read counts and export results

The totals above the table cover every matching page. Deleted entries remain in the history and downloads but are excluded from statistics and charts. Words count once per available entry, even after multiple visits. Author counts use the exported display name. A work can contribute to more than one fandom or category.

Statistics and Visualizations open on **All works** when you leave the table. Select **Matching works** to summarize the filtered results. That choice carries between the two summary tabs until you return to the table. Your filters and sort stay in place. Use links in rankings and below the fandom chart to open AO3. Missing links appear as plain text.

**Export** lets you choose matching entries across all pages or the complete history. Column settings only affect the table. JSON retains the nested record structure, Excel includes expanded metadata and CSV keeps the original shorter field list.

## Technical Details

AO3 History Explorer is built with modern web technologies:

- **Frontend Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Build Tool**: Vite
- **Charts**: Chart.js with react-chartjs-2
- **Table**: Native HTML with sticky headings, a pinned title and bounded pagination
- **Export Functionality**: xlsx, file-saver

Chart.js loads when you open Visualizations. Spreadsheet code loads only for Excel downloads.

## Project Structure

```
ao3-history-explorer/
├── src/
│   ├── components/
│   │   ├── common/             # Reusable UI components
│   │   ├── DataImport/         # File and URL import components
│   │   ├── DataTable/          # Table view and filtering
│   │   ├── Layout/             # App layout components
│   │   ├── Navigation/         # Navigation components
│   │   ├── Stats/              # Statistics components
│   │   ├── Visualization/      # Chart components
│   │   └── ExportSection/      # Export functionality
│   ├── context/
│   │   ├── DataContext.tsx     # Main data state management
│   │   └── ThemeContext.tsx    # Theme (dark/light) management
│   ├── types/
│   │   └── AO3Types.ts         # TypeScript type definitions
│   ├── utils/
│   │   ├── columns.ts          # Column definitions, filtering and sorting
│   │   ├── dataProcessing.ts   # Validation, statistics and charts
│   │   └── exportUtils.ts      # Export functionality
│   ├── App.tsx                 # Main application component
│   └── main.tsx                # Application entry point
└── package.json
```

### Key Components

- **URLImport**: Processes data passed via URL from the browser extension
- **FileUpload**: Handles direct JSON file uploads
- **FilterPanel**: Manages all filtering options
- **WorksTable**: Displays the reading history with sorting and pagination
- **StatisticsPanel**: Shows summary statistics and analysis
- **ChartPanel**: Displays various visualizations of the data
- **ExportButtons**: Provides export functionality in different formats

### Data Flow

1. Data is imported via URL parameter or file upload
2. The DataContext manages the application state
3. Filtering and sorting run once per change in memory
4. The table pages the sorted results. Summaries use the selected scope
5. Export functions format and download the data in the chosen format

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Guidelines

- Keep privacy in mind - all data processing should happen client-side
- Maintain performance with large datasets (some users have 6000+ works)
- Follow the existing code style and patterns
- Add tests for new functionality
- Update documentation as needed

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Archive of Our Own (AO3)](https://archiveofourown.org/)

---

_Note: AO3 History Explorer is not affiliated with or endorsed by Archive of Our Own or the Organization for Transformative Works._
