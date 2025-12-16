// UI Manager Module
const UIManager = (() => {
    // DOM Elements
    const elements = {
        // Boards
        todoBoard: document.getElementById('todoBoard'),
        progressBoard: document.getElementById('progressBoard'),
        doneBoard: document.getElementById('doneBoard'),
        boardsContainer: document.getElementById('boardsContainer'),
        
        // Counts
        todoCount: document.getElementById('todoCount'),
        progressCount: document.getElementById('progressCount'),
        doneCount: document.getElementById('doneCount'),
        totalCount: document.getElementById('totalCount'),
        completedCount: document.getElementById('completedCount'),
        
        // Progress
        progressPercent: document.getElementById('progressPercent'),
        globalProgressText: document.getElementById('globalProgressText'),
        globalProgressFill: document.getElementById('globalProgressFill'),
        
        // Modal
        taskModal: document.getElementById('taskModal'),
        modalOverlay: document.getElementById('modalOverlay'),
        modalTitle: document.getElementById('modalTitle'),
        taskForm: document.getElementById('taskForm'),
        
        // Buttons
        addTaskBtn: document.getElementById('addTaskBtn'),
        closeModal: document.getElementById('closeModal'),
        saveTaskBtn: document.getElementById('saveTaskBtn'),
        cancelBtn: document.getElementById('cancelBtn'),
        themeToggle: document.getElementById('themeToggle'),
        
        // Form fields
        taskTitle: document.getElementById('taskTitle'),
        taskDescription: document.getElementById('taskDescription'),
        taskCategory: document.getElementById('taskCategory'),
        taskPriority: document.getElementById('taskPriority'),
        taskDueDate: document.getElementById('taskDueDate'),
        labelInput: document.getElementById('labelInput'),
        addLabelBtn: document.getElementById('addLabelBtn'),
        taskLabels: document.getElementById('taskLabels'),
        labelsDisplay: document.getElementById('labelsDisplay'),
        taskReminder: document.getElementById('taskReminder'),
        
        // Character counters
        titleCharCount: document.getElementById('titleCharCount'),
        descCharCount: document.getElementById('descCharCount'),
        
        // Priority selector
        priorityOptions: document.querySelectorAll('.priority-option'),
        
        // Confirmation modal
        confirmOverlay: document.getElementById('confirmOverlay'),
        confirmDelete: document.getElementById('confirmDelete'),
        confirmCancel: document.getElementById('confirmCancel'),
        
        // Notification prompt
        notificationPrompt: document.getElementById('notificationPrompt'),
        allowNotifications: document.getElementById('allowNotifications'),
        denyNotifications: document.getElementById('denyNotifications')
    };

    // Initialize UI
    const init = () => {
        setupEventListeners();
        updateCharCounters();
        renderAll();
    };

    // Setup event listeners
    const setupEventListeners = () => {
        // Character counters
        elements.taskTitle.addEventListener('input', updateCharCounters);
        elements.taskDescription.addEventListener('input', updateCharCounters);
        
        // Priority selector
        elements.priorityOptions.forEach(option => {
            option.addEventListener('click', () => {
                const priority = option.dataset.priority;
                setPriority(priority);
            });
        });
        
        // Labels
        elements.labelInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addLabelFromInput();
            }
        });
        
        elements.addLabelBtn.addEventListener('click', addLabelFromInput);
        
        // Modal controls
        elements.addTaskBtn.addEventListener('click', () => ModalManager.open('create'));
        elements.closeModal.addEventListener('click', ModalManager.close);
        elements.cancelBtn.addEventListener('click', ModalManager.close);
        elements.modalOverlay.addEventListener('click', (e) => {
            if (e.target === elements.modalOverlay) {
                ModalManager.close();
            }
        });
        
        // Form submission
        elements.taskForm.addEventListener('submit', handleFormSubmit);
        
        // Confirmation modal
        elements.confirmCancel.addEventListener('click', () => {
            elements.confirmOverlay.classList.add('hidden');
        });
        
        elements.confirmOverlay.addEventListener('click', (e) => {
            if (e.target === elements.confirmOverlay) {
                elements.confirmOverlay.classList.add('hidden');
            }
        });
        
        // Notification permission
        elements.allowNotifications.addEventListener('click', () => {
            Reminders.requestPermission();
            elements.notificationPrompt.classList.add('hidden');
        });
        
        elements.denyNotifications.addEventListener('click', () => {
            elements.notificationPrompt.classList.add('hidden');
        });
    };

    // Update character counters
    const updateCharCounters = () => {
        elements.titleCharCount.textContent = elements.taskTitle.value.length;
        elements.descCharCount.textContent = elements.taskDescription.value.length;
    };

    // Set priority in form
    const setPriority = (priority) => {
        // Update visual selection
        elements.priorityOptions.forEach(option => {
            if (option.dataset.priority === priority) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
        
        // Update hidden input
        elements.taskPriority.value = priority;
    };

    // Add label from input
    const addLabelFromInput = () => {
        const labelText = elements.labelInput.value.trim();
        
        if (!labelText) return;
        
        // Get current labels
        const currentLabels = JSON.parse(elements.taskLabels.value);
        
        // Check if label already exists
        if (!currentLabels.includes(labelText)) {
            currentLabels.push(labelText);
            elements.taskLabels.value = JSON.stringify(currentLabels);
            renderLabels(currentLabels);
        }
        
        // Clear input
        elements.labelInput.value = '';
    };

    // Remove label
    const removeLabel = (labelText) => {
        const currentLabels = JSON.parse(elements.taskLabels.value);
        const index = currentLabels.indexOf(labelText);
        
        if (index > -1) {
            currentLabels.splice(index, 1);
            elements.taskLabels.value = JSON.stringify(currentLabels);
            renderLabels(currentLabels);
        }
    };

    // Render labels
    const renderLabels = (labels) => {
        elements.labelsDisplay.innerHTML = '';
        
        labels.forEach(label => {
            const labelElement = document.createElement('div');
            labelElement.className = 'label-item';
            labelElement.innerHTML = `
                ${label}
                <button type="button" class="remove-label" aria-label="Remove label">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            labelElement.querySelector('.remove-label').addEventListener('click', () => {
                removeLabel(label);
            });
            
            elements.labelsDisplay.appendChild(labelElement);
        });
    };

    // Render task card
    const renderTaskCard = (task) => {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.taskId = task.id;
        
        // Add status classes
        if (TaskManager.isOverdue(task.dueDate)) {
            card.classList.add('overdue');
        } else if (TaskManager.isUpcoming(task.dueDate)) {
            card.classList.add('upcoming');
        }
        
        if (task.status === 'done') {
            card.classList.add('completed');
        }
        
        const formattedDate = TaskManager.formatDate(task.dueDate);
        const labels = task.labels || [];
        
        card.innerHTML = `
            <div class="task-card-header">
                <h3 class="task-title">${escapeHtml(task.title)}</h3>
                <div class="task-actions">
                    <button class="btn-icon small edit-task" aria-label="Edit task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon small delete-task" aria-label="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            
            ${task.description ? `
                <p class="task-description">${escapeHtml(task.description)}</p>
            ` : ''}
            
            <div class="task-meta">
                <div class="task-labels">
                    ${labels.map(label => `
                        <span class="label" data-tooltip="${escapeHtml(label)}">
                            <span class="label-color" style="background-color: ${getLabelColor(label)}"></span>
                            ${escapeHtml(label.length > 10 ? label.substring(0, 10) + '...' : label)}
                        </span>
                    `).join('')}
                    
                    ${task.category ? `
                        <span class="label" data-tooltip="${escapeHtml(task.category)}">
                            <i class="fas fa-folder"></i>
                            ${escapeHtml(task.category)}
                        </span>
                    ` : ''}
                </div>
                
                <div class="task-info">
                    ${formattedDate ? `
                        <span class="task-due-date" data-tooltip="Due: ${formattedDate}">
                            <i class="fas fa-calendar-alt"></i>
                            ${formattedDate.split(',')[0]}
                        </span>
                    ` : ''}
                    
                    <span class="priority-dot ${task.priority}" data-tooltip="${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority"></span>
                </div>
            </div>
        `;
        
        // Add event listeners
        card.querySelector('.edit-task').addEventListener('click', () => {
            ModalManager.open('edit', task.id);
        });
        
        card.querySelector('.delete-task').addEventListener('click', () => {
            showDeleteConfirmation(task);
        });
        
        return card;
    };

    // Render board
    const renderBoard = (boardElement, tasks) => {
        boardElement.innerHTML = '';
        
        if (tasks.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-${getEmptyStateIcon(boardElement.id)}"></i>
                <p>${getEmptyStateMessage(boardElement.id)}</p>
            `;
            boardElement.appendChild(emptyState);
        } else {
            tasks.forEach(task => {
                const card = renderTaskCard(task);
                boardElement.appendChild(card);
            });
        }
    };

    // Get empty state icon
    const getEmptyStateIcon = (boardId) => {
        switch(boardId) {
            case 'todoBoard': return 'clipboard';
            case 'progressBoard': return 'cogs';
            case 'doneBoard': return 'trophy';
            default: return 'inbox';
        }
    };

    // Get empty state message
    const getEmptyStateMessage = (boardId) => {
        switch(boardId) {
            case 'todoBoard': return 'No tasks yet. Add one to get started!';
            case 'progressBoard': return 'Drag tasks here to mark as in progress';
            case 'doneBoard': return 'Completed tasks will appear here';
            default: return 'No tasks found';
        }
    };

    // Render all boards
    const renderAll = () => {
        const todoTasks = TaskManager.getTasksByStatus('todo');
        const progressTasks = TaskManager.getTasksByStatus('progress');
        const doneTasks = TaskManager.getTasksByStatus('done');
        
        renderBoard(elements.todoBoard, todoTasks);
        renderBoard(elements.progressBoard, progressTasks);
        renderBoard(elements.doneBoard, doneTasks);
        
        updateStats();
    };

    // Update statistics
    const updateStats = () => {
        const stats = TaskManager.getStats();
        
        // Update counts
        elements.todoCount.textContent = stats.todo;
        elements.progressCount.textContent = stats.progressCount;
        elements.doneCount.textContent = stats.done;
        elements.totalCount.textContent = stats.total;
        elements.completedCount.textContent = stats.completed;
        
        // Update progress
        elements.progressPercent.textContent = `${stats.progress}%`;
        elements.globalProgressText.textContent = `${stats.progress}%`;
        elements.globalProgressFill.style.width = `${stats.progress}%`;
        
        // Update progress ring
        const progressRing = document.querySelector('.progress-ring-circle');
        const radius = 16;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (stats.progress / 100) * circumference;
        
        progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
        progressRing.style.strokeDashoffset = offset;
    };

    // Show delete confirmation
    const showDeleteConfirmation = (task) => {
        elements.confirmOverlay.classList.remove('hidden');
        
        // Set confirmation text
        document.getElementById('confirmTitle').textContent = 'Delete Task';
        document.getElementById('confirmMessage').textContent = 
            `Are you sure you want to delete "${task.title}"? This action cannot be undone.`;
        
        // Set up delete handler
        const deleteHandler = () => {
            TaskManager.deleteTask(task.id);
            renderAll();
            elements.confirmOverlay.classList.add('hidden');
            elements.confirmDelete.removeEventListener('click', deleteHandler);
        };
        
        elements.confirmDelete.addEventListener('click', deleteHandler);
    };

    // Populate form for editing
    const populateForm = (task) => {
        elements.taskTitle.value = task.title;
        elements.taskDescription.value = task.description;
        elements.taskCategory.value = task.category;
        setPriority(task.priority);
        
        // Set due date
        if (task.dueDate) {
            const date = new Date(task.dueDate);
            const localDateTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16);
            elements.taskDueDate.value = localDateTime;
        } else {
            elements.taskDueDate.value = '';
        }
        
        // Set labels
        elements.taskLabels.value = JSON.stringify(task.labels || []);
        renderLabels(task.labels || []);
        
        // Set reminder
        elements.taskReminder.checked = task.reminderOn || false;
        
        // Update modal title
        elements.modalTitle.textContent = 'Edit Task';
    };

    // Clear form
    const clearForm = () => {
        elements.taskForm.reset();
        elements.taskLabels.value = '[]';
        elements.labelsDisplay.innerHTML = '';
        setPriority('medium');
        elements.modalTitle.textContent = 'Add New Task';
        updateCharCounters();
    };

    // Handle form submission
    const handleFormSubmit = (e) => {
        e.preventDefault();
        
        const formData = {
            title: elements.taskTitle.value.trim(),
            description: elements.taskDescription.value.trim(),
            category: elements.taskCategory.value,
            priority: elements.taskPriority.value,
            dueDate: elements.taskDueDate.value ? 
                new Date(elements.taskDueDate.value).toISOString() : null,
            labels: JSON.parse(elements.taskLabels.value),
            reminderOn: elements.taskReminder.checked
        };
        
        // Validate required fields
        if (!formData.title) {
            showNotification('Task title is required', 'error');
            elements.taskTitle.focus();
            return;
        }
        
        const currentTaskId = TaskManager.getCurrentTaskId();
        
        if (currentTaskId) {
            // Update existing task
            TaskManager.updateTask(currentTaskId, formData);
            showNotification('Task updated successfully!', 'success');
        } else {
            // Create new task
            formData.status = 'todo';
            TaskManager.createTask(formData);
            showNotification('Task created successfully!', 'success');
        }
        
        ModalManager.close();
        renderAll();
    };

    // Show notification
    const showNotification = (message, type = 'info') => {
        // Remove existing notification
        const existingNotification = document.querySelector('.app-notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `app-notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="btn-icon small close-notification">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 1rem;
            right: 1rem;
            background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--danger-color)' : 'var(--accent-color)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            box-shadow: var(--shadow-lg);
            z-index: 1002;
            animation: slideIn 0.3s ease;
            max-width: 400px;
        `;
        
        document.body.appendChild(notification);
        
        // Add close button event
        notification.querySelector('.close-notification').addEventListener('click', () => {
            notification.remove();
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    };

    // Get label color
    const getLabelColor = (labelName) => {
        const labels = TaskManager.getLabels();
        const label = labels.find(l => l.name === labelName);
        return label ? label.color : '#94a3b8';
    };

    // HTML escape helper
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    // Get DOM elements
    const getElements = () => elements;

    return {
        init,
        renderAll,
        renderTaskCard,
        populateForm,
        clearForm,
        showNotification,
        getElements,
        updateStats
    };
})();

// Add slideOut animation to style
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);