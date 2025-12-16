// Configuration and debug helper
window.debug = {
    log: (msg, data) => {
        console.log(`🔍 ${msg}`, data || '');
    },
    error: (msg, error) => {
        console.error(`❌ ${msg}`, error || '');
    },
    warn: (msg, data) => {
        console.warn(`⚠️ ${msg}`, data || '');
    }
};

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
});

// Module loaded check
window.modulesLoaded = {};