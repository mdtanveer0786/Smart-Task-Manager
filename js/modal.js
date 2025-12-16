// Modal Manager Module
const ModalManager = (() => {
    const elements = UIManager.getElements();
    let isOpen = false;

    // Open modal
    const open = (mode, taskId = null) => {
        if (mode === 'edit' && taskId) {
            // Load task data
            const task = TaskManager.getTaskById(taskId);
            if (task) {
                TaskManager.setCurrentTaskId(taskId);
                UIManager.populateForm(task);
            } else {
                UIManager.showNotification('Task not found', 'error');
                return;
            }
        } else {
            // Clear form for new task
            TaskManager.clearCurrentTaskId();
            UIManager.clearForm();
        }
        
        // Show modal
        elements.modalOverlay.classList.remove('hidden');
        elements.taskModal.focus();
        isOpen = true;
        
        // Set focus to title input
        setTimeout(() => {
            elements.taskTitle.focus();
        }, 100);
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    };

    // Close modal
    const close = () => {
        elements.modalOverlay.classList.add('hidden');
        TaskManager.clearCurrentTaskId();
        UIManager.clearForm();
        isOpen = false;
        
        // Restore body scroll
        document.body.style.overflow = '';
    };

    // Check if modal is open
    const isModalOpen = () => isOpen;

    // Handle keyboard events
    const handleKeydown = (e) => {
        if (!isOpen) return;
        
        // Close on Escape
        if (e.key === 'Escape') {
            close();
        }
        
        // Submit on Ctrl+Enter
        if (e.ctrlKey && e.key === 'Enter') {
            elements.taskForm.dispatchEvent(new Event('submit'));
        }
    };

    // Initialize modal events
    const init = () => {
        document.addEventListener('keydown', handleKeydown);
    };

    return {
        open,
        close,
        isModalOpen,
        init
    };
})();