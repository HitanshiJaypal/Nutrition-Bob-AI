# Nutrition Bob AI

Nutrition Bob AI is a Flask web app that uses IBM watsonx.ai Granite to provide nutrition analysis, personalized one-day meal plans, and wellness guidance.

## Features

- Analyze a food item or meal for estimated calories, macronutrients, micronutrients, benefits, concerns, and a health rating.
- Generate a one-day meal plan from a health goal, dietary preference, and calorie target.
- Ask personalized nutrition and wellness questions with optional age, weight, and height context.
- Use the built-in web interface or call the JSON API directly.

## Requirements

- Python 3.9 or newer
- An IBM Cloud watsonx.ai project and API key

## Setup

1. Clone the repository and enter the project directory.

   ```bash
   git clone https://github.com/HitanshiJaypal/Nutrition-Bob-AI.git
   cd Nutrition-Bob-AI
   ```

2. Create and activate a virtual environment.

   ```bash
   python -m venv .venv
   # macOS/Linux
   source .venv/bin/activate
   # Windows PowerShell
   .\.venv\Scripts\Activate.ps1
   ```

3. Install dependencies.

   ```bash
   pip install -r requirements.txt
   ```

4. Configure IBM watsonx.ai credentials. Copy `.env.example` to `.env`, then set `IBM_API_KEY` and `IBM_PROJECT_ID`. The application reads environment variables directly; load the values into your shell before starting Flask. For PowerShell:

   ```powershell
   $env:IBM_API_KEY = "your_ibm_cloud_api_key"
   $env:IBM_PROJECT_ID = "your_watsonx_project_id"
   ```

5. Start the application.

   ```bash
   python app.py
   ```

   Open <http://localhost:5000> in your browser.

## API

All AI endpoints accept JSON and return JSON.

| Method | Endpoint | Required body fields |
| --- | --- | --- |
| `POST` | `/api/analyze-nutrition` | `food_item` |
| `POST` | `/api/meal-plan` | `goal` |
| `POST` | `/api/wellness-advice` | `question` |
| `GET` | `/health` | None |

Example request:

```bash
curl -X POST http://localhost:5000/api/analyze-nutrition \
  -H "Content-Type: application/json" \
  -d '{"food_item":"Grilled salmon with quinoa and broccoli"}'
```

## Security and medical disclaimer

Never commit API keys or other credentials. Keep them in environment variables or a local `.env` file that is excluded by `.gitignore`. Nutrition Bob AI provides general informational guidance and is not a substitute for advice from a qualified healthcare professional.

## License

No license has been specified for this project yet.