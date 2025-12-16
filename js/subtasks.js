// Subtasks & Checklists Module
const Subtasks = (() => {
    let subtasks = new Map(); // taskId -> subtask array
    
    const elements = {
        addSubtaskBtn: document.getElementById('addSubtaskBtn'),
        subtaskInput: document.getElementById('subtaskInput'),
        subtasksList: document.getElementById('subtasksList'),
        subtasksPanel: document.getElementById('subtasksPanel'),
        closeSubtasks: document.getElementById('closeSubtasks'),
        showSubtasks: document.getElementById('showSubtasks')
    };
    
    const init = () => {
        setupEventListeners();
        loadSubtasks();
        updateSubtasksBadge();
    };
    
    const setupEventListeners = () => {
        // Add subtask on Enter
        elements.subtaskInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSubtask();
            }
        });
        
        // Add subtask button
        elements.addSubtaskBtn?.addEventListener('click', addSubtask);
        
        // Show subtasks panel
        elements.showSubtasks?.addEventListener('click', showAllSubtasks);
        
        // Close subtasks panel
        elements.closeSubtasks?.addEventListener('click', () => {
            elements.subtasksPanel.classList.add('hidden');
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'S') {
                e.preventDefault();
                elements.showSubtasks?.click();
            }
        });
    };
    
    const addSubtask = () => {
        const title = elements.subtaskInput.value.trim();
        if (!title) return;
        
        const taskId = TaskManager.getCurrentTaskId();
        if (!taskId) {
            UIManager.showNotification('No task selected for subtask', 'error');
            return;
        }
        
        const subtask = {
            id: Date.now(),
            title: title,
            completed: false,
            createdAt: new Date().toISOString(),
            parentTaskId: taskId
        };
        
        // Add to storage
        const taskSubtasks = subtasks.get(taskId) || [];
        taskSubtasks.push(subtask);
        subtasks.set(taskId, taskSubtasks);
        
        // Save to localStorage
        saveSubtasks();
        
        // Clear input
        elements.subtaskInput.value = '';
        
        // Update UI
        renderSubtasks(taskId);
        updateParentTaskProgress(taskId);
        updateSubtasksBadge();
        
        UIManager.showNotification('Subtask added', 'success');
    };
    
    const renderSubtasks = (taskId) => {
        const taskSubtasks = subtasks.get(taskId) || [];
        const container = elements.subtasksList;
        
        if (!container) return;
        
        container.innerHTML = '';
        
        if (taskSubtasks.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No subtasks yet</p></div>';
            return;
        }
        
        taskSubtasks.forEach(subtask => {
            const subtaskElement = createSubtaskElement(subtask);
            container.appendChild(subtaskElement);
        });
    };
    
    const createSubtaskElement = (subtask) => {
        const element = document.createElement('div');
        element.className = `subtask-item ${subtask.completed ? 'completed' : ''}`;
        element.dataset.subtaskId = subtask.id;
        
        element.innerHTML = `
            <div class="subtask-content">
                <label class="subtask-checkbox">
                    <input type="checkbox" ${subtask.completed ? 'checked' : ''}>
                    <span class="checkbox-custom"></span>
                </label>
                <span class="subtask-title">${escapeHtml(subtask.title)}</span>
            </div>
            <div class="subtask-actions">
                <button class="btn-icon small edit-subtask" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon small delete-subtask" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners
        const checkbox = element.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => {
            toggleSubtask(subtask.id, checkbox.checked);
        });
        
        const editBtn = element.querySelector('.edit-subtask');
        editBtn.addEventListener('click', () => {
            editSubtask(subtask.id);
        });
        
        const deleteBtn = element.querySelector('.delete-subtask');
        deleteBtn.addEventListener('click', () => {
            deleteSubtask(subtask.id);
        });
        
        // Make draggable for reordering
        element.draggable = true;
        element.addEventListener('dragstart', handleSubtaskDragStart);
        element.addEventListener('dragover', handleSubtaskDragOver);
        element.addEventListener('drop', handleSubtaskDrop);
        
        return element;
    };
    
    const toggleSubtask = (subtaskId, completed) => {
        // Find subtask
        for (const [taskId, taskSubtasks] of subtasks) {
            const subtaskIndex = taskSubtasks.findIndex(st => st.id === subtaskId);
            if (subtaskIndex !== -1) {
                // Update subtask
                subtasks.get(taskId)[subtaskIndex].completed = completed;
                subtasks.get(taskId)[subtaskIndex].completedAt = completed ? 
                    new Date().toISOString() : null;
                
                // Save
                saveSubtasks();
                
                // Update UI
                renderSubtasks(taskId);
                updateParentTaskProgress(taskId);
                updateSubtasksBadge();
                
                // Show notification
                const action = completed ? 'completed' : 'marked as incomplete';
                UIManager.showNotification(`Subtask ${action}`, 'info');
                return;
            }
        }
    };
    
    const editSubtask = (subtaskId) => {
        // Find subtask
        for (const [taskId, taskSubtasks] of subtasks) {
            const subtaskIndex = taskSubtasks.findIndex(st => st.id === subtaskId);
            if (subtaskIndex !== -1) {
                const subtask = taskSubtasks[subtaskIndex];
                const newTitle = prompt('Edit subtask:', subtask.title);
                
                if (newTitle && newTitle.trim() !== subtask.title) {
                    subtasks.get(taskId)[subtaskIndex].title = newTitle.trim();
                    saveSubtasks();
                    renderSubtasks(taskId);
                    UIManager.showNotification('Subtask updated', 'success');
                }
                return;
            }
        }
    };
    
    const deleteSubtask = (subtaskId) => {
        if (!confirm('Delete this subtask?')) return;
        
        // Find and delete subtask
        for (const [taskId, taskSubtasks] of subtasks) {
            const subtaskIndex = taskSubtasks.findIndex(st => st.id === subtaskId);
            if (subtaskIndex !== -1) {
                subtasks.get(taskId).splice(subtaskIndex, 1);
                saveSubtasks();
                renderSubtasks(taskId);
                updateParentTaskProgress(taskId);
                updateSubtasksBadge();
                UIManager.showNotification('Subtask deleted', 'info');
                return;
            }
        }
    };
    
    const updateParentTaskProgress = (taskId) => {
        const taskSubtasks = subtasks.get(taskId) || [];
        if (taskSubtasks.length === 0) return;
        
        const completed = taskSubtasks.filter(st => st.completed).length;
        const total = taskSubtasks.length;
        const progress = Math.round((completed / total) * 100);
        
        // Update parent task UI if it exists
        const taskElement = document.querySelector(`.task-card[data-task-id="${taskId}"]`);
        if (taskElement) {
            let progressBar = taskElement.querySelector('.subtask-progress');
            
            if (!progressBar) {
                progressBar = document.createElement('div');
                progressBar.className = 'subtask-progress';
                taskElement.querySelector('.task-meta').appendChild(progressBar);
            }
            
            progressBar.innerHTML = `
                <div class="progress-bar small">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <span class="progress-text">${completed}/${total}</span>
            `;
        }
        
        // Update task in storage with progress
        const task = TaskManager.getTaskById(taskId);
        if (task) {
            TaskManager.updateTask(taskId, {
                subtaskProgress: progress,
                subtaskCount: total,
                completedSubtasks: completed
            });
        }
    };
    
    const handleSubtaskDragStart = (e) => {
        e.dataTransfer.setData('text/plain', e.target.dataset.subtaskId);
        e.target.classList.add('dragging');
    };
    
    const handleSubtaskDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        const draggingElement = document.querySelector('.subtask-item.dragging');
        const afterElement = getDragAfterElement(e.target.closest('.subtasks-list'), e.clientY);
        
        if (afterElement == null) {
            e.target.closest('.subtasks-list').appendChild(draggingElement);
        } else {
            e.target.closest('.subtasks-list').insertBefore(draggingElement, afterElement);
        }
    };
    
    const handleSubtaskDrop = (e) => {
        e.preventDefault();
        const subtaskId = parseInt(e.dataTransfer.getData('text/plain'));
        const taskId = TaskManager.getCurrentTaskId();
        
        if (!taskId) return;
        
        // Get new order from DOM
        const subtaskElements = Array.from(
            e.target.closest('.subtasks-list').querySelectorAll('.subtask-item')
        );
        const newOrder = subtaskElements.map(el => parseInt(el.dataset.subtaskId));
        
        // Reorder subtasks array
        const taskSubtasks = subtasks.get(taskId) || [];
        taskSubtasks.sort((a, b) => {
            return newOrder.indexOf(a.id) - newOrder.indexOf(b.id);
        });
        
        subtasks.set(taskId, taskSubtasks);
        saveSubtasks();
        
        // Remove dragging class
        document.querySelectorAll('.subtask-item.dragging').forEach(el => {
            el.classList.remove('dragging');
        });
    };
    
    const getDragAfterElement = (container, y) => {
        const draggableElements = [...container.querySelectorAll('.subtask-item:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    };
    
    const saveSubtasks = () => {
        const subtasksData = {};
        subtasks.forEach((taskSubtasks, taskId) => {
            subtasksData[taskId] = taskSubtasks;
        });
        
        localStorage.setItem('taskManager:subtasks', JSON.stringify(subtasksData));
    };
    
    const loadSubtasks = () => {
        const saved = localStorage.getItem('taskManager:subtasks');
        if (saved) {
            const subtasksData = JSON.parse(saved);
            Object.entries(subtasksData).forEach(([taskId, taskSubtasks]) => {
                subtasks.set(parseInt(taskId), taskSubtasks);
            });
        }
    };
    
    const updateSubtasksBadge = () => {
        let totalSubtasks = 0;
        let completedSubtasks = 0;
        
        subtasks.forEach(taskSubtasks => {
            totalSubtasks += taskSubtasks.length;
            completedSubtasks += taskSubtasks.filter(st => st.completed).length;
        });
        
        const badge = document.getElementById('subtasksBadge') || createSubtasksBadge();
        badge.innerHTML = `
            <i class="fas fa-tasks"></i>
            <span>${completedSubtasks}/${totalSubtasks}</span>
        `;
    };
    
    const createSubtasksBadge = () => {
        const badge = document.createElement('div');
        badge.id = 'subtasksBadge';
        badge.className = 'subtasks-badge';
        
        // Add to header controls
        const headerControls = document.querySelector('.header-controls');
        if (headerControls) {
            headerControls.appendChild(badge);
        }
        
        // Add click event to show all subtasks
        badge.addEventListener('click', showAllSubtasks);
        
        return badge;
    };
    
    const showAllSubtasks = () => {
        elements.subtasksPanel.classList.remove('hidden');
        
        // Clear current list
        elements.subtasksList.innerHTML = '<div class="empty-state"><p>Select a task to view subtasks</p></div>';
        
        // Show message that user needs to select a task
        UIManager.showNotification('Open a task to view its subtasks', 'info');
    };
    
    const showTaskSubtasks = (taskId) => {
        if (!elements.subtasksPanel) return;
        
        elements.subtasksPanel.classList.remove('hidden');
        renderSubtasks(taskId);
        
        // Update current task ID
        TaskManager.setCurrentTaskId(taskId);
    };
    
    const getSubtasksForTask = (taskId) => {
        return subtasks.get(taskId) || [];
    };
    
    const getTaskSubtasksProgress = (taskId) => {
        const taskSubtasks = subtasks.get(taskId) || [];
        if (taskSubtasks.length === 0) return null;
        
        const completed = taskSubtasks.filter(st => st.completed).length;
        const total = taskSubtasks.length;
        
        return {
            completed,
            total,
            progress: Math.round((completed / total) * 100)
        };
    };
    
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };
    
    return {
        init,
        showTaskSubtasks,
        getSubtasksForTask,
        getTaskSubtasksProgress,
        updateParentTaskProgress
    };
})();