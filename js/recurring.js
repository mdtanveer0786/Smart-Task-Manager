// Recurring Tasks Module
const RecurringTasks = (() => {
    let recurringPatterns = new Map();
    
    const recurrenceTypes = {
        daily: { label: 'Daily', value: 'daily' },
        weekdays: { label: 'Weekdays', value: 'weekdays' },
        weekly: { label: 'Weekly', value: 'weekly' },
        monthly: { label: 'Monthly', value: 'monthly' },
        yearly: { label: 'Yearly', value: 'yearly' },
        custom: { label: 'Custom', value: 'custom' }
    };
    
    const elements = {
        recurrenceToggle: document.getElementById('recurrenceToggle'),
        recurrencePanel: document.getElementById('recurrencePanel'),
        recurrenceType: document.getElementById('recurrenceType'),
        recurrenceInterval: document.getElementById('recurrenceInterval'),
        recurrenceDays: document.getElementById('recurrenceDays'),
        recurrenceEndDate: document.getElementById('recurrenceEndDate'),
        recurrenceCount: document.getElementById('recurrenceCount'),
        saveRecurrence: document.getElementById('saveRecurrence'),
        cancelRecurrence: document.getElementById('cancelRecurrence'),
        showRecurringTasks: document.getElementById('showRecurringTasks')
    };
    
    const init = () => {
        setupEventListeners();
        loadRecurringPatterns();
        checkForRecurringTasks();
        
        // Check daily for recurring tasks
        setInterval(checkForRecurringTasks, 24 * 60 * 60 * 1000);
    };
    
    const setupEventListeners = () => {
        // Recurrence type change
        elements.recurrenceType?.addEventListener('change', updateRecurrenceUI);
        
        // Save recurrence pattern
        elements.saveRecurrence?.addEventListener('click', saveRecurrencePattern);
        
        // Cancel recurrence
        elements.cancelRecurrence?.addEventListener('click', () => {
            elements.recurrencePanel.classList.add('hidden');
        });
        
        // Toggle recurring tasks view
        elements.showRecurringTasks?.addEventListener('click', showRecurringTasksView);
        
        // Recurrence toggle in task modal
        const recurrenceToggle = document.getElementById('recurrenceToggle');
        if (recurrenceToggle) {
            recurrenceToggle.addEventListener('click', () => {
                elements.recurrencePanel.classList.toggle('hidden');
            });
        }
    };
    
    const updateRecurrenceUI = () => {
        const type = elements.recurrenceType.value;
        
        // Hide all optional fields
        document.querySelectorAll('.recurrence-option').forEach(el => {
            el.classList.add('hidden');
        });
        
        // Show relevant fields based on type
        switch(type) {
            case 'daily':
                elements.recurrenceInterval.parentElement.classList.remove('hidden');
                break;
            case 'weekdays':
                // No additional options needed
                break;
            case 'weekly':
                elements.recurrenceDays.parentElement.classList.remove('hidden');
                elements.recurrenceInterval.parentElement.classList.remove('hidden');
                break;
            case 'monthly':
                elements.recurrenceInterval.parentElement.classList.remove('hidden');
                break;
            case 'yearly':
                elements.recurrenceInterval.parentElement.classList.remove('hidden');
                break;
            case 'custom':
                elements.recurrenceInterval.parentElement.classList.remove('hidden');
                elements.recurrenceDays.parentElement.classList.remove('hidden');
                break;
        }
    };
    
    const saveRecurrencePattern = () => {
        const taskId = TaskManager.getCurrentTaskId();
        if (!taskId) {
            UIManager.showNotification('No task selected for recurrence', 'error');
            return;
        }
        
        const pattern = {
            type: elements.recurrenceType.value,
            interval: parseInt(elements.recurrenceInterval.value) || 1,
            days: getSelectedDays(),
            endDate: elements.recurrenceEndDate.value ? 
                new Date(elements.recurrenceEndDate.value).toISOString() : null,
            maxOccurrences: parseInt(elements.recurrenceCount.value) || null,
            lastGenerated: new Date().toISOString(),
            occurrences: 0
        };
        
        // Validate pattern
        if (!validateRecurrencePattern(pattern)) {
            return;
        }
        
        // Save pattern
        recurringPatterns.set(taskId, pattern);
        saveRecurringPatterns();
        
        // Update task with recurrence info
        TaskManager.updateTask(taskId, {
            isRecurring: true,
            recurrencePattern: pattern
        });
        
        elements.recurrencePanel.classList.add('hidden');
        UIManager.showNotification('Recurrence pattern saved', 'success');
    };
    
    const getSelectedDays = () => {
        const selected = [];
        document.querySelectorAll('.day-checkbox:checked').forEach(cb => {
            selected.push(cb.value);
        });
        return selected;
    };
    
    const validateRecurrencePattern = (pattern) => {
        if (pattern.interval < 1) {
            UIManager.showNotification('Interval must be at least 1', 'error');
            return false;
        }
        
        if (pattern.type === 'weekly' && pattern.days.length === 0) {
            UIManager.showNotification('Select at least one day for weekly recurrence', 'error');
            return false;
        }
        
        if (pattern.endDate && new Date(pattern.endDate) <= new Date()) {
            UIManager.showNotification('End date must be in the future', 'error');
            return false;
        }
        
        return true;
    };
    
    const checkForRecurringTasks = () => {
        const now = new Date();
        const today = now.toDateString();
        
        recurringPatterns.forEach((pattern, taskId) => {
            const task = TaskManager.getTaskById(taskId);
            
            if (!task || task.status !== 'done') return;
            
            // Check if task was completed today
            const completedDate = task.completedAt ? 
                new Date(task.completedAt).toDateString() : null;
            
            if (completedDate === today) {
                // Task was completed today, schedule next instance
                scheduleNextRecurrence(task, pattern);
            }
        });
    };
    
    const scheduleNextRecurrence = (task, pattern) => {
        const nextDate = calculateNextDate(pattern);
        
        if (!nextDate) return;
        
        // Check if we've reached max occurrences
        if (pattern.maxOccurrences && pattern.occurrences >= pattern.maxOccurrences) {
            recurringPatterns.delete(task.id);
            saveRecurringPatterns();
            return;
        }
        
        // Check if we've reached end date
        if (pattern.endDate && nextDate > new Date(pattern.endDate)) {
            recurringPatterns.delete(task.id);
            saveRecurringPatterns();
            return;
        }
        
        // Create new task instance
        const newTaskData = {
            title: task.title,
            description: task.description,
            category: task.category,
            labels: [...task.labels],
            dueDate: nextDate.toISOString(),
            priority: task.priority,
            status: 'todo',
            reminderOn: task.reminderOn,
            isRecurring: true,
            recurrencePattern: pattern,
            parentTaskId: task.id
        };
        
        // Create the new task
        const newTask = TaskManager.createTask(newTaskData);
        
        // Update pattern occurrences
        pattern.occurrences++;
        pattern.lastGenerated = new Date().toISOString();
        recurringPatterns.set(task.id, pattern);
        saveRecurringPatterns();
        
        // Show notification
        if (Notification.permission === 'granted') {
            new Notification('🔄 Recurring Task Created', {
                body: `${task.title} - Next occurrence scheduled`,
                icon: '/favicon.ico'
            });
        }
    };
    
    const calculateNextDate = (pattern) => {
        const now = new Date();
        
        switch(pattern.type) {
            case 'daily':
                const nextDay = new Date(now);
                nextDay.setDate(nextDay.getDate() + pattern.interval);
                return nextDay;
                
            case 'weekdays':
                let nextWeekday = new Date(now);
                let daysAdded = 0;
                
                do {
                    nextWeekday.setDate(nextWeekday.getDate() + 1);
                    daysAdded++;
                    const dayOfWeek = nextWeekday.getDay();
                    // 0 = Sunday, 6 = Saturday
                    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                        break;
                    }
                } while (daysAdded < 7); // Safety check
                
                return nextWeekday;
                
            case 'weekly':
                const nextWeekly = new Date(now);
                const currentDay = nextWeekly.getDay();
                
                // Find next scheduled day
                const scheduledDays = pattern.days.map(d => parseInt(d)).sort((a, b) => a - b);
                let nextDayIndex = scheduledDays.find(day => day > currentDay);
                
                if (nextDayIndex === undefined) {
                    // Next occurrence is in the next week
                    nextDayIndex = scheduledDays[0];
                    nextWeekly.setDate(nextWeekly.getDate() + (7 - currentDay + nextDayIndex));
                } else {
                    nextWeekly.setDate(nextWeekly.getDate() + (nextDayIndex - currentDay));
                }
                
                // Apply interval (every X weeks)
                if (pattern.interval > 1) {
                    nextWeekly.setDate(nextWeekly.getDate() + (pattern.interval - 1) * 7);
                }
                
                return nextWeekly;
                
            case 'monthly':
                const nextMonthly = new Date(now);
                nextMonthly.setMonth(nextMonthly.getMonth() + pattern.interval);
                return nextMonthly;
                
            case 'yearly':
                const nextYearly = new Date(now);
                nextYearly.setFullYear(nextYearly.getFullYear() + pattern.interval);
                return nextYearly;
                
            case 'custom':
                const nextCustom = new Date(now);
                nextCustom.setDate(nextCustom.getDate() + pattern.interval);
                return nextCustom;
                
            default:
                return null;
        }
    };
    
    const saveRecurringPatterns = () => {
        const patterns = Array.from(recurringPatterns.entries()).reduce((obj, [key, value]) => {
            obj[key] = value;
            return obj;
        }, {});
        
        localStorage.setItem('taskManager:recurringPatterns', JSON.stringify(patterns));
    };
    
    const loadRecurringPatterns = () => {
        const saved = localStorage.getItem('taskManager:recurringPatterns');
        if (saved) {
            const patterns = JSON.parse(saved);
            Object.entries(patterns).forEach(([taskId, pattern]) => {
                recurringPatterns.set(parseInt(taskId), pattern);
            });
        }
    };
    
    const showRecurringTasksView = () => {
        const tasks = TaskManager.getAllTasks();
        const recurringTasks = tasks.filter(t => t.isRecurring);
        
        // Create recurring tasks view
        const viewHTML = `
            <div class="recurring-view">
                <div class="view-header">
                    <h3><i class="fas fa-redo"></i> Recurring Tasks</h3>
                    <button class="btn-icon" id="closeRecurringView">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="recurring-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-sync"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Active Patterns</h4>
                            <div class="stat-value">${recurringPatterns.size}</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-calendar-check"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Total Generated</h4>
                            <div class="stat-value" id="totalGenerated">0</div>
                        </div>
                    </div>
                </div>
                
                <div class="recurring-tasks-list">
                    ${recurringTasks.length === 0 ? 
                        '<div class="empty-state"><p>No recurring tasks</p></div>' : 
                        recurringTasks.map(task => renderRecurringTaskCard(task)).join('')
                    }
                </div>
                
                <div class="recurring-patterns">
                    <h4>Active Patterns</h4>
                    <div class="patterns-list">
                        ${Array.from(recurringPatterns.entries()).map(([taskId, pattern]) => 
                            renderPatternCard(taskId, pattern)
                        ).join('')}
                    </div>
                </div>
            </div>
        `;
        
        // Create modal for recurring view
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = viewHTML;
        document.body.appendChild(modal);
        
        // Add close button event
        modal.querySelector('#closeRecurringView').addEventListener('click', () => {
            modal.remove();
        });
        
        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        // Calculate total generated
        const totalGenerated = Array.from(recurringPatterns.values())
            .reduce((sum, pattern) => sum + (pattern.occurrences || 0), 0);
        modal.querySelector('#totalGenerated').textContent = totalGenerated;
    };
    
    const renderRecurringTaskCard = (task) => {
        const pattern = task.recurrencePattern;
        const nextDate = pattern ? calculateNextDate(pattern) : null;
        
        return `
            <div class="recurring-task-card" data-task-id="${task.id}">
                <div class="recurring-task-header">
                    <h4>${task.title}</h4>
                    <span class="recurrence-badge ${pattern.type}">
                        <i class="fas fa-redo"></i> ${recurrenceTypes[pattern.type]?.label || pattern.type}
                    </span>
                </div>
                
                <div class="recurring-task-details">
                    <div class="detail">
                        <span class="label">Next occurrence:</span>
                        <span class="value">${nextDate ? nextDate.toLocaleDateString() : 'N/A'}</span>
                    </div>
                    
                    <div class="detail">
                        <span class="label">Interval:</span>
                        <span class="value">Every ${pattern.interval} ${getIntervalUnit(pattern.type)}</span>
                    </div>
                    
                    ${pattern.maxOccurrences ? `
                        <div class="detail">
                            <span class="label">Remaining:</span>
                            <span class="value">${pattern.maxOccurrences - (pattern.occurrences || 0)} of ${pattern.maxOccurrences}</span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="recurring-task-actions">
                    <button class="btn-icon small edit-recurrence" data-task-id="${task.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon small stop-recurrence" data-task-id="${task.id}">
                        <i class="fas fa-stop"></i>
                    </button>
                </div>
            </div>
        `;
    };
    
    const renderPatternCard = (taskId, pattern) => {
        const task = TaskManager.getTaskById(taskId);
        if (!task) return '';
        
        return `
            <div class="pattern-card">
                <div class="pattern-header">
                    <h5>${task.title}</h5>
                    <span class="pattern-type">${pattern.type}</span>
                </div>
                
                <div class="pattern-details">
                    <div class="detail">
                        <i class="fas fa-history"></i>
                        <span>Generated: ${pattern.occurrences || 0} times</span>
                    </div>
                    
                    <div class="detail">
                        <i class="fas fa-calendar"></i>
                        <span>Last: ${new Date(pattern.lastGenerated).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
    };
    
    const getIntervalUnit = (type) => {
        switch(type) {
            case 'daily': return 'day(s)';
            case 'weekly': return 'week(s)';
            case 'monthly': return 'month(s)';
            case 'yearly': return 'year(s)';
            default: return 'day(s)';
        }
    };
    
    const stopRecurrence = (taskId) => {
        if (confirm('Stop recurrence for this task?')) {
            recurringPatterns.delete(taskId);
            saveRecurringPatterns();
            
            // Update task
            TaskManager.updateTask(taskId, {
                isRecurring: false,
                recurrencePattern: null
            });
            
            UIManager.showNotification('Recurrence stopped', 'info');
            showRecurringTasksView();
        }
    };
    
    return {
        init,
        showRecurringTasksView,
        stopRecurrence,
        getRecurringPatterns: () => recurringPatterns
    };
})();