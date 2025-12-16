// SearchFilter Module - WORKING VERSION
const SearchFilter = (() => {
    let activeFilters = {};
    let isInitialized = false;
    
    const init = () => {
        if (isInitialized) return;
        
        console.log('🔍 Initializing SearchFilter...');
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setupEventListeners);
        } else {
            setTimeout(setupEventListeners, 100);
        }
        
        isInitialized = true;
    };
    
    const setupEventListeners = () => {
        console.log('🔍 Setting up SearchFilter event listeners...');
        
        // Search input
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                filterTasks(e.target.value);
            });
            
            // Add keyboard shortcut hint
            searchInput.placeholder = 'Search tasks (Press / to focus)';
        }
        
        // Filter toggle
        const filterToggle = document.getElementById('filterToggle');
        const filtersPanel = document.getElementById('filtersPanel');
        
        if (filterToggle && filtersPanel) {
            filterToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                filtersPanel.classList.toggle('hidden');
            });
            
            // Close panel when clicking outside
            document.addEventListener('click', (e) => {
                if (!filtersPanel.contains(e.target) && !filterToggle.contains(e.target)) {
                    filtersPanel.classList.add('hidden');
                }
            });
        }
        
        // Quick filter buttons - SAFE CHECK
        setTimeout(() => {
            const quickFilterButtons = document.querySelectorAll('.quick-filter-btn');
            if (quickFilterButtons.length > 0) {
                quickFilterButtons.forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const filterId = e.currentTarget.id;
                        applyQuickFilter(filterId);
                    });
                });
            }
        }, 200);
        
        // Filter chips - SAFE CHECK
        setTimeout(() => {
            const filterChips = document.querySelectorAll('.filter-chip');
            if (filterChips.length > 0) {
                filterChips.forEach(chip => {
                    chip.addEventListener('click', () => {
                        chip.classList.toggle('active');
                        updateFilters();
                    });
                });
            }
        }, 200);
        
        // Apply filters button
        const applyBtn = document.getElementById('applyFilters');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                updateFilters();
                if (filtersPanel) {
                    filtersPanel.classList.add('hidden');
                }
            });
        }
        
        // Clear filters button
        const clearBtn = document.getElementById('clearFilters');
        if (clearBtn) {
            clearBtn.addEventListener('click', clearFilters);
        }
        
        // Clear filter status button
        document.addEventListener('click', (e) => {
            if (e.target.closest('#clearFilterStatus')) {
                clearFilters();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Focus search on /
            if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
                if (searchInput && e.target !== searchInput) {
                    e.preventDefault();
                    searchInput.focus();
                }
            }
            
            // Close filters panel on Escape
            if (e.key === 'Escape' && filtersPanel && !filtersPanel.classList.contains('hidden')) {
                filtersPanel.classList.add('hidden');
            }
        });
        
        console.log('✅ SearchFilter event listeners set up');
    };
    
    const filterTasks = (searchText) => {
        if (!searchText || searchText.trim() === '') {
            UIManager.renderAll();
            return;
        }
        
        const tasks = TaskManager.getAllTasks();
        const searchStr = searchText.toLowerCase().trim();
        
        const filtered = tasks.filter(task => {
            const taskText = [
                task.title || '',
                task.description || '',
                task.category || '',
                ...(task.labels || [])
            ].join(' ').toLowerCase();
            
            return taskText.includes(searchStr);
        });
        
        updateFilteredView(filtered);
        
        // Show filter status
        if (searchStr) {
            showFilterStatus(`Search: "${searchStr}" (${filtered.length} results)`);
        }
    };
    
    const applyQuickFilter = (filterId) => {
        const tasks = TaskManager.getAllTasks();
        let filtered = [];
        let filterName = '';
        
        switch(filterId) {
            case 'showOverdue':
                filtered = tasks.filter(task => TaskManager.isOverdue(task.dueDate));
                filterName = 'Overdue tasks';
                break;
            case 'showToday':
                const today = new Date().toDateString();
                filtered = tasks.filter(task => 
                    task.dueDate && new Date(task.dueDate).toDateString() === today
                );
                filterName = "Today's tasks";
                break;
            case 'showHighPriority':
                filtered = tasks.filter(task => task.priority === 'high');
                filterName = 'High priority tasks';
                break;
            case 'showUncategorized':
                filtered = tasks.filter(task => !task.category || task.category === '');
                filterName = 'Uncategorized tasks';
                break;
            default:
                filtered = tasks;
                filterName = 'All tasks';
        }
        
        // Update button active state
        document.querySelectorAll('.quick-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.id === filterId);
        });
        
        updateFilteredView(filtered);
        showFilterStatus(filterName);
    };
    
    const updateFilters = () => {
        const statusChips = document.querySelectorAll('.filter-chip[data-filter="status"].active');
        const priorityChips = document.querySelectorAll('.filter-chip[data-filter="priority"].active');
        
        const statuses = Array.from(statusChips).map(chip => chip.dataset.value);
        const priorities = Array.from(priorityChips).map(chip => chip.dataset.value);
        
        const dateFilter = document.getElementById('dateFilter')?.value || '';
        const categoryFilter = document.getElementById('categoryFilter')?.value || '';
        
        activeFilters = { 
            statuses: statuses.length > 0 ? statuses : null,
            priorities: priorities.length > 0 ? priorities : null,
            dateFilter: dateFilter || null,
            categoryFilter: categoryFilter || null
        };
        
        applyAdvancedFilters();
    };
    
    const applyAdvancedFilters = () => {
        const tasks = TaskManager.getAllTasks();
        let filtered = tasks;
        
        // Apply status filter
        if (activeFilters.statuses) {
            filtered = filtered.filter(task => activeFilters.statuses.includes(task.status));
        }
        
        // Apply priority filter
        if (activeFilters.priorities) {
            filtered = filtered.filter(task => activeFilters.priorities.includes(task.priority));
        }
        
        // Apply date filter
        if (activeFilters.dateFilter) {
            filtered = filtered.filter(task => filterByDate(task, activeFilters.dateFilter));
        }
        
        // Apply category filter
        if (activeFilters.categoryFilter) {
            filtered = filtered.filter(task => task.category === activeFilters.categoryFilter);
        }
        
        updateFilteredView(filtered);
        
        // Build filter description
        const filterParts = [];
        if (activeFilters.statuses?.length > 0) {
            filterParts.push(`${activeFilters.statuses.length} status${activeFilters.statuses.length > 1 ? 'es' : ''}`);
        }
        if (activeFilters.priorities?.length > 0) {
            filterParts.push(`${activeFilters.priorities.length} priorit${activeFilters.priorities.length > 1 ? 'ies' : 'y'}`);
        }
        if (activeFilters.dateFilter) {
            filterParts.push(activeFilters.dateFilter);
        }
        if (activeFilters.categoryFilter) {
            filterParts.push(activeFilters.categoryFilter);
        }
        
        if (filterParts.length > 0) {
            showFilterStatus(filterParts.join(', '));
        }
    };
    
    const filterByDate = (task, filterType) => {
        if (!task.dueDate) return filterType === 'nodate';
        
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        switch(filterType) {
            case 'today':
                return dueDate >= today && dueDate < tomorrow;
            case 'tomorrow':
                const dayAfterTomorrow = new Date(tomorrow);
                dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
                return dueDate >= tomorrow && dueDate < dayAfterTomorrow;
            case 'week':
                return dueDate >= today && dueDate <= nextWeek;
            case 'overdue':
                return dueDate < today;
            case 'upcoming':
                return dueDate > today && dueDate <= nextWeek;
            case 'nodate':
                return !task.dueDate;
            default:
                return true;
        }
    };
    
    const updateFilteredView = (filteredTasks) => {
        if (!UIManager || !UIManager.renderBoard) {
            console.error('UIManager not available');
            return;
        }
        
        const elements = UIManager.getElements();
        if (!elements) return;
        
        const todoTasks = filteredTasks.filter(t => t.status === 'todo');
        const progressTasks = filteredTasks.filter(t => t.status === 'progress');
        const doneTasks = filteredTasks.filter(t => t.status === 'done');
        
        UIManager.renderBoard(elements.todoBoard, todoTasks);
        UIManager.renderBoard(elements.progressBoard, progressTasks);
        UIManager.renderBoard(elements.doneBoard, doneTasks);
        
        // Update counts
        if (elements.todoCount) elements.todoCount.textContent = todoTasks.length;
        if (elements.progressCount) elements.progressCount.textContent = progressTasks.length;
        if (elements.doneCount) elements.doneCount.textContent = doneTasks.length;
        if (elements.totalCount) elements.totalCount.textContent = filteredTasks.length;
        if (elements.completedCount) elements.completedCount.textContent = doneTasks.length;
        
        // Update progress
        const completed = doneTasks.length;
        const total = filteredTasks.length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        if (elements.progressPercent) elements.progressPercent.textContent = `${progress}%`;
        if (elements.globalProgressText) elements.globalProgressText.textContent = `${progress}%`;
        if (elements.globalProgressFill) elements.globalProgressFill.style.width = `${progress}%`;
        
        // Update progress ring
        const progressRing = document.querySelector('.progress-ring-circle');
        if (progressRing) {
            const radius = 16;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - (progress / 100) * circumference;
            
            progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
            progressRing.style.strokeDashoffset = offset;
        }
    };
    
    const showFilterStatus = (status) => {
        let statusBar = document.getElementById('filterStatus');
        if (!statusBar) {
            statusBar = document.createElement('div');
            statusBar.id = 'filterStatus';
            statusBar.className = 'filter-status';
            statusBar.innerHTML = `
                <span id="filterStatusText">${status}</span>
                <button class="btn-icon small" id="clearFilterStatus">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            const container = document.querySelector('.header .container');
            if (container) {
                container.appendChild(statusBar);
            }
        } else {
            const statusText = document.getElementById('filterStatusText');
            if (statusText) {
                statusText.textContent = status;
            }
        }
        
        statusBar.classList.remove('hidden');
        
        // Update filter badge count
        const badge = document.getElementById('activeFilterCount');
        if (badge) {
            const filterCount = Object.values(activeFilters).filter(v => 
                v !== null && v !== undefined && (Array.isArray(v) ? v.length > 0 : true)
            ).length;
            
            const searchInput = document.getElementById('globalSearch');
            if (searchInput && searchInput.value.trim()) {
                filterCount + 1; // Count search as a filter
            }
            
            if (filterCount > 0) {
                badge.textContent = filterCount;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
    };
    
    const clearFilters = () => {
        // Reset active filters
        activeFilters = {};
        
        // Clear UI elements
        document.querySelectorAll('.filter-chip.active').forEach(chip => {
            chip.classList.remove('active');
        });
        
        document.querySelectorAll('.quick-filter-btn.active').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const dateFilter = document.getElementById('dateFilter');
        const categoryFilter = document.getElementById('categoryFilter');
        const searchInput = document.getElementById('globalSearch');
        
        if (dateFilter) dateFilter.value = '';
        if (categoryFilter) categoryFilter.value = '';
        if (searchInput) searchInput.value = '';
        
        // Hide filter status
        const statusBar = document.getElementById('filterStatus');
        if (statusBar) {
            statusBar.classList.add('hidden');
        }
        
        // Hide filter badge
        const badge = document.getElementById('activeFilterCount');
        if (badge) {
            badge.style.display = 'none';
        }
        
        // Reset to full view
        UIManager.renderAll();
        UIManager.updateStats();
        
        console.log('✅ Filters cleared');
    };
    
    return {
        init,
        filterTasks,
        applyQuickFilter,
        clearFilters,
        updateFilters
    };
})();