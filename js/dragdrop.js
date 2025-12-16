// Drag & Drop Manager Module
const DragDropManager = (() => {
    let draggedTask = null;
    let dragSource = null;

    // Initialize drag & drop
    const init = () => {
        setupDragEvents();
        setupDropZones();
    };

    // Setup drag events
    const setupDragEvents = () => {
        document.addEventListener('dragstart', handleDragStart);
        document.addEventListener('dragend', handleDragEnd);
        document.addEventListener('dragover', handleDragOver);
        document.addEventListener('dragenter', handleDragEnter);
        document.addEventListener('dragleave', handleDragLeave);
        document.addEventListener('drop', handleDrop);
    };

    // Setup drop zones
    const setupDropZones = () => {
        const boards = document.querySelectorAll('.board-content');
        boards.forEach(board => {
            board.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });
            
            board.addEventListener('drop', handleBoardDrop);
        });
    };

    // Handle drag start
    const handleDragStart = (e) => {
        if (!e.target.closest('.task-card')) return;
        
        const taskCard = e.target.closest('.task-card');
        draggedTask = taskCard;
        dragSource = taskCard.parentElement;
        
        // Set drag image
        e.dataTransfer.setData('text/plain', taskCard.dataset.taskId);
        e.dataTransfer.effectAllowed = 'move';
        
        // Add visual feedback
        taskCard.classList.add('dragging');
        
        // Add slight delay to ensure drag image is set
        setTimeout(() => {
            taskCard.style.opacity = '0.4';
        }, 0);
    };

    // Handle drag end
    const handleDragEnd = (e) => {
        if (!draggedTask) return;
        
        draggedTask.classList.remove('dragging');
        draggedTask.style.opacity = '';
        
        // Remove active class from all drop zones
        document.querySelectorAll('.board-content').forEach(zone => {
            zone.classList.remove('active');
        });
        
        draggedTask = null;
        dragSource = null;
    };

    // Handle drag over
    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    // Handle drag enter
    const handleDragEnter = (e) => {
        if (e.target.classList.contains('board-content')) {
            e.target.classList.add('active');
        }
    };

    // Handle drag leave
    const handleDragLeave = (e) => {
        if (e.target.classList.contains('board-content')) {
            // Only remove class if leaving the element
            const rect = e.target.getBoundingClientRect();
            const x = e.clientX;
            const y = e.clientY;
            
            if (x <= rect.left || x >= rect.right || y <= rect.top || y >= rect.bottom) {
                e.target.classList.remove('active');
            }
        }
    };

    // Handle drop
    const handleDrop = (e) => {
        e.preventDefault();
        
        if (e.target.classList.contains('board-content')) {
            e.target.classList.remove('active');
        }
    };

    // Handle board drop
    const handleBoardDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const boardContent = e.currentTarget;
        const board = boardContent.closest('.board');
        const newStatus = board.dataset.status;
        
        // Get task ID from data transfer
        const taskId = parseInt(e.dataTransfer.getData('text/plain'));
        
        if (!taskId) return;
        
        // Update task status
        const updatedTask = TaskManager.updateTaskStatus(taskId, newStatus);
        
        if (updatedTask) {
            // Update UI
            UIManager.renderAll();
            
            // Show notification
            const statusText = {
                'todo': 'To Do',
                'progress': 'In Progress',
                'done': 'Completed'
            }[newStatus];
            
            UIManager.showNotification(`Task moved to ${statusText}`, 'success');
        }
        
        // Remove active class
        boardContent.classList.remove('active');
    };

    // Make task cards draggable
    const makeCardsDraggable = () => {
        const cards = document.querySelectorAll('.task-card');
        cards.forEach(card => {
            card.draggable = true;
        });
    };

    return {
        init,
        makeCardsDraggable
    };
})();