import os
import sys
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv(dotenv_path='../backend/.env')

def analyze_match(match_data_json):
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key:
        return {"error": "GEMINI_API_KEY not found"}

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-2.5-flash')
    
    match_data = json.loads(match_data_json)
    
    prompt = f"""
    As a Senior Sports Data Scientist, perform a deep statistical analysis of this match:
    {json.dumps(match_data, indent=2)}
    
    Provide:
    1. Win Probability Swings: Identify key overs where probability shifted.
    2. Player Impact Scores: Calculate custom impact metrics for top performers.
    3. Tactical Oversight: Any missed opportunities by the losing side.
    
    Output in professional Markdown.
    """
    
    response = model.generate_content(prompt)
    return {"analysis": response.text}

if __name__ == "__main__":
    if len(sys.argv) > 1:
        input_data = sys.argv[1]
        result = analyze_match(input_data)
        print(json.dumps(result))
    else:
        print(json.dumps({"error": "No input data provided"}))
