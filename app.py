from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import requests
import json
import os

app = Flask(__name__, static_folder='static')
CORS(app)

# IBM Watson AI Configuration
IBM_API_KEY = os.getenv("IBM_API_KEY")
IBM_PROJECT_ID = os.getenv("IBM_PROJECT_ID")
IBM_URL = os.getenv("IBM_URL", "https://us-south.ml.cloud.ibm.com")
IAM_URL = os.getenv("IAM_URL", "https://iam.cloud.ibm.com/identity/token")

def get_iam_token():
    """Get IBM IAM access token using API key."""
    if not IBM_API_KEY:
        raise RuntimeError("IBM_API_KEY is not configured.")
    headers = {"Content-Type": "application/x-www-form-urlencoded"}
    data = f"grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey={IBM_API_KEY}"
    response = requests.post(IAM_URL, headers=headers, data=data)
    if response.status_code == 200:
        return response.json().get("access_token")
    else:
        raise Exception(f"Failed to get IAM token: {response.text}")

def call_watsonx(prompt, max_tokens=800):
    """Call IBM WatsonX AI with a given prompt."""
    if not IBM_PROJECT_ID:
        raise RuntimeError("IBM_PROJECT_ID is not configured.")
    token = get_iam_token()
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "application/json"
    }
    payload = {
        "model_id": "ibm/granite-4-h-small",
        "input": prompt,
        "parameters": {
            "decoding_method": "greedy",
            "max_new_tokens": max_tokens,
            "min_new_tokens": 50,
            "stop_sequences": [],
            "repetition_penalty": 1.1,
            "temperature": 0.7
        },
        "project_id": IBM_PROJECT_ID
    }
    url = f"{IBM_URL}/ml/v1/text/generation?version=2023-05-29"
    response = requests.post(url, headers=headers, json=payload)
    if response.status_code == 200:
        result = response.json()
        generated_text = result.get("results", [{}])[0].get("generated_text", "")
        return generated_text.strip()
    else:
        raise Exception(f"WatsonX API error: {response.status_code} - {response.text}")


# ─────────────────────────────────────────────
# FUNCTION 1: Nutrition Analysis
# ─────────────────────────────────────────────
@app.route('/api/analyze-nutrition', methods=['POST'])
def analyze_nutrition():
    """Analyze nutrition content of a given meal or food item."""
    data = request.get_json()
    food_item = data.get('food_item', '').strip()
    if not food_item:
        return jsonify({"error": "Please provide a food item or meal description."}), 400

    prompt = f"""You are a professional nutritionist and dietitian. Analyze the nutritional content of the following food item or meal in detail.

Food Item: {food_item}

Provide a comprehensive nutritional analysis including:
1. Estimated calories per serving
2. Macronutrients (Protein, Carbohydrates, Fats, Fiber)
3. Key vitamins and minerals
4. Health benefits
5. Potential concerns or allergens
6. Overall health rating (1-10)

Format the response in a clear, structured way."""

    try:
        result = call_watsonx(prompt, max_tokens=600)
        return jsonify({"success": True, "function": "Nutrition Analysis", "result": result})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─────────────────────────────────────────────
# FUNCTION 2: Personalized Meal Plan Generator
# ─────────────────────────────────────────────
@app.route('/api/meal-plan', methods=['POST'])
def generate_meal_plan():
    """Generate a personalized meal plan based on user goals."""
    data = request.get_json()
    goal = data.get('goal', '').strip()
    dietary_preference = data.get('dietary_preference', 'no restrictions').strip()
    calories_target = data.get('calories_target', '2000').strip()

    if not goal:
        return jsonify({"error": "Please provide your health goal."}), 400

    prompt = f"""You are an expert nutritionist and meal planning specialist. Create a detailed 1-day personalized meal plan.

User Profile:
- Health Goal: {goal}
- Dietary Preference: {dietary_preference}
- Daily Calorie Target: {calories_target} calories

Create a complete meal plan that includes:
1. Breakfast with portions and estimated calories
2. Mid-morning snack
3. Lunch with portions and estimated calories
4. Afternoon snack
5. Dinner with portions and estimated calories
6. Total daily nutrition summary
7. Key tips for achieving the stated goal

Make the meal plan practical, delicious, and nutritionally balanced."""

    try:
        result = call_watsonx(prompt, max_tokens=800)
        return jsonify({"success": True, "function": "Meal Plan Generator", "result": result})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─────────────────────────────────────────────
# FUNCTION 3: Diet & Wellness Advisor (Chat)
# ─────────────────────────────────────────────
@app.route('/api/wellness-advice', methods=['POST'])
def wellness_advice():
    """Provide personalized diet and wellness advice."""
    data = request.get_json()
    question = data.get('question', '').strip()
    age = data.get('age', '').strip()
    weight = data.get('weight', '').strip()
    height = data.get('height', '').strip()

    if not question:
        return jsonify({"error": "Please enter your health question."}), 400

    context = ""
    if age or weight or height:
        context = f"\nUser Profile: Age: {age or 'Not provided'}, Weight: {weight or 'Not provided'}, Height: {height or 'Not provided'}"

    prompt = f"""You are a certified nutritionist and wellness coach. Provide expert, evidence-based advice on nutrition and wellness.{context}

User Question: {question}

Provide:
1. A clear, direct answer to the question
2. Scientific reasoning or evidence supporting your advice
3. Practical actionable tips (at least 3)
4. Foods to include or avoid related to this topic
5. When to consult a healthcare professional

Be empathetic, clear, and encouraging. Focus on sustainable healthy habits."""

    try:
        result = call_watsonx(prompt, max_tokens=700)
        return jsonify({"success": True, "function": "Wellness Advisor", "result": result})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/')
def index():
    return send_from_directory('static', 'index.html')

@app.route('/health')
def health():
    return jsonify({"status": "running", "agent": "Nutrition Bob AI"})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
