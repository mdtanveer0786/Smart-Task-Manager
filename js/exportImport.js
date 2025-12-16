// Enhanced Export/Import Module
const ExportImport = (() => {
    const exportFormats = {
        JSON: 'json',
        CSV: 'csv',
        PDF: 'pdf',
        MARKDOWN: 'md',
        EXCEL: 'xlsx'
    };
    
    const elements = {
        exportBtn: document.getElementById('exportBtn'),
        importBtn: document.getElementById('importBtn'),
        exportModal: document.getElementById('exportModal'),
        importModal: document.getElementById('importModal'),
        exportFormat: document.getElementById('exportFormat'),
        exportInclude: document.getElementById('exportInclude'),
        exportStartDate: document.getElementById('exportStartDate'),
        exportEndDate: document.getElementById('exportEndDate'),
        startExport: document.getElementById('startExport'),
        cancelExport: document.getElementById('cancelExport'),
        importFile: document.getElementById('importFile'),
        importFormat: document.getElementById('importFormat'),
        startImport: document.getElementById('startImport'),
        cancelImport: document.getElementById('cancelImport'),
        backupToggle: document.getElementById('backupToggle'),
        backupFrequency: document.getElementById('backupFrequency'),
        cloudSyncToggle: document.getElementById('cloudSyncToggle')
    };
    
    const init = () => {
        setupEventListeners();
        setupAutoBackup();
        checkForBackups();
    };
    
    const setupEventListeners = () => {
        // Export button
        elements.exportBtn?.addEventListener('click', () => {
            elements.exportModal.classList.remove('hidden');
            populateExportOptions();
        });
        
        // Import button
        elements.importBtn?.addEventListener('click', () => {
            elements.importModal.classList.remove('hidden');
        });
        
        // Start export
        elements.startExport?.addEventListener('click', startExportProcess);
        
        // Cancel export
        elements.cancelExport?.addEventListener('click', () => {
            elements.exportModal.classList.add('hidden');
        });
        
        // Start import
        elements.startImport?.addEventListener('click', startImportProcess);
        
        // Cancel import
        elements.cancelImport?.addEventListener('click', () => {
            elements.importModal.classList.add('hidden');
        });
        
        // Auto-backup toggle
        elements.backupToggle?.addEventListener('change', toggleAutoBackup);
        
        // Cloud sync toggle
        elements.cloudSyncToggle?.addEventListener('change', toggleCloudSync);
        
        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });
    };
    
    const populateExportOptions = () => {
        const tasks = TaskManager.getAllTasks();
        
        // Set date range to last 30 days by default
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        
        elements.exportStartDate.value = startDate.toISOString().split('T')[0];
        elements.exportEndDate.value = endDate.toISOString().split('T')[0];
        
        // Update task count
        const taskCount = document.getElementById('exportTaskCount');
        if (taskCount) {
            taskCount.textContent = tasks.length;
        }
    };
    
    const startExportProcess = () => {
        const format = elements.exportFormat.value;
        const include = Array.from(elements.exportInclude.selectedOptions)
            .map(option => option.value);
        const startDate = elements.exportStartDate.value;
        const endDate = elements.exportEndDate.value;
        
        // Get filtered tasks based on date range
        let tasks = TaskManager.getAllTasks();
        
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            
            tasks = tasks.filter(task => {
                const taskDate = new Date(task.createdAt);
                return taskDate >= start && taskDate <= end;
            });
        }
        
        // Filter based on include options
        if (!include.includes('completed')) {
            tasks = tasks.filter(task => task.status !== 'done');
        }
        if (!include.includes('deleted')) {
            // Currently no soft delete, but placeholder for future
        }
        
        switch(format) {
            case 'json':
                exportAsJSON(tasks, include);
                break;
            case 'csv':
                exportAsCSV(tasks);
                break;
            case 'pdf':
                exportAsPDF(tasks);
                break;
            case 'md':
                exportAsMarkdown(tasks);
                break;
            default:
                UIManager.showNotification('Invalid export format', 'error');
                return;
        }
        
        elements.exportModal.classList.add('hidden');
    };
    
    const exportAsJSON = (tasks, include) => {
        const exportData = {
            tasks: tasks,
            metadata: {
                exportedAt: new Date().toISOString(),
                totalTasks: tasks.length,
                completedTasks: tasks.filter(t => t.status === 'done').length,
                version: '1.0'
            }
        };
        
        // Include additional data if requested
        if (include.includes('categories')) {
            exportData.categories = TaskManager.getCategories();
        }
        if (include.includes('labels')) {
            exportData.labels = TaskManager.getLabels();
        }
        if (include.includes('settings')) {
            exportData.settings = Storage.loadState().settings;
        }
        if (include.includes('analytics')) {
            exportData.analytics = Analytics.exportAnalytics();
        }
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        downloadFile(dataBlob, `task-export-${new Date().toISOString().split('T')[0]}.json`);
        UIManager.showNotification('Data exported as JSON', 'success');
    };
    
    const exportAsCSV = (tasks) => {
        const headers = [
            'Title',
            'Description',
            'Status',
            'Priority',
            'Category',
            'Labels',
            'Due Date',
            'Created At',
            'Completed At'
        ];
        
        const csvRows = [
            headers.join(','),
            ...tasks.map(task => [
                `"${task.title.replace(/"/g, '""')}"`,
                `"${task.description.replace(/"/g, '""')}"`,
                task.status,
                task.priority,
                `"${task.category}"`,
                `"${task.labels.join(';')}"`,
                task.dueDate ? new Date(task.dueDate).toISOString() : '',
                new Date(task.createdAt).toISOString(),
                task.completedAt ? new Date(task.completedAt).toISOString() : ''
            ].join(','))
        ];
        
        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv' });
        
        downloadFile(blob, `tasks-${new Date().toISOString().split('T')[0]}.csv`);
        UIManager.showNotification('Data exported as CSV', 'success');
    };
    
    const exportAsPDF = (tasks) => {
        // Create PDF using jsPDF
        if (typeof jsPDF === 'undefined') {
            UIManager.showNotification('PDF export requires jsPDF library', 'error');
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(20);
        doc.text('Task Manager Export', 20, 20);
        
        // Add export date
        doc.setFontSize(10);
        doc.text(`Exported: ${new Date().toLocaleDateString()}`, 20, 30);
        
        // Add summary
        const completed = tasks.filter(t => t.status === 'done').length;
        const pending = tasks.filter(t => t.status !== 'done').length;
        
        doc.setFontSize(12);
        doc.text('Summary:', 20, 45);
        doc.text(`Total Tasks: ${tasks.length}`, 30, 55);
        doc.text(`Completed: ${completed}`, 30, 65);
        doc.text(`Pending: ${pending}`, 30, 75);
        
        // Add tasks table
        let yPos = 90;
        
        tasks.forEach((task, index) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            
            doc.setFontSize(10);
            doc.text(`${index + 1}. ${task.title}`, 20, yPos);
            
            // Status and priority
            doc.setFontSize(8);
            doc.text(`Status: ${task.status} | Priority: ${task.priority}`, 25, yPos + 5);
            
            // Due date if exists
            if (task.dueDate) {
                const dueDate = new Date(task.dueDate).toLocaleDateString();
                doc.text(`Due: ${dueDate}`, 25, yPos + 10);
            }
            
            yPos += 20;
        });
        
        // Save PDF
        doc.save(`tasks-export-${new Date().toISOString().split('T')[0]}.pdf`);
        UIManager.showNotification('PDF exported successfully', 'success');
    };
    
    const exportAsMarkdown = (tasks) => {
        const markdown = [
            '# Task Manager Export',
            `\n_Exported: ${new Date().toLocaleDateString()}_\n`,
            '## Summary',
            `- Total Tasks: ${tasks.length}`,
            `- Completed: ${tasks.filter(t => t.status === 'done').length}`,
            `- Pending: ${tasks.filter(t => t.status !== 'done').length}\n`,
            '## Tasks\n'
        ];
        
        // Group by status
        const todoTasks = tasks.filter(t => t.status === 'todo');
        const progressTasks = tasks.filter(t => t.status === 'progress');
        const doneTasks = tasks.filter(t => t.status === 'done');
        
        if (todoTasks.length > 0) {
            markdown.push('### To Do');
            todoTasks.forEach(task => {
                markdown.push(`- [ ] ${task.title}`);
                if (task.dueDate) {
                    markdown.push(`  - Due: ${new Date(task.dueDate).toLocaleDateString()}`);
                }
            });
            markdown.push('');
        }
        
        if (progressTasks.length > 0) {
            markdown.push('### In Progress');
            progressTasks.forEach(task => {
                markdown.push(`- [•] ${task.title}`);
            });
            markdown.push('');
        }
        
        if (doneTasks.length > 0) {
            markdown.push('### Completed');
            doneTasks.forEach(task => {
                markdown.push(`- [x] ${task.title}`);
                if (task.completedAt) {
                    markdown.push(`  - Completed: ${new Date(task.completedAt).toLocaleDateString()}`);
                }
            });
        }
        
        const markdownString = markdown.join('\n');
        const blob = new Blob([markdownString], { type: 'text/markdown' });
        
        downloadFile(blob, `tasks-${new Date().toISOString().split('T')[0]}.md`);
        UIManager.showNotification('Markdown export completed', 'success');
    };
    
    const startImportProcess = () => {
        const file = elements.importFile.files[0];
        const format = elements.importFormat.value;
        
        if (!file) {
            UIManager.showNotification('Please select a file to import', 'error');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = (event) => {
            try {
                const content = event.target.result;
                
                switch(format) {
                    case 'json':
                        importFromJSON(content);
                        break;
                    case 'csv':
                        importFromCSV(content);
                        break;
                    default:
                        throw new Error('Unsupported import format');
                }
                
                elements.importModal.classList.add('hidden');
            } catch (error) {
                UIManager.showNotification(`Import failed: ${error.message}`, 'error');
            }
        };
        
        reader.onerror = () => {
            UIManager.showNotification('Error reading file', 'error');
        };
        
        reader.readAsText(file);
    };
    
    const importFromJSON = (content) => {
        const importData = JSON.parse(content);
        
        if (!importData.tasks || !Array.isArray(importData.tasks)) {
            throw new Error('Invalid JSON format: tasks array not found');
        }
        
        // Backup current data
        const backup = Storage.loadState();
        localStorage.setItem('taskManager:backup', JSON.stringify(backup));
        
        // Import tasks
        const state = Storage.loadState();
        state.tasks = importData.tasks;
        
        // Import additional data if present
        if (importData.categories) {
            state.categories = importData.categories;
        }
        if (importData.labels) {
            state.labels = importData.labels;
        }
        if (importData.settings) {
            state.settings = { ...state.settings, ...importData.settings };
        }
        
        Storage.saveState(state);
        
        // Update UI
        UIManager.renderAll();
        UIManager.showNotification(`Successfully imported ${importData.tasks.length} tasks`, 'success');
        
        // Show import summary
        showImportSummary(importData);
    };
    
    const importFromCSV = (content) => {
        const rows = content.split('\n').filter(row => row.trim());
        const headers = rows[0].split(',').map(h => h.replace(/"/g, ''));
        
        const tasks = [];
        
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const values = parseCSVRow(row);
            
            const task = {
                id: Date.now() + i,
                title: values[headers.indexOf('Title')]?.replace(/""/g, '"') || '',
                description: values[headers.indexOf('Description')]?.replace(/""/g, '"') || '',
                status: values[headers.indexOf('Status')] || 'todo',
                priority: values[headers.indexOf('Priority')] || 'medium',
                category: values[headers.indexOf('Category')]?.replace(/"/g, '') || '',
                labels: values[headers.indexOf('Labels')]?.split(';').filter(Boolean) || [],
                dueDate: values[headers.indexOf('Due Date')] || null,
                createdAt: values[headers.indexOf('Created At')] || new Date().toISOString(),
                completedAt: values[headers.indexOf('Completed At')] || null,
                reminderOn: false
            };
            
            tasks.push(task);
        }
        
        // Import the tasks
        const state = Storage.loadState();
        state.tasks = [...state.tasks, ...tasks];
        Storage.saveState(state);
        
        UIManager.renderAll();
        UIManager.showNotification(`Imported ${tasks.length} tasks from CSV`, 'success');
    };
    
    const parseCSVRow = (row) => {
        const values = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < row.length; i++) {
            const char = row[i];
            const nextChar = row[i + 1];
            
            if (char === '"' && !inQuotes) {
                inQuotes = true;
            } else if (char === '"' && inQuotes && nextChar === '"') {
                current += '"';
                i++; // Skip next quote
            } else if (char === '"' && inQuotes) {
                inQuotes = false;
            } else if (char === ',' && !inQuotes) {
                values.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        
        values.push(current);
        return values;
    };
    
    const showImportSummary = (importData) => {
        const summary = `
            <div class="import-summary">
                <h3><i class="fas fa-check-circle"></i> Import Successful</h3>
                <div class="summary-stats">
                    <div class="stat">
                        <span class="label">Tasks Imported:</span>
                        <span class="value">${importData.tasks.length}</span>
                    </div>
                    <div class="stat">
                        <span class="label">Categories:</span>
                        <span class="value">${importData.categories?.length || 0}</span>
                    </div>
                    <div class="stat">
                        <span class="label">Labels:</span>
                        <span class="value">${importData.labels?.length || 0}</span>
                    </div>
                </div>
                <div class="import-actions">
                    <button class="btn-secondary" id="undoImport">
                        <i class="fas fa-undo"></i> Undo Import
                    </button>
                    <button class="btn-primary" id="closeSummary">
                        <i class="fas fa-check"></i> Keep Changes
                    </button>
                </div>
            </div>
        `;
        
        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'modal-overlay';
        summaryDiv.innerHTML = summary;
        document.body.appendChild(summaryDiv);
        
        // Add event listeners
        summaryDiv.querySelector('#undoImport').addEventListener('click', () => {
            // Restore backup
            const backup = JSON.parse(localStorage.getItem('taskManager:backup'));
            if (backup) {
                Storage.saveState(backup);
                UIManager.renderAll();
                UIManager.showNotification('Import undone', 'info');
            }
            summaryDiv.remove();
        });
        
        summaryDiv.querySelector('#closeSummary').addEventListener('click', () => {
            // Remove backup
            localStorage.removeItem('taskManager:backup');
            summaryDiv.remove();
        });
        
        // Close on overlay click
        summaryDiv.addEventListener('click', (e) => {
            if (e.target === summaryDiv) {
                summaryDiv.remove();
            }
        });
    };
    
    const setupAutoBackup = () => {
        const backupEnabled = localStorage.getItem('taskManager:autoBackup') === 'true';
        
        if (elements.backupToggle) {
            elements.backupToggle.checked = backupEnabled;
        }
        
        if (backupEnabled) {
            scheduleAutoBackup();
        }
    };
    
    const toggleAutoBackup = () => {
        const enabled = elements.backupToggle.checked;
        localStorage.setItem('taskManager:autoBackup', enabled.toString());
        
        if (enabled) {
            scheduleAutoBackup();
            UIManager.showNotification('Auto-backup enabled', 'success');
        } else {
            UIManager.showNotification('Auto-backup disabled', 'info');
        }
    };
    
    const scheduleAutoBackup = () => {
        const frequency = elements.backupFrequency?.value || 'daily';
        let interval = 24 * 60 * 60 * 1000; // Daily by default
        
        switch(frequency) {
            case 'hourly':
                interval = 60 * 60 * 1000;
                break;
            case 'daily':
                interval = 24 * 60 * 60 * 1000;
                break;
            case 'weekly':
                interval = 7 * 24 * 60 * 60 * 1000;
                break;
        }
        
        // Clear existing interval
        if (window.backupInterval) {
            clearInterval(window.backupInterval);
        }
        
        // Schedule new backup
        window.backupInterval = setInterval(createAutoBackup, interval);
        
        // Create immediate backup
        createAutoBackup();
    };
    
    const createAutoBackup = () => {
        const state = Storage.loadState();
        const backup = {
            data: state,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        
        // Store backup in localStorage (keep last 10 backups)
        const backups = JSON.parse(localStorage.getItem('taskManager:backups') || '[]');
        backups.unshift(backup);
        
        // Keep only last 10 backups
        if (backups.length > 10) {
            backups.pop();
        }
        
        localStorage.setItem('taskManager:backups', JSON.stringify(backups));
        
        // Log backup creation (quietly)
        console.log(`Auto-backup created at ${new Date().toLocaleTimeString()}`);
    };
    
    const checkForBackups = () => {
        const backups = JSON.parse(localStorage.getItem('taskManager:backups') || '[]');
        
        if (backups.length > 0) {
            const lastBackup = new Date(backups[0].timestamp);
            const now = new Date();
            const diffDays = (now - lastBackup) / (1000 * 60 * 60 * 24);
            
            if (diffDays > 7) {
                // Suggest backup if it's been a while
                showBackupReminder();
            }
        }
    };
    
    const showBackupReminder = () => {
        const reminder = `
            <div class="backup-reminder">
                <i class="fas fa-database"></i>
                <div class="reminder-text">
                    <h4>Create Backup?</h4>
                    <p>It's been a while since your last backup</p>
                </div>
                <div class="reminder-actions">
                    <button class="btn-secondary" id="dismissBackup">
                        Not Now
                    </button>
                    <button class="btn-primary" id="createBackupNow">
                        Backup Now
                    </button>
                </div>
            </div>
        `;
        
        const reminderDiv = document.createElement('div');
        reminderDiv.className = 'notification-prompt';
        reminderDiv.innerHTML = reminder;
        document.body.appendChild(reminderDiv);
        
        // Add event listeners
        reminderDiv.querySelector('#dismissBackup').addEventListener('click', () => {
            reminderDiv.remove();
        });
        
        reminderDiv.querySelector('#createBackupNow').addEventListener('click', () => {
            createAutoBackup();
            UIManager.showNotification('Backup created successfully', 'success');
            reminderDiv.remove();
        });
    };
    
    const toggleCloudSync = () => {
        const enabled = elements.cloudSyncToggle.checked;
        
        if (enabled) {
            // Request cloud storage permission
            if (confirm('Enable cloud sync with Google Drive?')) {
                // This would integrate with Google Drive API
                UIManager.showNotification('Cloud sync enabled (demo)', 'success');
            } else {
                elements.cloudSyncToggle.checked = false;
            }
        } else {
            UIManager.showNotification('Cloud sync disabled', 'info');
        }
    };
    
    const downloadFile = (blob, filename) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    
    return {
        init,
        createAutoBackup,
        exportAsJSON,
        exportAsCSV
    };
})();