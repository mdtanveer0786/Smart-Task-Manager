// Calendar View Module - WORKING VERSION
const CalendarView = (() => {
    let isInitialized = false;
    let currentDate = new Date();
    let selectedDate = new Date();
    
    const init = () => {
        if (isInitialized) return;
        
        console.log('📅 Initializing Calendar View...');
        
        // Wait for DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setupCalendar);
        } else {
            setTimeout(setupCalendar, 100);
        }
        
        isInitialized = true;
    };
    
    const setupCalendar = () => {
        console.log('📅 Setting up Calendar...');
        
        // Check if required elements exist
        const panel = document.getElementById('calendarPanel');
        if (!panel) {
            console.warn('⚠️ Calendar panel not found in DOM');
            return;
        }
        
        setupEventListeners();
        renderCalendar();
        
        console.log('✅ Calendar setup complete');
    };
    
    const setupEventListeners = () => {
        // Toggle button
        const toggleBtn = document.getElementById('calendarToggle');
        const closeBtn = document.getElementById('closeCalendar');
        const panel = document.getElementById('calendarPanel');
        
        if (toggleBtn && panel) {
            toggleBtn.addEventListener('click', () => {
                panel.classList.toggle('hidden');
                if (!panel.classList.contains('hidden')) {
                    renderCalendar();
                }
            });
        }
        
        if (closeBtn && panel) {
            closeBtn.addEventListener('click', () => {
                panel.classList.add('hidden');
            });
        }
        
        // Navigation buttons
        const prevBtn = document.getElementById('prevMonth');
        const nextBtn = document.getElementById('nextMonth');
        const todayBtn = document.getElementById('todayBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() - 1);
                renderCalendar();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() + 1);
                renderCalendar();
            });
        }
        
        if (todayBtn) {
            todayBtn.addEventListener('click', () => {
                currentDate = new Date();
                selectedDate = new Date();
                renderCalendar();
            });
        }
        
        // View mode selector
        const viewMode = document.getElementById('viewMode');
        if (viewMode) {
            viewMode.addEventListener('change', () => {
                renderCalendar();
            });
        }
        
        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && panel && !panel.classList.contains('hidden')) {
                panel.classList.add('hidden');
            }
        });
        
        // Close on overlay click
        if (panel) {
            panel.addEventListener('click', (e) => {
                if (e.target === panel) {
                    panel.classList.add('hidden');
                }
            });
        }
    };
    
    const renderCalendar = () => {
        updateCalendarHeader();
        renderMonthView();
        updateSelectedDateTasks();
    };
    
    const updateCalendarHeader = () => {
        const monthYear = document.getElementById('calendarMonth');
        if (monthYear) {
            const formatter = new Intl.DateTimeFormat('en-US', {
                month: 'long',
                year: 'numeric'
            });
            monthYear.textContent = formatter.format(currentDate);
        }
        
        // Update today button state
        const todayBtn = document.getElementById('todayBtn');
        if (todayBtn) {
            const today = new Date();
            todayBtn.disabled = 
                currentDate.getFullYear() === today.getFullYear() &&
                currentDate.getMonth() === today.getMonth();
        }
    };
    
    const renderMonthView = () => {
        const calendarGrid = document.getElementById('calendarGrid');
        if (!calendarGrid) return;
        
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        // Get first and last day of month
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        // Get day of week for first day (0 = Sunday)
        const firstDayOfWeek = firstDay.getDay();
        
        // Calculate total days to show (6 weeks)
        const totalDays = 42;
        const days = [];
        
        // Previous month days
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const date = new Date(year, month - 1, prevMonthLastDay - i);
            days.push({
                date: date,
                isCurrentMonth: false,
                isToday: isToday(date),
                isSelected: isSelectedDate(date)
            });
        }
        
        // Current month days
        const daysInMonth = lastDay.getDate();
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            days.push({
                date: date,
                isCurrentMonth: true,
                isToday: isToday(date),
                isSelected: isSelectedDate(date)
            });
        }
        
        // Next month days
        const remainingDays = totalDays - days.length;
        for (let i = 1; i <= remainingDays; i++) {
            const date = new Date(year, month + 1, i);
            days.push({
                date: date,
                isCurrentMonth: false,
                isToday: isToday(date),
                isSelected: isSelectedDate(date)
            });
        }
        
        // Clear and render grid
        calendarGrid.innerHTML = '';
        
        // Add day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(dayName => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'calendar-day-header';
            dayHeader.textContent = dayName;
            calendarGrid.appendChild(dayHeader);
        });
        
        // Add days
        days.forEach(day => {
            const dayElement = createDayElement(day);
            calendarGrid.appendChild(dayElement);
        });
    };
    
    const createDayElement = (day) => {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        if (!day.isCurrentMonth) {
            dayElement.classList.add('other-month');
        }
        if (day.isToday) {
            dayElement.classList.add('today');
        }
        if (day.isSelected) {
            dayElement.classList.add('selected');
        }
        
        dayElement.dataset.date = day.date.toISOString();
        
        // Day number
        const dayNumber = document.createElement('div');
        dayNumber.className = 'day-number';
        dayNumber.textContent = day.date.getDate();
        dayElement.appendChild(dayNumber);
        
        // Task indicators
        const tasks = getTasksForDate(day.date);
        if (tasks.length > 0) {
            const taskIndicator = document.createElement('div');
            taskIndicator.className = 'day-tasks';
            
            // Group by priority
            const highPriority = tasks.filter(t => t.priority === 'high').length;
            const mediumPriority = tasks.filter(t => t.priority === 'medium').length;
            const lowPriority = tasks.filter(t => t.priority === 'low').length;
            
            if (highPriority > 0) {
                const indicator = document.createElement('span');
                indicator.className = 'task-indicator high';
                indicator.textContent = highPriority;
                taskIndicator.appendChild(indicator);
            }
            
            if (mediumPriority > 0) {
                const indicator = document.createElement('span');
                indicator.className = 'task-indicator medium';
                indicator.textContent = mediumPriority;
                taskIndicator.appendChild(indicator);
            }
            
            if (lowPriority > 0) {
                const indicator = document.createElement('span');
                indicator.className = 'task-indicator low';
                indicator.textContent = lowPriority;
                taskIndicator.appendChild(indicator);
            }
            
            dayElement.appendChild(taskIndicator);
        }
        
        // Completed tasks indicator
        const completedTasks = tasks.filter(t => t.status === 'done').length;
        if (completedTasks > 0) {
            const completedIndicator = document.createElement('div');
            completedIndicator.className = 'completed-indicator';
            completedIndicator.innerHTML = `<i class="fas fa-check"></i>`;
            dayElement.appendChild(completedIndicator);
        }
        
        // Click event
        dayElement.addEventListener('click', () => {
            selectDate(day.date);
        });
        
        return dayElement;
    };
    
    const getTasksForDate = (date) => {
        const tasks = TaskManager.getAllTasks();
        const dateStr = date.toDateString();
        
        return tasks.filter(task => {
            if (!task.dueDate) return false;
            const taskDate = new Date(task.dueDate).toDateString();
            return taskDate === dateStr;
        });
    };
    
    const isToday = (date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    };
    
    const isSelectedDate = (date) => {
        return date.getDate() === selectedDate.getDate() &&
               date.getMonth() === selectedDate.getMonth() &&
               date.getFullYear() === selectedDate.getFullYear();
    };
    
    const selectDate = (date) => {
        selectedDate = date;
        renderCalendar();
    };
    
    const updateSelectedDateTasks = () => {
        const titleEl = document.getElementById('selectedDateTitle');
        const tasksListEl = document.getElementById('calendarTasksList');
        
        if (!titleEl || !tasksListEl) return;
        
        // Update title
        const formatter = new Intl.DateTimeFormat('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
        titleEl.textContent = formatter.format(selectedDate);
        
        // Get tasks for selected date
        const tasks = getTasksForDate(selectedDate);
        
        if (tasks.length === 0) {
            tasksListEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-day"></i>
                    <p>No tasks scheduled for this date</p>
                </div>
            `;
            return;
        }
        
        // Group by status
        const todoTasks = tasks.filter(t => t.status === 'todo');
        const progressTasks = tasks.filter(t => t.status === 'progress');
        const doneTasks = tasks.filter(t => t.status === 'done');
        
        let html = '';
        
        if (todoTasks.length > 0) {
            html += `
                <div class="task-group">
                    <h5>To Do (${todoTasks.length})</h5>
                    ${todoTasks.map(task => createCalendarTaskElement(task)).join('')}
                </div>
            `;
        }
        
        if (progressTasks.length > 0) {
            html += `
                <div class="task-group">
                    <h5>In Progress (${progressTasks.length})</h5>
                    ${progressTasks.map(task => createCalendarTaskElement(task)).join('')}
                </div>
            `;
        }
        
        if (doneTasks.length > 0) {
            html += `
                <div class="task-group">
                    <h5>Completed (${doneTasks.length})</h5>
                    ${doneTasks.map(task => createCalendarTaskElement(task)).join('')}
                </div>
            `;
        }
        
        tasksListEl.innerHTML = html;
        
        // Make tasks clickable
        tasksListEl.querySelectorAll('.calendar-task').forEach(taskEl => {
            taskEl.addEventListener('click', (e) => {
                const taskId = parseInt(taskEl.dataset.taskId);
                if (taskId) {
                    ModalManager.open('edit', taskId);
                }
            });
        });
    };
    
    const createCalendarTaskElement = (task) => {
        const time = task.dueDate ? 
            new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
        
        return `
            <div class="calendar-task" data-task-id="${task.id}">
                <div class="calendar-task-content">
                    <span class="priority-dot ${task.priority}"></span>
                    <div class="calendar-task-info">
                        <div class="calendar-task-title">${task.title}</div>
                        ${time ? `<div class="calendar-task-time">${time}</div>` : ''}
                    </div>
                </div>
                <div class="calendar-task-status">
                    ${task.status === 'done' ? 
                        '<i class="fas fa-check-circle" style="color: var(--success-color);"></i>' : 
                        task.status === 'progress' ? 
                        '<i class="fas fa-spinner" style="color: var(--warning-color);"></i>' : 
                        '<i class="far fa-circle" style="color: var(--text-tertiary);"></i>'
                    }
                </div>
            </div>
        `;
    };
    
    return {
        init,
        renderCalendar,
        getTasksForDate
    };
})();