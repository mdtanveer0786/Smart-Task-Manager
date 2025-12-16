// Theme Manager Module
const ThemeManager = (() => {
    const elements = UIManager.getElements();
    let currentTheme = Storage.getSetting('theme') || 'light';

    // Initialize theme
    const init = () => {
        // Load saved theme
        const savedTheme = Storage.getSetting('theme');
        if (savedTheme) {
            setTheme(savedTheme, false);
        }
        
        // Setup theme toggle
        elements.themeToggle.addEventListener('click', toggleTheme);
        
        // Update toggle icon
        updateToggleIcon();
    };

    // Set theme
    const setTheme = (theme, save = true) => {
        currentTheme = theme;
        document.body.className = `${theme}-theme`;
        
        if (save) {
            Storage.updateSetting('theme', theme);
        }
        
        updateToggleIcon();
    };

    // Toggle theme
    const toggleTheme = () => {
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        
        // Show notification
        UIManager.showNotification(
            `Switched to ${newTheme} theme`,
            'success'
        );
    };

    // Update toggle icon
    const updateToggleIcon = () => {
        const icon = elements.themeToggle.querySelector('i');
        icon.className = currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        
        // Update aria-label
        elements.themeToggle.setAttribute(
            'aria-label',
            `Switch to ${currentTheme === 'light' ? 'dark' : 'light'} theme`
        );
    };

    // Get current theme
    const getCurrentTheme = () => currentTheme;

    return {
        init,
        setTheme,
        toggleTheme,
        getCurrentTheme
    };
})();