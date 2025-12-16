// Analytics Module - FIXED VERSION
const Analytics = (() => {
    let isInitialized = false;
    let charts = {};
    let chartInitialized = false;

    const init = () => {
        if (isInitialized) return;

        console.log('📊 Initializing Analytics...');

        // Wait a bit longer for Chart.js to load
        setTimeout(() => {
            setupAnalytics();
        }, 500);

        isInitialized = true;
    };

    const setupAnalytics = () => {
        console.log('📊 Setting up Analytics...');

        // Check if Chart.js is loaded
        if (typeof Chart === 'undefined') {
            console.warn('⚠️ Chart.js not loaded yet, retrying...');
            setTimeout(setupAnalytics, 1000);
            return;
        }

        setupEventListeners();

        // Initialize charts only when needed
        console.log('✅ Analytics setup complete');
    };

    const setupEventListeners = () => {
        // Toggle button
        const toggleBtn = document.getElementById('analyticsToggle');
        const closeBtn = document.getElementById('closeAnalytics');
        const panel = document.getElementById('analyticsPanel');

        if (toggleBtn && panel) {
            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                panel.classList.toggle('hidden');
                if (!panel.classList.contains('hidden')) {
                    // Initialize charts when panel opens
                    if (!chartInitialized) {
                        initializeCharts();
                        chartInitialized = true;
                    }
                    updateAnalytics();
                }
            });
        }

        if (closeBtn && panel) {
            closeBtn.addEventListener('click', () => {
                panel.classList.add('hidden');
            });
        }

        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && panel && !panel.classList.contains('hidden')) {
                panel.classList.add('hidden');
            }
        });

        // Close on overlay click (outside panel)
        if (panel) {
            panel.addEventListener('click', (e) => {
                if (e.target === panel) {
                    panel.classList.add('hidden');
                }
            });
        }
    };

    const initializeCharts = () => {
        console.log('📊 Initializing charts...');

        // Priority Chart
        const priorityCanvas = document.getElementById('priorityChart');
        if (priorityCanvas) {
            try {
                charts.priority = new Chart(priorityCanvas.getContext('2d'), {
                    type: 'doughnut',
                    data: {
                        labels: ['High', 'Medium', 'Low'],
                        datasets: [{
                            data: [0, 0, 0],
                            backgroundColor: [
                                'rgba(239, 68, 68, 0.8)',
                                'rgba(245, 158, 11, 0.8)',
                                'rgba(34, 197, 94, 0.8)'
                            ],
                            borderWidth: 0
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    padding: 15,
                                    usePointStyle: true,
                                    font: {
                                        size: 11
                                    }
                                }
                            }
                        }
                    }
                });
                console.log('✅ Priority chart initialized');
            } catch (error) {
                console.error('❌ Error initializing priority chart:', error);
                // Create fallback display
                priorityCanvas.parentElement.innerHTML = `
                    <div class="chart-fallback">
                        <p>Priority Distribution</p>
                        <div class="fallback-stats">
                            <div class="stat">High: <span id="highCount">0</span></div>
                            <div class="stat">Medium: <span id="mediumCount">0</span></div>
                            <div class="stat">Low: <span id="lowCount">0</span></div>
                        </div>
                    </div>
                `;
            }
        }

        // Weekly Chart
        const weeklyCanvas = document.getElementById('weeklyChart');
        if (weeklyCanvas) {
            try {
                charts.weekly = new Chart(weeklyCanvas.getContext('2d'), {
                    type: 'bar',
                    data: {
                        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                        datasets: [{
                            label: 'Tasks Completed',
                            data: [0, 0, 0, 0, 0, 0, 0],
                            backgroundColor: 'rgba(59, 130, 246, 0.8)',
                            borderColor: 'rgb(59, 130, 246)',
                            borderWidth: 1,
                            borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    stepSize: 1,
                                    font: {
                                        size: 10
                                    }
                                },
                                grid: {
                                    color: 'rgba(0,0,0,0.05)'
                                }
                            },
                            x: {
                                grid: {
                                    display: false
                                },
                                ticks: {
                                    font: {
                                        size: 10
                                    }
                                }
                            }
                        },
                        plugins: {
                            legend: {
                                display: false
                            }
                        }
                    }
                });
                console.log('✅ Weekly chart initialized');
            } catch (error) {
                console.error('❌ Error initializing weekly chart:', error);
                // Create fallback display
                weeklyCanvas.parentElement.innerHTML = `
                    <div class="chart-fallback">
                        <p>Weekly Activity</p>
                        <div class="week-bars">
                            ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => `
                                <div class="week-bar">
                                    <div class="bar-label">${day}</div>
                                    <div class="bar-value" data-day="${day.toLowerCase()}">0</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }
        }
    };

    const updateAnalytics = () => {
        console.log('📊 Updating analytics...');

        const tasks = TaskManager.getAllTasks();

        // Update stats first (this always works)
        updateStats(tasks);

        // Update charts if they exist
        updateCharts(tasks);

        // Generate insights
        generateInsights(tasks);

        console.log('✅ Analytics updated');
    };

    const updateStats = (tasks) => {
        try {
            const total = tasks.length;
            const completed = tasks.filter(t => t.status === 'done').length;
            const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

            // Update completion rate
            const completionRateEl = document.getElementById('completionRate');
            if (completionRateEl) completionRateEl.textContent = `${completionRate}%`;

            // Update average completion time
            const completedTasks = tasks.filter(t => t.status === 'done' && t.completedAt);
            let avgDays = 0;

            if (completedTasks.length > 0) {
                const totalDays = completedTasks.reduce((sum, task) => {
                    const created = new Date(task.createdAt);
                    const completed = new Date(task.completedAt);
                    return sum + ((completed - created) / (1000 * 60 * 60 * 24));
                }, 0);
                avgDays = Math.round(totalDays / completedTasks.length);
            }

            const avgTimeEl = document.getElementById('avgCompletionTime');
            if (avgTimeEl) avgTimeEl.textContent = `${avgDays} day${avgDays !== 1 ? 's' : ''}`;

            // Update streak
            const streak = calculateStreak(tasks);
            const streakEl = document.getElementById('currentStreak');
            if (streakEl) streakEl.textContent = `${streak} day${streak !== 1 ? 's' : ''}`;

            // Update today's stats
            const today = new Date().toDateString();
            const createdToday = tasks.filter(t =>
                new Date(t.createdAt).toDateString() === today
            ).length;

            const completedToday = tasks.filter(t =>
                t.status === 'done' &&
                t.completedAt &&
                new Date(t.completedAt).toDateString() === today
            ).length;

            const createdEl = document.getElementById('tasksCreatedToday');
            const completedEl = document.getElementById('tasksCompletedToday');

            if (createdEl) createdEl.textContent = createdToday;
            if (completedEl) completedEl.textContent = completedToday;

        } catch (error) {
            console.error('❌ Error updating stats:', error);
        }
    };

    const calculateStreak = (tasks) => {
        try {
            const completedTasks = tasks
                .filter(t => t.status === 'done' && t.completedAt)
                .map(t => {
                    const date = new Date(t.completedAt);
                    date.setHours(0, 0, 0, 0);
                    return date.getTime();
                })
                .filter((date, index, array) => array.indexOf(date) === index)
                .sort((a, b) => b - a);

            if (completedTasks.length === 0) return 0;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            // Check if we have completion today or yesterday
            const hasToday = completedTasks[0] === today.getTime();
            const hasYesterday = completedTasks[0] === yesterday.getTime() ||
                completedTasks[1] === yesterday.getTime();

            if (!hasToday && !hasYesterday) return 0;

            // Count consecutive days
            let streak = hasToday ? 1 : 0;
            let currentDate = hasToday ? today.getTime() : yesterday.getTime();

            for (let i = 1; i < completedTasks.length; i++) {
                const prevDate = new Date(currentDate);
                prevDate.setDate(prevDate.getDate() - 1);

                if (completedTasks.includes(prevDate.getTime())) {
                    streak++;
                    currentDate = prevDate.getTime();
                } else {
                    break;
                }
            }

            return streak;
        } catch (error) {
            console.error('❌ Error calculating streak:', error);
            return 0;
        }
    };

    const updateCharts = (tasks) => {
        try {
            // Update priority chart
            if (charts.priority) {
                const high = tasks.filter(t => t.priority === 'high').length;
                const medium = tasks.filter(t => t.priority === 'medium').length;
                const low = tasks.filter(t => t.priority === 'low').length;

                charts.priority.data.datasets[0].data = [high, medium, low];
                charts.priority.update('none'); // 'none' for faster update
            } else {
                // Update fallback display
                const highCount = document.getElementById('highCount');
                const mediumCount = document.getElementById('mediumCount');
                const lowCount = document.getElementById('lowCount');

                if (highCount && mediumCount && lowCount) {
                    const high = tasks.filter(t => t.priority === 'high').length;
                    const medium = tasks.filter(t => t.priority === 'medium').length;
                    const low = tasks.filter(t => t.priority === 'low').length;

                    highCount.textContent = high;
                    mediumCount.textContent = medium;
                    lowCount.textContent = low;
                }
            }

            // Update weekly chart
            if (charts.weekly) {
                const weekDays = [0, 0, 0, 0, 0, 0, 0]; // Sunday to Saturday

                tasks.forEach(task => {
                    if (task.completedAt) {
                        const day = new Date(task.completedAt).getDay();
                        weekDays[day]++;
                    }
                });

                // Reorder to start from Monday
                const reordered = [...weekDays.slice(1), weekDays[0]];

                charts.weekly.data.datasets[0].data = reordered;
                charts.weekly.update('none');
            } else {
                // Update fallback display
                const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
                const weekDays = [0, 0, 0, 0, 0, 0, 0];

                tasks.forEach(task => {
                    if (task.completedAt) {
                        const day = new Date(task.completedAt).getDay();
                        weekDays[day]++;
                    }
                });

                // Reorder to start from Monday
                const reordered = [...weekDays.slice(1), weekDays[0]];

                days.forEach((day, index) => {
                    const barValue = document.querySelector(`.bar-value[data-day="${day}"]`);
                    if (barValue) {
                        barValue.textContent = reordered[index];
                        barValue.style.height = `${reordered[index] * 20}px`;
                    }
                });
            }

        } catch (error) {
            console.error('❌ Error updating charts:', error);
        }
    };

    const generateInsights = (tasks) => {
        try {
            const insightsList = document.getElementById('insightsList');
            if (!insightsList) return;

            const total = tasks.length;
            if (total === 0) {
                insightsList.innerHTML = `
                    <div class="insight-item">
                        <i class="fas fa-info-circle"></i>
                        <div class="insight-text">Add your first task to see analytics</div>
                    </div>
                `;
                return;
            }

            const completed = tasks.filter(t => t.status === 'done').length;
            const pending = tasks.filter(t => t.status !== 'done').length;
            const overdue = tasks.filter(t => TaskManager.isOverdue(t.dueDate)).length;
            const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;
            const today = new Date().toDateString();
            const completedToday = tasks.filter(t =>
                t.status === 'done' &&
                t.completedAt &&
                new Date(t.completedAt).toDateString() === today
            ).length;

            const insights = [];

            // Today's completion insight
            if (completedToday > 0) {
                insights.push({
                    icon: '🎯',
                    text: `Completed ${completedToday} task${completedToday > 1 ? 's' : ''} today!`,
                    type: 'success'
                });
            } else {
                insights.push({
                    icon: '💡',
                    text: 'Start your day by completing one task',
                    type: 'info'
                });
            }

            // Completion rate insight
            if (total > 0) {
                const rate = Math.round((completed / total) * 100);
                if (rate >= 70) {
                    insights.push({
                        icon: '🌟',
                        text: `Excellent! ${rate}% completion rate`,
                        type: 'success'
                    });
                } else if (rate >= 30) {
                    insights.push({
                        icon: '📈',
                        text: `${rate}% completed. You're making progress!`,
                        type: 'info'
                    });
                }
            }

            // Overdue tasks insight
            if (overdue > 0) {
                insights.push({
                    icon: '⏰',
                    text: `${overdue} task${overdue > 1 ? 's are' : ' is'} overdue`,
                    type: 'warning'
                });
            }

            // High priority insight
            if (highPriority > 0) {
                insights.push({
                    icon: '🚨',
                    text: `${highPriority} high priority task${highPriority > 1 ? 's' : ''} pending`,
                    type: 'important'
                });
            }

            // Streak insight
            const streak = calculateStreak(tasks);
            if (streak >= 3) {
                insights.push({
                    icon: '🔥',
                    text: `On a ${streak}-day streak! Keep it up!`,
                    type: 'success'
                });
            }

            // Limit to 4 insights
            const displayInsights = insights.slice(0, 4);

            // Render insights
            insightsList.innerHTML = displayInsights.map(insight => `
                <div class="insight-item insight-${insight.type || 'info'}">
                    <span class="insight-icon">${insight.icon}</span>
                    <div class="insight-text">${insight.text}</div>
                </div>
            `).join('');

        } catch (error) {
            console.error('❌ Error generating insights:', error);
        }
    };

    return {
        init,
        updateAnalytics,
        calculateStreak
    };
})();