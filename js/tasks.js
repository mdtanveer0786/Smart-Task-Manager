// Task Management Module
const TaskManager = (() => {
    let state = Storage.loadState();
    let currentTaskId = null;

    // Generate unique ID
    const generateId = () => Date.now() + Math.floor(Math.random() * 1000);

    // Get all tasks
    const getAllTasks = () => state.tasks;

    // Get tasks by status
    const getTasksByStatus = (status) => {
        return state.tasks.filter(task => task.status === status);
    };

    // Get task by ID
    const getTaskById = (id) => {
        return state.tasks.find(task => task.id === id);
    };

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return null;
        
        const date = new Date(dateString);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        // Check if date is today
        if (date >= today && date < tomorrow) {
            return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }
        
        // Check if date is tomorrow
        const dayAfterTomorrow = new Date(tomorrow);
        dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
        if (date >= tomorrow && date < dayAfterTomorrow) {
            return `Tomorrow, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }
        
        // Otherwise return formatted date
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Check if task is overdue
    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    // Check if task is upcoming (within 24 hours)
    const isUpcoming = (dueDate) => {
        if (!dueDate) return false;
        const now = new Date();
        const due = new Date(dueDate);
        const diff = due - now;
        return diff > 0 && diff <= 24 * 60 * 60 * 1000; // Within 24 hours
    };

    // Create new task
    const createTask = (taskData) => {
        const newTask = {
            id: generateId(),
            title: taskData.title.trim(),
            description: taskData.description?.trim() || '',
            category: taskData.category || '',
            labels: taskData.labels || [],
            dueDate: taskData.dueDate || null,
            priority: taskData.priority || 'medium',
            status: taskData.status || 'todo',
            createdAt: new Date().toISOString(),
            completedAt: null,
            reminderOn: taskData.reminderOn || false
        };

        state.tasks.push(newTask);
        Storage.saveState(state);
        
        // Schedule reminder if needed
        if (newTask.reminderOn && newTask.dueDate) {
            Reminders.scheduleReminder(newTask);
        }
        
        return newTask;
    };

    // Update existing task
    const updateTask = (id, updates) => {
        const taskIndex = state.tasks.findIndex(task => task.id === id);
        
        if (taskIndex === -1) return null;
        
        // Preserve some fields
        const currentTask = state.tasks[taskIndex];
        const wasCompleted = currentTask.status === 'done';
        const willBeCompleted = updates.status === 'done';
        
        const updatedTask = {
            ...currentTask,
            ...updates,
            id: currentTask.id, // Never change ID
            createdAt: currentTask.createdAt // Never change creation date
        };
        
        // Handle completion date
        if (!wasCompleted && willBeCompleted) {
            updatedTask.completedAt = new Date().toISOString();
        } else if (wasCompleted && !willBeCompleted) {
            updatedTask.completedAt = null;
        } else if (wasCompleted && willBeCompleted) {
            // Keep existing completedAt
            updatedTask.completedAt = currentTask.completedAt;
        }
        
        state.tasks[taskIndex] = updatedTask;
        Storage.saveState(state);
        
        // Update reminder
        if (updatedTask.reminderOn && updatedTask.dueDate) {
            Reminders.scheduleReminder(updatedTask);
        } else {
            Reminders.cancelReminder(updatedTask.id);
        }
        
        return updatedTask;
    };

    // Delete task
    const deleteTask = (id) => {
        const taskIndex = state.tasks.findIndex(task => task.id === id);
        
        if (taskIndex === -1) return false;
        
        // Cancel any scheduled reminder
        Reminders.cancelReminder(id);
        
        state.tasks.splice(taskIndex, 1);
        Storage.saveState(state);
        return true;
    };

    // Update task status (for drag & drop)
    const updateTaskStatus = (taskId, newStatus) => {
        return updateTask(taskId, { status: newStatus });
    };

    // Get statistics
    const getStats = () => {
        const total = state.tasks.length;
        const completed = state.tasks.filter(task => task.status === 'done').length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        return {
            total,
            completed,
            progress,
            todo: state.tasks.filter(task => task.status === 'todo').length,
            progressCount: state.tasks.filter(task => task.status === 'progress').length,
            done: completed
        };
    };

    // Get categories
    const getCategories = () => state.categories;

    // Get labels
    const getLabels = () => state.labels;

    // Add new label
    const addLabel = (labelData) => {
        const newLabel = {
            id: `l${state.labels.length + 1}`,
            name: labelData.name,
            color: labelData.color || `#${Math.floor(Math.random()*16777215).toString(16)}`
        };
        
        state.labels.push(newLabel);
        Storage.saveState(state);
        return newLabel;
    };

    // Add new category
    const addCategory = (categoryData) => {
        const newCategory = {
            id: `c${state.categories.length + 1}`,
            name: categoryData.name,
            color: categoryData.color || `#${Math.floor(Math.random()*16777215).toString(16)}`
        };
        
        state.categories.push(newCategory);
        Storage.saveState(state);
        return newCategory;
    };

    // Get overdue tasks
    const getOverdueTasks = () => {
        return state.tasks.filter(task => 
            task.status !== 'done' && 
            task.dueDate && 
            isOverdue(task.dueDate)
        );
    };

    // Get upcoming tasks (within 24 hours)
    const getUpcomingTasks = () => {
        return state.tasks.filter(task => 
            task.status !== 'done' && 
            task.dueDate && 
            isUpcoming(task.dueDate)
        );
    };

    // Search tasks
    const searchTasks = (query) => {
        const searchTerm = query.toLowerCase().trim();
        
        return state.tasks.filter(task => 
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm) ||
            task.labels.some(label => label.toLowerCase().includes(searchTerm))
        );
    };

    // Filter tasks by multiple criteria
    const filterTasks = (filters) => {
        return state.tasks.filter(task => {
            let match = true;
            
            if (filters.status && filters.status.length > 0) {
                match = match && filters.status.includes(task.status);
            }
            
            if (filters.priority && filters.priority.length > 0) {
                match = match && filters.priority.includes(task.priority);
            }
            
            if (filters.category && filters.category.length > 0) {
                match = match && filters.category.includes(task.category);
            }
            
            if (filters.labels && filters.labels.length > 0) {
                match = match && filters.labels.some(label => 
                    task.labels.includes(label)
                );
            }
            
            if (filters.dueDate) {
                if (filters.dueDate === 'overdue') {
                    match = match && isOverdue(task.dueDate);
                } else if (filters.dueDate === 'today') {
                    const today = new Date().toDateString();
                    match = match && task.dueDate && 
                        new Date(task.dueDate).toDateString() === today;
                } else if (filters.dueDate === 'upcoming') {
                    match = match && isUpcoming(task.dueDate);
                }
            }
            
            return match;
        });
    };

    // Set current task ID (for editing)
    const setCurrentTaskId = (id) => {
        currentTaskId = id;
    };

    // Get current task ID
    const getCurrentTaskId = () => currentTaskId;

    // Clear current task ID
    const clearCurrentTaskId = () => {
        currentTaskId = null;
    };

    return {
        getAllTasks,
        getTasksByStatus,
        getTaskById,
        formatDate,
        isOverdue,
        isUpcoming,
        createTask,
        updateTask,
        deleteTask,
        updateTaskStatus,
        getStats,
        getCategories,
        getLabels,
        addLabel,
        addCategory,
        getOverdueTasks,
        getUpcomingTasks,
        searchTasks,
        filterTasks,
        setCurrentTaskId,
        getCurrentTaskId,
        clearCurrentTaskId
    };
})();