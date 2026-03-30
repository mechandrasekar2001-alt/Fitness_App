
// static/js/daily.js
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('dailyEntryForm');
    const messageDiv = document.getElementById('formMessage');
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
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
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            date: document.getElementById('date').value,
            calories: document.getElementById('calories').value || 0,
            protein: document.getElementById('protein').value || 0,
            carbs: document.getElementById('carbs').value || 0,
            fat: document.getElementById('fat').value || 0,
            water: document.getElementById('water').value || 0,
            steps: document.getElementById('steps').value || 0,
            screen_time: document.getElementById('screen_time').value || 0,
            reading_time: document.getElementById('reading_time').value || 0,
            sleep: document.getElementById('sleep').value || 0,
            workout_done: document.getElementById('workout_done').checked,
            weight: document.getElementById('weight').value || 0
        };
        
        try {
            const response = await fetch('/api/submit_entry', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.status === 'success') {
                messageDiv.innerHTML = '<div class="message success">✅ Data saved successfully!</div>';
                form.reset();
                document.getElementById('date').value = today;
                setTimeout(() => {
                    messageDiv.innerHTML = '';
                }, 3000);
            } else {
                messageDiv.innerHTML = `<div class="message error">❌ Error: ${result.message}</div>`;
            }
        } catch (error) {
            messageDiv.innerHTML = '<div class="message error">❌ Failed to save data. Please try again.</div>';
        }
    });
    
    // Reset button
    const resetBtn = document.querySelector('button[type="reset"]');
    resetBtn.addEventListener('click', () => {
        form.reset();
        document.getElementById('date').value = today;
    });
});