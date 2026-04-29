// ===== DIETX FITNESS APP - MAIN SCRIPT =====

// Global variables
let currentUserData = null;

// ===== USER PROFILE FUNCTIONS =====

// Save user details from BMI form
function saveUserDetails(event) {
    event.preventDefault();
    
    // Get form values
    const age = +document.getElementById('age').value;
    const gender = document.getElementById('gender').value;
    const height = +document.getElementById('height').value;
    const weight = +document.getElementById('weight').value;
    const goal = document.getElementById('goal').value;
    const dietType = document.getElementById('dietType').value;
    const activity = document.getElementById('activity').value;
    
    // Validate form
    if (!age || !gender || !height || !weight || !goal || !dietType || !activity) {
        alert("Please fill all fields!");
        return false;
    }
    
    // Create user data object
    const userData = {
        age: age,
        gender: gender,
        height: height,
        weight: weight,
        goal: goal,
        dietType: dietType,
        activity: activity,
        timestamp: new Date().getTime(),
        lastUpdated: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem('userDetails', JSON.stringify(userData));
    currentUserData = userData;
    
    // Calculate and display results
    calculateAndDisplayResults(userData);
    
    alert("Profile saved successfully! Your data will be used across all pages.");
    return true;
}

// Get user details from localStorage
function getUserDetails() {
    if (currentUserData) {
        return currentUserData;
    }
    
    const savedData = localStorage.getItem('userDetails');
    if (savedData) {
        currentUserData = JSON.parse(savedData);
        return currentUserData;
    }
    
    return null;
}

// Populate form with saved data
function populateForm(userData) {
    if (!userData) return;
    
    document.getElementById('age').value = userData.age || '';
    document.getElementById('gender').value = userData.gender || '';
    document.getElementById('height').value = userData.height || '';
    document.getElementById('weight').value = userData.weight || '';
    document.getElementById('goal').value = userData.goal || '';
    document.getElementById('dietType').value = userData.dietType || '';
    document.getElementById('activity').value = userData.activity || '';
}

// ===== BMI CALCULATION FUNCTIONS =====

// Calculate BMI
function calculateBMI(weight, height) {
    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);
    return Math.round(bmi * 10) / 10; // Round to 1 decimal place
}

// Get body type based on BMI
function getBodyType(bmi) {
    if (bmi < 18.5) {
        return {
            type: 'Underweight',
            color: '#FFD700',
            advice: 'You should focus on gaining healthy weight. Consider increasing your calorie intake with nutrient-dense foods and strength training.'
        };
    } else if (bmi < 24.9) {
        return {
            type: 'Normal',
            color: '#00ff7f',
            advice: 'Great! You have a healthy weight. Focus on maintaining your current weight with balanced nutrition and regular exercise.'
        };
    } else if (bmi < 29.9) {
        return {
            type: 'Overweight',
            color: '#FFA500',
            advice: 'Consider a weight loss plan with calorie deficit, regular cardio, and strength training. Focus on sustainable lifestyle changes.'
        };
    } else {
        return {
            type: 'Obese',
            color: '#ff4444',
            advice: 'It\'s important to focus on weight loss for health improvement. Consult with a healthcare professional and consider a structured weight loss program.'
        };
    }
}

// Calculate daily calories using Harris-Benedict equation
function getCalories(bmi, goal, gender, activity) {
    // BMR calculation
    let bmr;
    if (gender === 'male') {
        bmr = 10 * 70 + 6.25 * 175 - 5 * 30 + 5; // Example calculation
    } else {
        bmr = 10 * 70 + 6.25 * 175 - 5 * 30 - 161; // Example calculation
    }
    
    // Activity multipliers
    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725
    };
    
    const multiplier = activityMultipliers[activity] || 1.2;
    let maintenanceCalories = Math.round(bmr * multiplier);
    
    // Adjust based on goal
    if (goal === 'lose') {
        return maintenanceCalories - 500; // 500 calorie deficit for ~0.5kg/week loss
    } else if (goal === 'gain') {
        return maintenanceCalories + 500; // 500 calorie surplus for ~0.5kg/week gain
    } else {
        return maintenanceCalories; // Maintenance
    }
}

// Calculate and display BMI results
function calculateAndDisplayResults(userData) {
    const { weight, height, goal, gender, activity } = userData;
    
    // Calculate BMI
    const bmi = calculateBMI(weight, height);
    const bodyType = getBodyType(bmi);
    const calories = getCalories(bmi, goal, gender, activity);
    
    // Update result display
    document.getElementById('bmiScore').textContent = bmi;
    document.getElementById('bodyType').textContent = bodyType.type;
    document.getElementById('bodyType').className = bodyType.type.toLowerCase();
    document.getElementById('dailyCalories').textContent = `${calories} kcal`;
    
    // Set weekly goal based on BMI
    let weeklyGoal = '';
    if (bmi < 18.5) {
        weeklyGoal = 'Gain 0.25-0.5 kg/week';
    } else if (bmi < 24.9) {
        weeklyGoal = 'Maintain current weight';
    } else {
        weeklyGoal = 'Lose 0.5-1 kg/week';
    }
    document.getElementById('weeklyGoal').textContent = weeklyGoal;
    
    // Update BMI status bar
    let statusWidth = 0;
    if (bmi < 18.5) {
        statusWidth = (bmi / 18.5) * 20;
    } else if (bmi < 24.9) {
        statusWidth = 20 + ((bmi - 18.5) / (24.9 - 18.5)) * 20;
    } else if (bmi < 29.9) {
        statusWidth = 40 + ((bmi - 24.9) / (29.9 - 24.9)) * 20;
    } else {
        statusWidth = 60 + Math.min(((bmi - 29.9) / 10) * 40, 40);
    }
    
    document.getElementById('statusFill').style.width = `${statusWidth}%`;
    document.getElementById('resultAdvice').textContent = bodyType.advice;
    
    // Show result section
    document.getElementById('bmiResult').style.display = 'block';
}

// ===== DIET PLAN FUNCTIONS =====

// Generate diet plan based on user data
function generateDietPlan() {
    const userData = getUserDetails();
    if (!userData) return;
    
    const { goal, dietType } = userData;
    const bmi = calculateBMI(userData.weight, userData.height);
    const calories = getCalories(bmi, goal, userData.gender, userData.activity);
    
    // Define food options based on diet type and goal
    const foodOptions = {
        veg: {
            lose: {
                Breakfast: ['Oats with fruits and nuts', 'Vegetable poha', 'Multigrain toast with avocado', 'Besan chilla with vegetables'],
                Lunch: ['Brown rice with dal and vegetables', 'Quinoa salad with chickpeas', 'Vegetable khichdi with raita', 'Whole wheat roti with paneer sabzi'],
                Snacks: ['Fruit bowl', 'Roasted chana', 'Yogurt with flax seeds', 'Green tea with nuts'],
                Dinner: ['Vegetable soup', 'Grilled tofu with vegetables', 'Dal with roti', 'Vegetable salad with quinoa']
            },
            maintain: {
                Breakfast: ['Oats with milk and fruits', 'Vegetable upma', 'Idli with sambar', 'Paratha with curd'],
                Lunch: ['Rice with sambar and vegetables', 'Paneer butter masala with roti', 'Vegetable biryani with raita', 'Rajma chawal'],
                Snacks: ['Smoothie', 'Fruit chaat', 'Milk with turmeric', 'Roasted makhana'],
                Dinner: ['Dal tadka with roti', 'Vegetable curry with rice', 'Pasta with vegetables', 'Khichdi with papad']
            },
            gain: {
                Breakfast: ['Oats with peanut butter and banana', 'Paneer paratha', 'Milkshake with nuts', 'Vegetable sandwich with cheese'],
                Lunch: ['Rice with dal and extra ghee', 'Paneer tikka with naan', 'Vegetable pulao with raita', 'Chole bhature'],
                Snacks: ['Protein shake', 'Dry fruits mix', 'Cheese toast', 'Banana with peanut butter'],
                Dinner: ['Paneer curry with roti', 'Vegetable noodles with tofu', 'Dal makhani with rice', 'Mixed vegetable sabzi with extra oil']
            }
        },
        nonveg: {
            lose: {
                Breakfast: ['Egg white omelette with vegetables', 'Greek yogurt with berries', 'Chicken sausage with whole wheat toast', 'Protein smoothie'],
                Lunch: ['Grilled chicken with quinoa', 'Fish curry with brown rice', 'Turkey salad', 'Egg curry with roti'],
                Snacks: ['Boiled eggs', 'Protein bar', 'Cottage cheese with fruits', 'Green tea'],
                Dinner: ['Baked fish with vegetables', 'Chicken soup', 'Egg salad', 'Grilled chicken with salad']
            },
            maintain: {
                Breakfast: ['Scrambled eggs with toast', 'Chicken sandwich', 'Omelette with cheese', 'Yogurt with honey and nuts'],
                Lunch: ['Chicken rice bowl', 'Fish fry with vegetables', 'Egg biryani', 'Mutton curry with roti'],
                Snacks: ['Protein shake', 'Chicken salad', 'Boiled eggs with salt', 'Fruit with yogurt'],
                Dinner: ['Grilled chicken with mashed potatoes', 'Fish curry with rice', 'Egg curry with roti', 'Chicken stir fry']
            },
            gain: {
                Breakfast: ['Eggs with bacon and toast', 'Chicken breast with avocado', 'Protein pancakes', 'Milkshake with protein powder'],
                Lunch: ['Chicken breast with rice and vegetables', 'Steak with potatoes', 'Fish curry with extra rice', 'Mutton biryani'],
                Snacks: ['Mass gainer shake', 'Chicken wrap', 'Egg muffins', 'Protein bars'],
                Dinner: ['Salmon with sweet potato', 'Chicken curry with naan', 'Beef stew with bread', 'Grilled fish with quinoa']
            }
        }
    };
    
    // Get food options for user's goal and diet type
    const foods = foodOptions[dietType][goal];
    
    // Calculate calories per meal
    const mealCalories = Math.round(calories / 4);
    
    // Days of the week
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    // Get container
    const container = document.getElementById('dietPlanContainer');
    if (!container) return;
    
    // Clear container
    container.innerHTML = '';
    
    // Create diet plan for each day
    days.forEach((day, index) => {
        const dayCard = document.createElement('div');
        dayCard.className = 'diet-day-card';
        dayCard.dataset.day = day.toLowerCase();
        
        // Randomly select foods for each meal
        const breakfast = foods.Breakfast[Math.floor(Math.random() * foods.Breakfast.length)];
        const lunch = foods.Lunch[Math.floor(Math.random() * foods.Lunch.length)];
        const snacks = foods.Snacks[Math.floor(Math.random() * foods.Snacks.length)];
        const dinner = foods.Dinner[Math.floor(Math.random() * foods.Dinner.length)];
        
        dayCard.innerHTML = `
            <div class="day-header">
                <h3>${day}</h3>
                <span class="day-calories">${calories} kcal</span>
            </div>
            <div class="meal-list">
                <div class="meal-item">
                    <h4><i class="fas fa-sun"></i> Breakfast</h4>
                    <p class="meal-foods">${breakfast}</p>
                    <p class="meal-calories">~${mealCalories} calories</p>
                </div>
                <div class="meal-item">
                    <h4><i class="fas fa-utensils"></i> Lunch</h4>
                    <p class="meal-foods">${lunch}</p>
                    <p class="meal-calories">~${mealCalories} calories</p>
                </div>
                <div class="meal-item">
                    <h4><i class="fas fa-apple-alt"></i> Snacks</h4>
                    <p class="meal-foods">${snacks}</p>
                    <p class="meal-calories">~${mealCalories} calories</p>
                </div>
                <div class="meal-item">
                    <h4><i class="fas fa-moon"></i> Dinner</h4>
                    <p class="meal-foods">${dinner}</p>
                    <p class="meal-calories">~${mealCalories} calories</p>
                </div>
            </div>
        `;
        
        container.appendChild(dayCard);
    });
}

// Update nutrition summary
function updateNutritionSummary(userData) {
    if (!userData) return;
    
    const bmi = calculateBMI(userData.weight, userData.height);
    const calories = getCalories(bmi, userData.goal, userData.gender, userData.activity);
    
    // Calculate macros (simplified)
    const protein = Math.round((calories * 0.3) / 4); // 30% calories from protein
    const carbs = Math.round((calories * 0.4) / 4); // 40% calories from carbs
    const fats = Math.round((calories * 0.3) / 9); // 30% calories from fats
    
    // Update display
    const totalCaloriesEl = document.getElementById('totalCalories');
    const proteinAmountEl = document.getElementById('proteinAmount');
    const carbsAmountEl = document.getElementById('carbsAmount');
    const fatsAmountEl = document.getElementById('fatsAmount');
    
    if (totalCaloriesEl) totalCaloriesEl.textContent = `${calories} kcal`;
    if (proteinAmountEl) proteinAmountEl.textContent = `${protein}g`;
    if (carbsAmountEl) carbsAmountEl.textContent = `${carbs}g`;
    if (fatsAmountEl) fatsAmountEl.textContent = `${fats}g`;
}

// ===== WORKOUT FUNCTIONS =====

// Generate workout plan
function generateWorkout(week = 1) {
    const userData = getUserDetails();
    if (!userData) return;
    
    const { goal } = userData;
    
    // Define workout plans for different goals
    const workoutPlans = {
        lose: {
            name: 'Weight Loss & Cardio Focus',
            description: 'Focus on burning calories and improving cardiovascular health',
            days: {
                Monday: [
                    { name: 'Warm-up: Jumping Jacks', sets: '3', reps: '30 sec', rest: '30 sec' },
                    { name: 'Burpees', sets: '4', reps: '15', rest: '45 sec' },
                    { name: 'Mountain Climbers', sets: '3', reps: '30 sec', rest: '30 sec' },
                    { name: 'High Knees', sets: '3', reps: '30 sec', rest: '30 sec' },
                    { name: 'Plank', sets: '3', reps: '45 sec', rest: '30 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Tuesday: [
                    { name: 'Warm-up: Dynamic Stretching', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Running/Jogging', sets: '1', reps: '30 min', rest: '0' },
                    { name: 'Jump Rope', sets: '3', reps: '2 min', rest: '1 min' },
                    { name: 'Cool-down: Walking', sets: '1', reps: '5 min', rest: '0' }
                ],
                Wednesday: [
                    { name: 'Warm-up: Jumping Jacks', sets: '3', reps: '30 sec', rest: '30 sec' },
                    { name: 'Squat Jumps', sets: '4', reps: '15', rest: '45 sec' },
                    { name: 'Lunges', sets: '3', reps: '12 each leg', rest: '30 sec' },
                    { name: 'Push-ups', sets: '3', reps: 'Max reps', rest: '45 sec' },
                    { name: 'Bicycle Crunches', sets: '3', reps: '20', rest: '30 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Thursday: [
                    { name: 'Rest or Active Recovery', sets: '1', reps: '30 min', rest: '0' },
                    { name: 'Light Walking or Yoga', sets: '1', reps: '30 min', rest: '0' }
                ],
                Friday: [
                    { name: 'Warm-up: Dynamic Stretching', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Cycling/Spinning', sets: '1', reps: '30 min', rest: '0' },
                    { name: 'Stair Climbing', sets: '3', reps: '5 min', rest: '2 min' },
                    { name: 'Cool-down: Walking', sets: '1', reps: '5 min', rest: '0' }
                ],
                Saturday: [
                    { name: 'Warm-up: Jumping Jacks', sets: '3', reps: '30 sec', rest: '30 sec' },
                    { name: 'Box Jumps', sets: '4', reps: '12', rest: '45 sec' },
                    { name: 'Plank Variations', sets: '3', reps: '45 sec each', rest: '30 sec' },
                    { name: 'Russian Twists', sets: '3', reps: '20', rest: '30 sec' },
                    { name: 'Leg Raises', sets: '3', reps: '15', rest: '30 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Sunday: [
                    { name: 'Complete Rest Day', sets: '1', reps: 'Full day', rest: '0' },
                    { name: 'Focus on recovery and nutrition', sets: '1', reps: 'All day', rest: '0' }
                ]
            }
        },
        maintain: {
            name: 'Strength & Maintenance',
            description: 'Focus on maintaining strength and overall fitness',
            days: {
                Monday: [
                    { name: 'Warm-up: Dynamic Stretching', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Push-ups', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Dumbbell Rows', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Shoulder Press', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Tricep Dips', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Tuesday: [
                    { name: 'Warm-up: Light Cardio', sets: '1', reps: '10 min', rest: '0' },
                    { name: 'Squats', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Lunges', sets: '3', reps: '12 each leg', rest: '60 sec' },
                    { name: 'Leg Press', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Calf Raises', sets: '3', reps: '15-20', rest: '60 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Wednesday: [
                    { name: 'Active Recovery', sets: '1', reps: '30 min', rest: '0' },
                    { name: 'Yoga or Light Swimming', sets: '1', reps: '30 min', rest: '0' }
                ],
                Thursday: [
                    { name: 'Warm-up: Dynamic Stretching', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Bench Press', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Pull-ups/Lat Pulldowns', sets: '4', reps: '10-12', rest: '60 sec' },
                    { name: 'Bicep Curls', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Tricep Extensions', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Friday: [
                    { name: 'Warm-up: Light Cardio', sets: '1', reps: '10 min', rest: '0' },
                    { name: 'Deadlifts', sets: '4', reps: '10-12', rest: '90 sec' },
                    { name: 'Leg Curls', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Plank', sets: '3', reps: '60 sec', rest: '30 sec' },
                    { name: 'Russian Twists', sets: '3', reps: '20', rest: '30 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Saturday: [
                    { name: 'Cardio Day', sets: '1', reps: '30-45 min', rest: '0' },
                    { name: 'Running, Cycling, or Swimming', sets: '1', reps: '30-45 min', rest: '0' }
                ],
                Sunday: [
                    { name: 'Complete Rest Day', sets: '1', reps: 'Full day', rest: '0' }
                ]
            }
        },
        gain: {
            name: 'Muscle Building & Strength',
            description: 'Focus on building muscle mass and increasing strength',
            days: {
                Monday: [
                    { name: 'Warm-up: Dynamic Stretching', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Bench Press', sets: '5', reps: '8-10', rest: '90 sec' },
                    { name: 'Incline Dumbbell Press', sets: '4', reps: '8-10', rest: '90 sec' },
                    { name: 'Cable Flyes', sets: '3', reps: '10-12', rest: '60 sec' },
                    { name: 'Tricep Pushdowns', sets: '3', reps: '10-12', rest: '60 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Tuesday: [
                    { name: 'Warm-up: Light Cardio', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Barbell Rows', sets: '5', reps: '8-10', rest: '90 sec' },
                    { name: 'Pull-ups/Lat Pulldowns', sets: '4', reps: '8-10', rest: '90 sec' },
                    { name: 'Seated Cable Rows', sets: '3', reps: '10-12', rest: '60 sec' },
                    { name: 'Face Pulls', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Bicep Curls', sets: '3', reps: '10-12', rest: '60 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Wednesday: [
                    { name: 'Active Recovery', sets: '1', reps: '30 min', rest: '0' },
                    { name: 'Light Cardio or Mobility Work', sets: '1', reps: '30 min', rest: '0' }
                ],
                Thursday: [
                    { name: 'Warm-up: Dynamic Stretching', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Squats', sets: '5', reps: '8-10', rest: '120 sec' },
                    { name: 'Leg Press', sets: '4', reps: '10-12', rest: '90 sec' },
                    { name: 'Leg Extensions', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Leg Curls', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Calf Raises', sets: '4', reps: '15-20', rest: '60 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Friday: [
                    { name: 'Warm-up: Light Cardio', sets: '1', reps: '5 min', rest: '0' },
                    { name: 'Overhead Press', sets: '5', reps: '8-10', rest: '90 sec' },
                    { name: 'Lateral Raises', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Front Raises', sets: '3', reps: '12-15', rest: '60 sec' },
                    { name: 'Shrugs', sets: '4', reps: '12-15', rest: '60 sec' },
                    { name: 'Abs: Plank & Leg Raises', sets: '3', reps: '60 sec/15', rest: '30 sec' },
                    { name: 'Cool-down: Stretching', sets: '1', reps: '5 min', rest: '0' }
                ],
                Saturday: [
                    { name: 'Weak Point Training', sets: '1', reps: '60 min', rest: '0' },
                    { name: 'Focus on lagging muscle groups', sets: '1', reps: '60 min', rest: '0' }
                ],
                Sunday: [
                    { name: 'Complete Rest Day', sets: '1', reps: 'Full day', rest: '0' }
                ]
            }
        }
    };
    
    // Get workout plan for user's goal
    const plan = workoutPlans[goal];
    
    // Adjust for week progression
    const weekMultiplier = 1 + (week - 1) * 0.1; // Increase intensity by 10% each week
    
    // Get container
    const container = document.getElementById('workoutContainer');
    if (!container) return;
    
    // Clear container
    container.innerHTML = '';
    
    // Create workout cards for each day
    Object.entries(plan.days).forEach(([day, exercises]) => {
        const dayCard = document.createElement('div');
        dayCard.className = 'workout-day-card';
        
        let exercisesHTML = '';
        exercises.forEach(exercise => {
            // Adjust reps based on week
            let adjustedReps = exercise.reps;
            if (exercise.reps.includes('sec') || exercise.reps.includes('min')) {
                // For time-based exercises, increase duration
                const timeMatch = exercise.reps.match(/(\d+)\s*(sec|min)/);
                if (timeMatch) {
                    const time = parseInt(timeMatch[1]);
                    const unit = timeMatch[2];
                    const adjustedTime = Math.round(time * weekMultiplier);
                    adjustedReps = `${adjustedTime} ${unit}`;
                }
            } else if (exercise.reps.includes('-')) {
                // For rep ranges, increase both numbers
                const repMatch = exercise.reps.match(/(\d+)-(\d+)/);
                if (repMatch) {
                    const minReps = Math.round(parseInt(repMatch[1]) * weekMultiplier);
                    const maxReps = Math.round(parseInt(repMatch[2]) * weekMultiplier);
                    adjustedReps = `${minReps}-${maxReps}`;
                }
            } else if (!isNaN(parseInt(exercise.reps))) {
                // For single rep numbers, increase
                const reps = parseInt(exercise.reps);
                adjustedReps = Math.round(reps * weekMultiplier).toString();
            }
            
            exercisesHTML += `
                <div class="workout-item">
                    <h4>${exercise.name}</h4>
                    <div class="workout-details">
                        <div class="workout-detail">
                            <span class="detail-label">Sets</span>
                            <span class="detail-value">${exercise.sets}</span>
                        </div>
                        <div class="workout-detail">
                            <span class="detail-label">Reps/Time</span>
                            <span class="detail-value">${adjustedReps}</span>
                        </div>
                        <div class="workout-detail">
                            <span class="detail-label">Rest</span>
                            <span class="detail-value">${exercise.rest}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        dayCard.innerHTML = `
            <div class="day-header">
                <h3>${day}</h3>
                <span class="day-calories">${exercises.length} exercises</span>
            </div>
            <div class="day-workouts">
                ${exercisesHTML}
            </div>
        `;
        
        container.appendChild(dayCard);
    });
}

// Load exercise library
function loadExerciseLibrary() {
    const exercises = [
        {
            name: 'Push-ups',
            category: 'strength',
            muscles: ['Chest', 'Triceps', 'Shoulders'],
            instructions: 'Place hands shoulder-width apart, keep body straight, lower chest to ground, push back up.'
        },
        {
            name: 'Squats',
            category: 'strength',
            muscles: ['Quadriceps', 'Hamstrings', 'Glutes'],
            instructions: 'Feet shoulder-width apart, lower hips back and down, keep chest up, return to start.'
        },
        {
            name: 'Plank',
            category: 'strength',
            muscles: ['Core', 'Shoulders', 'Back'],
            instructions: 'Forearms on ground, body straight, hold position without sagging hips.'
        },
        {
            name: 'Running',
            category: 'cardio',
            muscles: ['Legs', 'Core', 'Cardiovascular'],
            instructions: 'Maintain steady pace, proper running form, breathe rhythmically.'
        },
        {
            name: 'Jumping Jacks',
            category: 'cardio',
            muscles: ['Full Body', 'Cardiovascular'],
            instructions: 'Jump while spreading legs and raising arms overhead, return to start position.'
        },
        {
            name: 'Burpees',
            category: 'cardio',
            muscles: ['Full Body', 'Cardiovascular'],
            instructions: 'Squat down, kick feet back to plank, do push-up, return to squat, jump up.'
        },
        {
            name: 'Yoga Stretches',
            category: 'flexibility',
            muscles: ['Full Body Flexibility'],
            instructions: 'Hold gentle stretches, focus on breathing, don\'t bounce, relax into stretches.'
        },
        {
            name: 'Dynamic Stretching',
            category: 'flexibility',
            muscles: ['Full Body Mobility'],
            instructions: 'Move through range of motion, don\'t hold stretches, prepare muscles for activity.'
        }
    ];
    
    const container = document.getElementById('exerciseLibrary');
    if (!container) return;
    
    container.innerHTML = '';
    
    exercises.forEach(exercise => {
        const card = document.createElement('div');
        card.className = 'exercise-card';
        card.dataset.category = exercise.category;
        
        const musclesHTML = exercise.muscles.map(muscle => 
            `<span class="muscle-tag">${muscle}</span>`
        ).join('');
        
        card.innerHTML = `
            <h4>${exercise.name}</h4>
            <div class="exercise-muscles">
                ${musclesHTML}
            </div>
            <p class="exercise-instructions">${exercise.instructions}</p>
        `;
        
        container.appendChild(card);
    });
}

// ===== PROGRESS TRACKER FUNCTIONS =====

// These functions are implemented in the progress.html page script

// ===== MOTIVATION FUNCTIONS =====

// These functions are implemented in the motivation.html page script

// ===== INITIALIZATION =====

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the home page
    if (document.getElementById('bmiForm')) {
        // Load saved user data if exists
        const userData = getUserDetails();
        if (userData) {
            populateForm(userData);
            calculateAndDisplayResults(userData);
        }
        
        // Setup form submission
        document.getElementById('bmiForm').addEventListener('submit', saveUserDetails);
    }
    
    // Initialize diet page if present
    if (document.getElementById('dietPlanContainer')) {
        const userData = getUserDetails();
        if (userData) {
            generateDietPlan();
            updateNutritionSummary(userData);
        }
    }
    
    // Initialize workout page if present
    if (document.getElementById('workoutContainer')) {
        generateWorkout();
        loadExerciseLibrary();
    }
    
    // Mobile menu toggle for all pages
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!event.target.closest('.navbar') && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });
    }
    
    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });
    });
});

// ===== UTILITY FUNCTIONS =====

// Format date
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Get current week number
function getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

// Generate random number in range
function randomInRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}