// Storage Manager Module
const Storage = (() => {
    const STORAGE_KEY = 'taskManager:v1';
    
    // Default state
    const defaultState = {
        tasks: [],
        categories: [
            { id: 'c1', name: 'Work', color: '#4F46E5' },
            { id: 'c2', name: 'Personal', color: '#10B981' },
            { id: 'c3', name: 'Health', color: '#EF4444' },
            { id: 'c4', name: 'Education', color: '#3B82F6' },
            { id: 'c5', name: 'Finance', color: '#F59E0B' }
        ],
        labels: [
            { id: 'l1', name: 'Urgent', color: '#ef4444' },
            { id: 'l2', name: 'Important', color: '#f59e0b' },
            { id: 'l3', name: 'Home', color: '#10b981' },
            { id: 'l4', name: 'Office', color: '#3b82f6' }
        ],
        settings: {
            theme: 'light',
            notificationsAllowed: false
        }
    };

    // Load state from localStorage
    const loadState = () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                // Merge with default state to ensure all properties exist
                return {
                    ...defaultState,
                    ...parsed,
                    settings: {
                        ...defaultState.settings,
                        ...(parsed.settings || {})
                    }
                };
            }
        } catch (error) {
            console.error('Error loading state from localStorage:', error);
        }
        return { ...defaultState };
    };

    // Save state to localStorage
    const saveState = (state) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.error('Error saving state to localStorage:', error);
        }
    };

    // Clear all data
    const clearAll = () => {
        localStorage.removeItem(STORAGE_KEY);
    };

    // Export data as JSON
    const exportData = () => {
        const state = loadState();
        const dataStr = JSON.stringify(state, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `task-manager-backup-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    // Import data from JSON file
    const importData = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (event) => {
                try {
                    const importedState = JSON.parse(event.target.result);
                    saveState(importedState);
                    resolve(importedState);
                } catch (error) {
                    reject(new Error('Invalid JSON file'));
                }
            };
            
            reader.onerror = () => reject(new Error('Error reading file'));
            reader.readAsText(file);
        });
    };

    // Get specific setting
    const getSetting = (key) => {
        const state = loadState();
        return state.settings[key];
    };

    // Update specific setting
    const updateSetting = (key, value) => {
        const state = loadState();
        state.settings[key] = value;
        saveState(state);
        return state.settings;
    };

    return {
        loadState,
        saveState,
        clearAll,
        exportData,
        importData,
        getSetting,
        updateSetting
    };
})();