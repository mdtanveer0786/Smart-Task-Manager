# TaskFlow Pro - Smart Task Manager

🚀 **A fully responsive, feature-rich task management web application** built with vanilla **HTML, CSS3 (with animations), and JavaScript**. All data persists locally using the browser's LocalStorage.

## ✨ Live Demo & Screenshots
*(You can add a link to your live deployment here, e.g., Netlify or Vercel)*

### 📱 Responsive Design
Works seamlessly on mobile, tablet, and desktop screens.

## 🎯 Features

Your Task Manager is packed with powerful features, implemented across multiple phases:

### ✅ **Core Task Management (Phase 0)**
*   **Full CRUD Operations**: Create, Read, Update, and Delete tasks intuitively.
*   **Visual Task Boards**: Drag-and-drop tasks between three status columns: **To Do**, **In Progress**, and **Completed**.
*   **Rich Task Details**: Each task supports a title, description, category, labels (color-coded), priority levels (High/Medium/Low), and due dates.
*   **Smart Visual Feedback**: Automatic highlighting for overdue tasks and tasks due within 24 hours.
*   **Progress Tracking**: A global progress bar and per-column counters update in real-time.
*   **Theme Toggle**: Switch between light and dark modes with a persistent preference saved in LocalStorage.
*   **Offline-First**: Works completely offline; all data is stored in the user's browser.

### 🔍 **Phase 1: Advanced Search & Intelligence**
*   **Real-time Search**: Instantly filter tasks by typing in the search bar.
*   **Advanced Filter Panel**: Filter tasks by status, priority, category, and due date range (Today, Overdue, This Week, etc.).
*   **Saved Filter Presets**: Save complex filter combinations for one-click access.
*   **Visual Analytics Dashboard**: Get insights with statistics and charts showing completion rates, productivity streaks, and task distribution by priority and category.

### 🔄 **Phase 2: Automation & Advanced Views**
*   **Recurring Tasks**: Set tasks to repeat daily, weekly, monthly, or on custom schedules.
*   **Subtasks & Checklists**: Break down complex tasks into manageable sub-items with independent progress tracking.
*   **Calendar View**: Visualize and manage tasks in a monthly, weekly, or daily calendar layout. Drag tasks directly onto dates to reschedule them.
*   **Enhanced Data Portability**: Export your entire task library to JSON (full backup), CSV (for spreadsheets), or a printable PDF report.

## 🛠️ Technology Stack
*   **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
*   **Styling**: Custom CSS with CSS Grid/Flexbox, CSS Variables for theming, and smooth animations.
*   **Storage**: Browser LocalStorage API for full offline persistence.
*   **Icons**: Font Awesome
*   **Font**: Inter from Google Fonts
*   **No External Dependencies**: No jQuery, React, or other frameworks—pure vanilla JS for optimal performance and learning.

## 📁 Project Structure
```
/task-manager/
├── index.html              # Main application file
├── css/
│   ├── style.css          # Core styles and layout
│   └── components.css     # Component-specific styles (cards, modals, etc.)
├── js/
│   ├── main.js            # Application initialization and core logic
│   ├── storage.js         # LocalStorage wrapper (load/save)
│   ├── tasks.js           # Task data model and business logic
│   ├── ui.js              # DOM rendering and updates
│   ├── dragdrop.js        # Drag-and-drop functionality
│   ├── modal.js           # Modal window management
│   ├── theme.js           # Theme switching logic
│   ├── reminders.js       # Notification scheduler (optional)
│   ├── searchFilter.js    # Search and filter module (Phase 1)
│   ├── analytics.js       # Analytics dashboard (Phase 1)
│   ├── recurring.js       # Recurring tasks logic (Phase 2)
│   ├── subtasks.js        # Subtasks management (Phase 2)
│   ├── calendarView.js    # Calendar rendering (Phase 2)
│   └── exportImport.js    # Data export/import (Phase 2)
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites
You only need a modern web browser (Chrome, Firefox, Edge, Safari).

### Installation & Running
1.  **Clone or Download** the project folder to your computer.
2.  Simply open the `index.html` file in your browser.
3.  That's it! The application will load and be ready to use.

> **No build process, package managers, or servers are required.** It's a pure static web app.

## 📖 How to Use
1.  **Add a Task**: Click the "Add Task" button, fill in the details, and save.
2.  **Organize**: Drag tasks between the **To Do**, **In Progress**, and **Done** columns to update their status.
3.  **Find Tasks**: Use the search bar at the top or open the filter panel (funnel icon) for advanced filtering.
4.  **Analyze**: Click the chart icon to open the Analytics Dashboard and view your productivity insights.
5.  **Plan**: Click the calendar icon to switch to Calendar View for a schedule-based overview.
6.  **Backup**: Use the download icon to export your data as a JSON backup file.

## 🔧 For Developers

This project is an excellent example of a complex application built with fundamental web technologies. The code is organized into modular JavaScript files, each with a single responsibility.

### Key Implementation Highlights:
*   **Modular JavaScript**: Clean separation of concerns (data, UI, logic).
*   **LocalStorage Management**: Efficient serialization and state management.
*   **Drag-and-Drop API**: Native HTML5 implementation for smooth task movement.
*   **CSS Architecture**: Uses custom properties (CSS variables) for easy theming and maintainable styles.
*   **Accessibility**: Built with semantic HTML and ARIA attributes where applicable.

## 📄 License
This project is available for use under the **MIT License**. See the `LICENSE` file (if you create one) for more details.

## 👏 Acknowledgements
*   Icons provided by [Font Awesome](https://fontawesome.com/).
*   Font provided by [Google Fonts](https://fonts.google.com/).
*   Inspired by modern productivity tools and a desire to master vanilla web development.

---

**Built with ❤️ to demonstrate the power of HTML, CSS, and JavaScript.**