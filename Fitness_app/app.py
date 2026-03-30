# app.py
import os
from datetime import datetime, timedelta
from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func, extract
import json
from collections import defaultdict

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///fitness_tracker.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Database Models
class DailyEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, unique=True, nullable=False)
    calories = db.Column(db.Float, default=0)
    protein = db.Column(db.Float, default=0)
    carbs = db.Column(db.Float, default=0)
    fat = db.Column(db.Float, default=0)
    water = db.Column(db.Float, default=0)
    steps = db.Column(db.Integer, default=0)
    screen_time = db.Column(db.Float, default=0)
    reading_time = db.Column(db.Float, default=0)
    sleep = db.Column(db.Float, default=0)
    workout_done = db.Column(db.Boolean, default=False)
    weight = db.Column(db.Float, default=0)

class Goal(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    daily_calories = db.Column(db.Float, default=2000)
    protein_goal = db.Column(db.Float, default=150)
    step_goal = db.Column(db.Integer, default=10000)
    weight_goal = db.Column(db.Float, default=70)

with app.app_context():
    db.create_all()
    # Initialize default goals if none exist
    if Goal.query.count() == 0:
        default_goal = Goal(daily_calories=2000, protein_goal=150, step_goal=10000, weight_goal=70)
        db.session.add(default_goal)
        db.session.commit()

# Routes
@app.route('/')
def index():
    return render_template('dashboard.html')

@app.route('/daily')
def daily_entry():
    return render_template('daily_entry.html')

@app.route('/analytics')
def analytics():
    return render_template('analytics.html')

@app.route('/goals')
def goals():
    return render_template('goals.html')

# API Endpoints
@app.route('/api/today_stats')
def today_stats():
    today = datetime.now().date()
    entry = DailyEntry.query.filter_by(date=today).first()
    goals = Goal.query.first()
    
    if not entry:
        return jsonify({
            'exists': False,
            'goals': {
                'calories': goals.daily_calories,
                'protein': goals.protein_goal,
                'steps': goals.step_goal,
                'weight': goals.weight_goal
            }
        })
    
    return jsonify({
        'exists': True,
        'stats': {
            'calories': entry.calories,
            'protein': entry.protein,
            'carbs': entry.carbs,
            'fat': entry.fat,
            'water': entry.water,
            'steps': entry.steps,
            'screen_time': entry.screen_time,
            'reading_time': entry.reading_time,
            'sleep': entry.sleep,
            'workout_done': entry.workout_done,
            'weight': entry.weight
        },
        'goals': {
            'calories': goals.daily_calories,
            'protein': goals.protein_goal,
            'steps': goals.step_goal,
            'weight': goals.weight_goal
        }
    })

@app.route('/api/daily_habits')
def daily_habits():
    today = datetime.now().date()
    entry = DailyEntry.query.filter_by(date=today).first()
    goals = Goal.query.first()
    
    if not entry:
        return jsonify({
            'gym_completed': False,
            'meals_completed': False,
            'steps_target_reached': False,
            'screen_time_under_control': False,
            'habit_score': 0
        })
    
    gym = entry.workout_done
    meals = entry.calories >= goals.daily_calories * 0.8
    steps_target = entry.steps >= goals.step_goal
    screen_control = entry.screen_time <= 4
    
    # Calculate habit score based on 4 metrics
    score = sum([gym, meals, steps_target, screen_control]) * 25
    
    return jsonify({
        'gym_completed': gym,
        'meals_completed': meals,
        'steps_target_reached': steps_target,
        'screen_time_under_control': screen_control,
        'habit_score': score
    })

@app.route('/api/weekly_graphs')
def weekly_graphs():
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=6)
    entries = DailyEntry.query.filter(DailyEntry.date >= start_date, DailyEntry.date <= end_date).order_by(DailyEntry.date).all()
    
    # Create a dict for all dates in range
    date_range = [start_date + timedelta(days=i) for i in range(7)]
    data_dict = {entry.date: entry for entry in entries}
    
    labels = [d.strftime('%a') for d in date_range]
    
    calories_data = []
    weight_data = []
    protein_data = []
    consistency_data = []
    steps_data = []
    
    for d in date_range:
        entry = data_dict.get(d)
        if entry:
            calories_data.append(entry.calories)
            weight_data.append(entry.weight if entry.weight else 0)
            protein_data.append(entry.protein)
            consistency_data.append(1 if entry.workout_done else 0)
            steps_data.append(entry.steps)
        else:
            calories_data.append(0)
            weight_data.append(0)
            protein_data.append(0)
            consistency_data.append(0)
            steps_data.append(0)
    
    return jsonify({
        'labels': labels,
        'calories': calories_data,
        'weight': weight_data,
        'protein': protein_data,
        'consistency': consistency_data,
        'steps': steps_data
    })

@app.route('/api/submit_entry', methods=['POST'])
def submit_entry():
    try:
        data = request.json
        entry_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        
        entry = DailyEntry.query.filter_by(date=entry_date).first()
        if not entry:
            entry = DailyEntry(date=entry_date)
        
        entry.calories = float(data.get('calories', 0))
        entry.protein = float(data.get('protein', 0))
        entry.carbs = float(data.get('carbs', 0))
        entry.fat = float(data.get('fat', 0))
        entry.water = float(data.get('water', 0))
        entry.steps = int(data.get('steps', 0))
        entry.screen_time = float(data.get('screen_time', 0))
        entry.reading_time = float(data.get('reading_time', 0))
        entry.sleep = float(data.get('sleep', 0))
        entry.workout_done = data.get('workout_done', False)
        entry.weight = float(data.get('weight', 0))
        
        db.session.add(entry)
        db.session.commit()
        
        return jsonify({'status': 'success', 'message': 'Data saved successfully'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 400

@app.route('/api/analytics_data')
def analytics_data():
    # Get weekly data
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=27)  # 4 weeks
    entries = DailyEntry.query.filter(DailyEntry.date >= start_date).order_by(DailyEntry.date).all()
    
    # Prepare weekly aggregated data
    weekly_data = defaultdict(lambda: {
        'calories': 0, 'protein': 0, 'steps': 0, 'workouts': 0, 'weight': [], 'days': 0
    })
    
    for entry in entries:
        week_num = entry.date.isocalendar()[1]
        week_data = weekly_data[week_num]
        week_data['calories'] += entry.calories
        week_data['protein'] += entry.protein
        week_data['steps'] += entry.steps
        if entry.workout_done:
            week_data['workouts'] += 1
        if entry.weight > 0:
            week_data['weight'].append(entry.weight)
        week_data['days'] += 1
    
    # Format for chart
    weeks = sorted(weekly_data.keys())[-4:]  # Last 4 weeks
    weeks_labels = [f"Week {w}" for w in weeks]
    
    calories_avg = [weekly_data[w]['calories'] / max(weekly_data[w]['days'], 1) for w in weeks]
    protein_avg = [weekly_data[w]['protein'] / max(weekly_data[w]['days'], 1) for w in weeks]
    steps_avg = [weekly_data[w]['steps'] / max(weekly_data[w]['days'], 1) for w in weeks]
    workouts = [weekly_data[w]['workouts'] for w in weeks]
    
    # Calculate streak
    streak = 0
    current_date = datetime.now().date()
    for i in range(30):  # Check last 30 days
        check_date = current_date - timedelta(days=i)
        entry = DailyEntry.query.filter_by(date=check_date).first()
        if entry and entry.workout_done:
            streak += 1
        else:
            break
    
    # Calculate progress percentages
    goals = Goal.query.first()
    latest_entry = DailyEntry.query.order_by(DailyEntry.date.desc()).first()
    
    progress = {
        'calories': min(100, (latest_entry.calories / goals.daily_calories * 100) if latest_entry and goals.daily_calories > 0 else 0),
        'protein': min(100, (latest_entry.protein / goals.protein_goal * 100) if latest_entry and goals.protein_goal > 0 else 0),
        'steps': min(100, (latest_entry.steps / goals.step_goal * 100) if latest_entry and goals.step_goal > 0 else 0),
        'weight': 0
    }
    
    if latest_entry and goals.weight_goal > 0:
        weight_diff = goals.weight_goal - latest_entry.weight
        if weight_diff > 0:
            progress['weight'] = min(100, (weight_diff / goals.weight_goal * 100))
        else:
            progress['weight'] = 0
    
    return jsonify({
        'weekly': {
            'labels': weeks_labels,
            'calories': calories_avg,
            'protein': protein_avg,
            'steps': steps_avg,
            'workouts': workouts
        },
        'streak': streak,
        'progress': progress
    })

@app.route('/api/goals', methods=['GET', 'POST'])
def manage_goals():
    if request.method == 'POST':
        data = request.json
        goal = Goal.query.first()
        goal.daily_calories = float(data.get('daily_calories', 2000))
        goal.protein_goal = float(data.get('protein_goal', 150))
        goal.step_goal = int(data.get('step_goal', 10000))
        goal.weight_goal = float(data.get('weight_goal', 70))
        db.session.commit()
        return jsonify({'status': 'success', 'message': 'Goals updated'})
    
    goal = Goal.query.first()
    return jsonify({
        'daily_calories': goal.daily_calories,
        'protein_goal': goal.protein_goal,
        'step_goal': goal.step_goal,
        'weight_goal': goal.weight_goal
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
