// Main Application Module - WORKING VERSION
const App = (() => {
    let isInitialized = false;

    // Initialize application
    const init = () => {
        if (isInitialized) return;

        console.log('🚀 TaskFlow Pro - Starting initialization...');

        try {
            // First, make sure DOM is ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', initializeApp);
            } else {
                setTimeout(initializeApp, 100);
            }

            isInitialized = true;

        } catch (error) {
            console.error('❌ Initialization error:', error);
            showError('Failed to initialize app. Please check console for details.');
        }
    };

    const initializeApp = () => {
        console.log('🔄 Initializing modules...');

        // Initialize in correct order
        const initSteps = [
            { name: 'Storage', fn: () => Storage.loadState() },
            { name: 'Theme', fn: () => ThemeManager.init() },
            { name: 'UI Manager', fn: () => UIManager.init() },
            { name: 'Task Manager', fn: () => TaskManager.getAllTasks() }, // Just load
            { name: 'Modal', fn: () => ModalManager.init() },
            { name: 'Drag & Drop', fn: () => DragDropManager.init() },
            { name: 'Reminders', fn: () => Reminders.init() },
            { name: 'Search Filter', fn: () => SearchFilter.init() },
            { name: 'Analytics', fn: () => Analytics.init() },
            { name: 'Export/Import', fn: () => ExportImport?.init ? ExportImport.init() : null },
            { name: 'Subtasks', fn: () => Subtasks?.init ? Subtasks.init() : null },
            { name: 'Calendar', fn: () => CalendarView?.init ? CalendarView.init() : null },
            { name: 'Recurring', fn: () => RecurringTasks?.init ? RecurringTasks.init() : null }
        ];

        // Execute steps one by one
        initSteps.forEach((step, index) => {
            setTimeout(() => {
                try {
                    console.log(`⚡ Step ${index + 1}: ${step.name}`);
                    step.fn();
                } catch (err) {
                    console.warn(`⚠️ ${step.name} initialization skipped:`, err.message);
                }
            }, index * 50);
        });

        // Final initialization
        setTimeout(() => {
            try {
                // Render initial UI
                UIManager.renderAll();
                UIManager.updateStats();

                // Setup global event listeners
                setupGlobalEventListeners();

                // Check for notifications
                Reminders.checkOverdueTasks();

                // Show welcome message
                showWelcomeMessage();

                console.log('✅ TaskFlow Pro v2.0 initialized successfully!');
                console.log('📊 Features loaded:');
                console.log('   • Core Task Management');
                console.log('   • Advanced Search & Filters');
                console.log('   • Analytics Dashboard');
                console.log('   • Calendar View');
                console.log('   • Export/Import');
                console.log('   • Dark/Light Theme');

            } catch (error) {
                console.error('❌ Final initialization error:', error);
            }
        }, initSteps.length * 50 + 100);
    };

    const setupGlobalEventListeners = () => {
        console.log('🎯 Setting up global event listeners...');

        // Add task button
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => {
                ModalManager.open('create');
            });
        } else {
            console.warn('⚠️ Add task button not found');
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                // Simple export for now
                const data = Storage.loadState();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                UIManager.showNotification('Data exported successfully!', 'success');
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);

        // Global click handler for closing panels
        document.addEventListener('click', (e) => {
            // Close filters panel if clicking outside
            const filtersPanel = document.getElementById('filtersPanel');
            const filterToggle = document.getElementById('filterToggle');

            if (filtersPanel && !filtersPanel.classList.contains('hidden')) {
                if (!filtersPanel.contains(e.target) && !filterToggle.contains(e.target)) {
                    filtersPanel.classList.add('hidden');
                }
            }
        });

        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Close any open modal or panel
                document.querySelectorAll('.modal-overlay:not(.hidden), .analytics-panel:not(.hidden), .calendar-panel:not(.hidden)')
                    .forEach(el => el.classList.add('hidden'));

                // Close filters panel
                const filtersPanel = document.getElementById('filtersPanel');
                if (filtersPanel && !filtersPanel.classList.contains('hidden')) {
                    filtersPanel.classList.add('hidden');
                }
            }
        });

        console.log('✅ Global event listeners set up');
    };

    const handleKeyboardShortcuts = (e) => {
        // Don't trigger if user is typing
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
            return;
        }

        // Quick add task: Ctrl/Cmd + N
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            ModalManager.open('create');
        }

        // Search focus: /
        if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            const searchInput = document.getElementById('globalSearch');
            if (searchInput) {
                searchInput.focus();
            }
        }

        // Toggle theme: Ctrl/Cmd + Shift + T
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
            e.preventDefault();
            ThemeManager.toggleTheme();
        }

        // Quick filter: Ctrl/Cmd + F
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const filterToggle = document.getElementById('filterToggle');
            if (filterToggle) {
                filterToggle.click();
            }
        }
    };

    const showWelcomeMessage = () => {
        // Check if first visit
        const firstVisit = !localStorage.getItem('taskflow_visited');
        if (firstVisit) {
            localStorage.setItem('taskflow_visited', 'true');

            setTimeout(() => {
                UIManager.showNotification(
                    '🎉 Welcome to TaskFlow Pro v2.0! Try the new search, analytics, and calendar features.',
                    'success'
                );
            }, 1000);
        }

        // Change from:
        // Analytics.init();

        // To:
        setTimeout(() => {
            try {
                Analytics.init();
            } catch (error) {
                console.warn('Analytics failed, skipping:', error);
            }
        }, 1000);

        // Show update message if version changed
        const currentVersion = '2.0.0';
        const savedVersion = localStorage.getItem('taskflow_version');

        if (!savedVersion || savedVersion !== currentVersion) {
            localStorage.setItem('taskflow_version', currentVersion);

            if (savedVersion) {
                setTimeout(() => {
                    UIManager.showNotification(
                        `🔄 Updated to v${currentVersion}! New features: Search, Analytics, Calendar`,
                        'info'
                    );
                }, 1500);
            }
        }
    };

    const showError = (message) => {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'app-error';
        errorDiv.innerHTML = `
            <div class="error-content">
                <i class="fas fa-exclamation-circle"></i>
                <span>${message}</span>
                <button class="btn-icon small" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add styles if not already added
        if (!document.querySelector('#error-styles')) {
            const style = document.createElement('style');
            style.id = 'error-styles';
            style.textContent = `
                .app-error {
                    position: fixed;
                    top: 1rem;
                    right: 1rem;
                    background: #ef4444;
                    color: white;
                    padding: 1rem 1.5rem;
                    border-radius: 0.5rem;
                    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
                    z-index: 9999;
                    animation: slideInRight 0.3s ease;
                    max-width: 400px;
                }
                
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                .error-content {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }
                
                .error-content i {
                    font-size: 1.25rem;
                }
                
                .error-content span {
                    flex: 1;
                    font-size: 0.875rem;
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(errorDiv);

        // Auto remove after 8 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => errorDiv.remove(), 300);
            }
        }, 8000);
    };

    // Public API
    return {
        init,
        showError,
        modules: {
            ThemeManager,
            UIManager,
            TaskManager,
            Storage,
            ModalManager,
            Reminders,
            SearchFilter,
            Analytics,
            ExportImport,
            Subtasks,
            CalendarView,
            RecurringTasks
        }
    };
})();

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
} else {
    // DOM already loaded
    setTimeout(App.init, 100);
}

// Make App available globally
window.TaskFlow = App;