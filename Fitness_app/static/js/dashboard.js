// static/js/dashboard.js
document.addEventListener('DOMContentLoaded', () => {
    // Set today's date
    const today = new Date();
    document.getElementById('todayDate').innerText = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    let weeklyChart = null;
    
    // Fetch today's stats
    fetchTodayStats();
    fetchDailyHabits();
    fetchWeeklyGraphs();
    
    // Theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        }
    });
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Chart tabs
    const tabs = document.querySelectorAll('.chart-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const chartType = tab.dataset.chart;
            updateChart(chartType);
        });
    });
    
    async function fetchTodayStats() {
        try {
            const response = await fetch('/api/today_stats');
            const data = await response.json();
            
            if (data.exists) {
                const stats = data.stats;
                const goals = data.goals;
                
                document.getElementById('statCalories').innerText = stats.calories;
                document.getElementById('goalCalories').innerText = goals.calories;
                document.getElementById('statProtein').innerText = stats.protein;
                document.getElementById('goalProtein').innerText = goals.protein;
                document.getElementById('statCarbs').innerText = stats.carbs;
                document.getElementById('statFat').innerText = stats.fat;
                document.getElementById('statWater').innerText = stats.water;
                document.getElementById('statSteps').innerText = stats.steps;
                document.getElementById('goalSteps').innerText = goals.steps;
                document.getElementById('statScreenTime').innerText = stats.screen_time;
                document.getElementById('statReadingTime').innerText = stats.reading_time;
                document.getElementById('statSleep').innerText = stats.sleep;
                
                document.getElementById('workoutCheck').checked = stats.workout_done;
                
                const dietFollowed = stats.calories >= goals.calories * 0.8;
                document.getElementById('dietCheck').checked = dietFollowed;
                
                const waterGoalCompleted = stats.water >= 2500;
                document.getElementById('waterCheck').checked = waterGoalCompleted;
            } else {
                document.getElementById('healthStats').innerHTML = '<div class="stat-item">No data for today. Please add your daily entry.</div>';
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }
    
    async function fetchDailyHabits() {
        try {
            const response = await fetch('/api/daily_habits');
            const data = await response.json();
            
            const setBadge = (id, value) => {
                const el = document.getElementById(id);
                if (value) {
                    el.innerText = 'Yes';
                    el.className = 'badge success';
                } else {
                    el.innerText = 'No';
                    el.className = 'badge fail';
                }
            };
            
            setBadge('habitGym', data.gym_completed);
            setBadge('habitMeals', data.meals_completed);
            setBadge('habitSteps', data.steps_target_reached);
            setBadge('habitScreen', data.screen_time_under_control);
            
            const score = data.habit_score;
            document.getElementById('habitScoreValue').innerText = `${score}%`;
            const circle = document.getElementById('habitScoreCircle');
            circle.style.background = `conic-gradient(var(--accent) ${score * 3.6}deg, var(--bg-primary) 0deg)`;
        } catch (error) {
            console.error('Error fetching habits:', error);
        }
    }
    
    async function fetchWeeklyGraphs() {
        try {
            const response = await fetch('/api/weekly_graphs');
            const data = await response.json();
            window.graphData = data;
            initChart('calories');
        } catch (error) {
            console.error('Error fetching graphs:', error);
        }
    }
    
    function initChart(type) {
        const ctx = document.getElementById('weeklyChart').getContext('2d');
        const data = window.graphData;
        if (!data) return;
        
        let chartData = [];
        let label = '';
        let color = '#3b82f6';
        
        switch(type) {
            case 'calories':
                chartData = data.calories;
                label = 'Calories (kcal)';
                color = '#f97316';
                break;
            case 'weight':
                chartData = data.weight;
                label = 'Weight (kg)';
                color = '#10b981';
                break;
            case 'protein':
                chartData = data.protein;
                label = 'Protein (g)';
                color = '#8b5cf6';
                break;
            case 'consistency':
                chartData = data.consistency;
                label = 'Workout Days';
                color = '#ec489a';
                break;
            case 'steps':
                chartData = data.steps;
                label = 'Steps';
                color = '#06b6d4';
                break;
        }
        
        if (weeklyChart) {
            weeklyChart.destroy();
        }
        
        weeklyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: label,
                    data: chartData,
                    borderColor: color,
                    backgroundColor: color + '20',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: color,
                    pointBorderColor: '#fff',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: getComputedStyle(document.body).getPropertyValue('--text-primary') }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(128, 128, 128, 0.1)' },
                        ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-secondary') }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-secondary') }
                    }
                }
            }
        });
    }
    
    function updateChart(type) {
        if (window.graphData) {
            initChart(type);
        }
    }
});