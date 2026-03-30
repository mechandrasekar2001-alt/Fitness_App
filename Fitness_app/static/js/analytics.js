// static/js/analytics.js
document.addEventListener('DOMContentLoaded', async () => {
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
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Fetch analytics data
    try {
        const response = await fetch('/api/analytics_data');
        const data = await response.json();
        
        // Update streak
        document.getElementById('streakValue').innerText = data.streak;
        
        // Update progress bars
        document.getElementById('caloriesProgress').innerText = `${Math.round(data.progress.calories)}%`;
        document.getElementById('caloriesFill').style.width = `${Math.min(100, data.progress.calories)}%`;
        
        document.getElementById('proteinProgress').innerText = `${Math.round(data.progress.protein)}%`;
        document.getElementById('proteinFill').style.width = `${Math.min(100, data.progress.protein)}%`;
        
        document.getElementById('stepsProgress').innerText = `${Math.round(data.progress.steps)}%`;
        document.getElementById('stepsFill').style.width = `${Math.min(100, data.progress.steps)}%`;
        
        // Create charts
        createLineChart('caloriesChart', data.weekly.labels, data.weekly.calories, 'Calories (kcal)', '#f97316');
        createBarChart('proteinChart', data.weekly.labels, data.weekly.protein, 'Protein (g)', '#8b5cf6');
        createLineChart('stepsChart', data.weekly.labels, data.weekly.steps, 'Steps', '#10b981');
        createBarChart('workoutChart', data.weekly.labels, data.weekly.workouts, 'Workouts', '#ec489a');
        
    } catch (error) {
        console.error('Error fetching analytics:', error);
    }
    
    function createLineChart(canvasId, labels, data, label, color) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: data,
                    borderColor: color,
                    backgroundColor: color + '20',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: color,
                    pointBorderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'top' }
                }
            }
        });
    }
    
    function createBarChart(canvasId, labels, data, label, color) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: data,
                    backgroundColor: color,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'top' }
                }
            }
        });
    }
});