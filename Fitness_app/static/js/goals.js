// static/js/goals.js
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
    
    // Fetch current goals
    try {
        const response = await fetch('/api/goals');
        const goals = await response.json();
        
        document.getElementById('caloriesGoal').value = goals.daily_calories;
        document.getElementById('proteinGoal').value = goals.protein_goal;
        document.getElementById('stepsGoal').value = goals.step_goal;
        document.getElementById('weightGoal').value = goals.weight_goal;
        
        // Set preview values (assuming 50% for preview)
        updatePreview('caloriesGoal', 'previewCalories', 'caloriesPreviewText');
        updatePreview('proteinGoal', 'previewProtein', 'proteinPreviewText');
        updatePreview('stepsGoal', 'previewSteps', 'stepsPreviewText');
        updatePreview('weightGoal', 'previewWeight', 'weightPreviewText');
        
    } catch (error) {
        console.error('Error fetching goals:', error);
    }
    
    // Add input listeners for preview
    document.getElementById('caloriesGoal').addEventListener('input', () => updatePreview('caloriesGoal', 'previewCalories', 'caloriesPreviewText'));
    document.getElementById('proteinGoal').addEventListener('input', () => updatePreview('proteinGoal', 'previewProtein', 'proteinPreviewText'));
    document.getElementById('stepsGoal').addEventListener('input', () => updatePreview('stepsGoal', 'previewSteps', 'stepsPreviewText'));
    document.getElementById('weightGoal').addEventListener('input', () => updatePreview('weightGoal', 'previewWeight', 'weightPreviewText'));
    
    function updatePreview(inputId, fillId, textId) {
        const value = parseFloat(document.getElementById(inputId).value) || 0;
        // For preview, assume 50% of goal is achieved
        const previewPercent = 50;
        const fillElement = document.getElementById(fillId);
        const textElement = document.getElementById(textId);
        
        fillElement.style.width = `${previewPercent}%`;
        textElement.innerText = `${previewPercent}%`;
    }
    
    // Save goals
    const saveBtn = document.getElementById('saveGoals');
    const messageDiv = document.getElementById('goalsMessage');
    
    saveBtn.addEventListener('click', async () => {
        const goalsData = {
            daily_calories: parseFloat(document.getElementById('caloriesGoal').value) || 2000,
            protein_goal: parseFloat(document.getElementById('proteinGoal').value) || 150,
            step_goal: parseInt(document.getElementById('stepsGoal').value) || 10000,
            weight_goal: parseFloat(document.getElementById('weightGoal').value) || 70
        };
        
        try {
            const response = await fetch('/api/goals', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(goalsData)
            });
            
            const result = await response.json();
            
            if (result.status === 'success') {
                messageDiv.innerHTML = '<div class="message success">✅ Goals saved successfully!</div>';
                setTimeout(() => {
                    messageDiv.innerHTML = '';
                }, 3000);
            } else {
                messageDiv.innerHTML = '<div class="message error">❌ Failed to save goals.</div>';
            }
        } catch (error) {
            messageDiv.innerHTML = '<div class="message error">❌ Error saving goals.</div>';
        }
    });
});