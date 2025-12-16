// Reminders Manager Module
const Reminders = (() => {
    const scheduledReminders = new Map();
    let permissionGranted = false;

    // Initialize reminders
    const init = () => {
        // Check notification permission
        permissionGranted = Storage.getSetting('notificationsAllowed') || false;
        
        if (!permissionGranted && Notification.permission === 'granted') {
            permissionGranted = true;
            Storage.updateSetting('notificationsAllowed', true);
        }
        
        // Show permission prompt if needed
        if (!permissionGranted && Notification.permission === 'default') {
            showPermissionPrompt();
        }
        
        // Schedule reminders for existing tasks
        scheduleExistingReminders();
    };

    // Show permission prompt
    const showPermissionPrompt = () => {
        const prompt = document.getElementById('notificationPrompt');
        if (prompt) {
            prompt.classList.remove('hidden');
        }
    };

    // Request permission
    const requestPermission = () => {
        if (!('Notification' in window)) {
            UIManager.showNotification('Notifications not supported in this browser', 'error');
            return;
        }
        
        Notification.requestPermission().then(permission => {
            permissionGranted = permission === 'granted';
            Storage.updateSetting('notificationsAllowed', permissionGranted);
            
            if (permissionGranted) {
                UIManager.showNotification('Notifications enabled!', 'success');
                scheduleExistingReminders();
            }
        });
    };

    // Schedule reminder for a task
    const scheduleReminder = (task) => {
        if (!task.reminderOn || !task.dueDate || !permissionGranted) return;
        
        const dueDate = new Date(task.dueDate);
        const now = new Date();
        
        // Don't schedule if due date has passed
        if (dueDate <= now) return;
        
        // Calculate time until due date (max 24 hours in advance)
        const timeUntilDue = dueDate - now;
        const reminderTime = Math.min(timeUntilDue, 24 * 60 * 60 * 1000);
        
        // Cancel existing reminder for this task
        cancelReminder(task.id);
        
        // Schedule new reminder
        const timeoutId = setTimeout(() => {
            showNotification(task);
        }, reminderTime);
        
        scheduledReminders.set(task.id, timeoutId);
        
        // Also schedule a reminder for 1 hour before if more than 1 hour away
        if (timeUntilDue > 60 * 60 * 1000) {
            const hourBeforeId = setTimeout(() => {
                showNotification(task, true);
            }, Math.max(0, timeUntilDue - 60 * 60 * 1000));
            
            scheduledReminders.set(`${task.id}_hour`, hourBeforeId);
        }
    };

    // Cancel reminder
    const cancelReminder = (taskId) => {
        // Cancel main reminder
        if (scheduledReminders.has(taskId)) {
            clearTimeout(scheduledReminders.get(taskId));
            scheduledReminders.delete(taskId);
        }
        
        // Cancel 1-hour reminder
        const hourKey = `${taskId}_hour`;
        if (scheduledReminders.has(hourKey)) {
            clearTimeout(scheduledReminders.get(hourKey));
            scheduledReminders.delete(hourKey);
        }
    };

    // Show notification
    const showNotification = (task, isHourBefore = false) => {
        if (!permissionGranted || !('Notification' in window)) return;
        
        const title = isHourBefore 
            ? `⏰ Task due in 1 hour: ${task.title}`
            : `📅 Task due now: ${task.title}`;
        
        const options = {
            body: task.description || 'No description',
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: `task-reminder-${task.id}`,
            requireInteraction: true,
            silent: false
        };
        
        const notification = new Notification(title, options);
        
        // Handle notification click
        notification.onclick = () => {
            window.focus();
            notification.close();
            
            // Open edit modal for the task
            ModalManager.open('edit', task.id);
        };
        
        // Auto close after 30 seconds
        setTimeout(() => {
            notification.close();
        }, 30000);
    };

    // Schedule reminders for existing tasks
    const scheduleExistingReminders = () => {
        if (!permissionGranted) return;
        
        const tasks = TaskManager.getAllTasks();
        tasks.forEach(task => {
            if (task.reminderOn && task.dueDate && task.status !== 'done') {
                scheduleReminder(task);
            }
        });
    };

    // Check for overdue tasks
    const checkOverdueTasks = () => {
        const overdueTasks = TaskManager.getOverdueTasks();
        
        if (overdueTasks.length > 0 && permissionGranted) {
            overdueTasks.forEach(task => {
                if (!task.reminderShown) {
                    showOverdueNotification(task);
                    task.reminderShown = true;
                }
            });
        }
    };

    // Show overdue notification
    const showOverdueNotification = (task) => {
        if (!permissionGranted) return;
        
        const notification = new Notification(`⚠️ Overdue Task: ${task.title}`, {
            body: 'This task is past its due date',
            icon: '/favicon.ico',
            tag: `overdue-${task.id}`,
            requireInteraction: true
        });
        
        notification.onclick = () => {
            window.focus();
            notification.close();
            ModalManager.open('edit', task.id);
        };
    };

    // Get permission status
    const getPermissionStatus = () => permissionGranted;

    return {
        init,
        requestPermission,
        scheduleReminder,
        cancelReminder,
        checkOverdueTasks,
        getPermissionStatus
    };
})();