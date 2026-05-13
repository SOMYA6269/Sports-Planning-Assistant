import os
import json
import sys
import requests
import datetime
import time
# Load environment
script_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(script_dir, '../.env')
try:
    from dotenv import load_dotenv
    load_dotenv(dotenv_path=env_path)
except ImportError:
    print("[Agent System] Warning: 'python-dotenv' not found. Relying on system environment.")

def call_llm(prompt, agent_type="planner", retries=3):
    """Helper to call LLM with agent-specific provider routing."""
    # Priority: AGENT_PROVIDER -> LLM_PROVIDER -> default
    provider_env_var = f"{agent_type.upper()}_PROVIDER"
    provider = os.getenv(provider_env_var) or os.getenv("LLM_PROVIDER", "gemini")
    
    if provider == "openrouter":
        api_key = os.getenv("OPENROUTER_API_KEY")
        model = os.getenv("OPENROUTER_MODEL", "google/gemini-2.0-flash-001")
        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": f"ScoreHub {agent_type.capitalize()}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 1000
        }
    elif provider == "openai":
        api_key = os.getenv("OPENAI_API_KEY")
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 1000
        }
    else:
        api_key = os.getenv("GEMINI_API_KEY")
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.7, "maxOutputTokens": 2048}
        }

    print(f"[AI Agent: {agent_type}] Routing to: {provider.upper()}")

    for i in range(retries):
        try:
            if provider in ["openrouter", "openai"]:
                response = requests.post(url, headers=headers, json=payload, timeout=40)
            else:
                response = requests.post(url, json=payload, timeout=30)
                
            if response.status_code == 429:
                wait_time = (i + 1) * 12
                print(f"[API] Agent {agent_type} Rate limited ({response.status_code}). Retrying in {wait_time}s...")
                time.sleep(wait_time)
                continue
                
            response.raise_for_status()
            data = response.json()
            
            if provider in ["openrouter", "openai"]:
                return data['choices'][0]['message']['content']
            else:
                return data['candidates'][0]['content']['parts'][0]['text']
                
        except Exception as e:
            print(f"[AI Agent Error] {agent_type} ({provider}) failed: {str(e)}")
            if i == retries - 1:
                return f"LLM Error ({provider}) for {agent_type} after {retries} attempts."
            time.sleep(5)
    return f"LLM Error: Agent {agent_type} failed."

def get_live_matches():
    """Analyst Tool: Fetch real-time cricket matches."""
    try:
        response = requests.get("http://localhost:5001/api/matches/live", timeout=5)
        if response.status_code == 200:
            return response.json()
        return "No live data available from internal API."
    except:
        return "Internal API unreachable. Searching for simulated match data."

def run_agentic_system(user_goal):
    print(f"--- 🚀 Starting 3-Agent Sports Intelligence System: {user_goal} ---")
    today = datetime.date.today().isoformat()

    # --- 🔹 PHASE 1: PLANNER AGENT (Task Orchestrator) ---
    print("[1/3] 🧠 Planner Orchestrating...")
    planner_prompt = f"""
    You are the PLANNER AGENT (Task Orchestrator).
    Goal: "{user_goal}"
    Today's Date: {today}
    
    Responsibilities:
    * Interpret high-level user goals
    * Decompose into actionable steps (e.g., fetch scores, analyze stats, generate recap)
    * Identify dependencies between tasks
    * Optimize execution sequence
    
    Output JSON format:
    {{
      "goal": "{user_goal}",
      "tasks": ["step 1", "step 2", "..."],
      "dependencies": {{}},
      "execution_order": ["step 1", "step 2"],
      "tools_required": ["get_live_matches", "vector_db_search"]
    }}
    """
    plan_json_str = call_llm(planner_prompt, agent_type="planner")
    print(f"Plan created.")

    time.sleep(4)
    # --- 🔹 PHASE 2: ANALYST AGENT (Data Intelligence) ---
    print("[2/3] 🔍 Analyst Gathering Intelligence...")
    live_data = get_live_matches()
    
    analyst_prompt = f"""
    You are the ANALYST AGENT (Data Intelligence).
    Goal: {user_goal}
    Plan Context: {plan_json_str}
    
    LIVE DATA SOURCE:
    {json.dumps(live_data)}
    
    Responsibilities:
    * statistical analysis of the live data
    * Detect patterns and insights
    * Query historical context (simulated)
    
    Output structured analysis, key stats, and tactical insights.
    Focus on being factual and precise. Avoid hallucination.
    """
    analysis_text = call_llm(analyst_prompt, agent_type="analyst")
    print(f"Analysis complete.")

    time.sleep(4)
    # --- 🔹 PHASE 3: REPORTER AGENT (Content Generator) ---
    print("[3/3] ✍️ Reporter Generating Content...")
    reporter_prompt = f"""
    You are a professional sports journalist specializing in cricket (IPL).
    Generate a high-quality match recap using the provided analysis data.
    
    ANALYSIS DATA:
    {analysis_text}
    
    Follow STRICT structure:
    1. Title (engaging headline)
    2. Match Summary (who won, how, key turning point)
    3. Key Moments (bullet points)
    4. Player Highlights (top performers)
    5. Statistics (clear structured format)
    6. Expert Insight (analysis of strategy)
    7. Conclusion (future impact)
    
    Rules:
    * Use professional tone (like ESPN/Star Sports)
    * Do NOT hallucinate data
    * Use only provided match data
    * Keep it engaging and realistic
    """
    final_report = call_llm(reporter_prompt, agent_type="reporter")
    print(f"Report generated.")
    
    return final_report

if __name__ == "__main__":
    query = sys.argv[1] if len(sys.argv) > 1 else "IPL 2026: MI vs CSK Recap"
    final_output = run_agentic_system(query)
    print("\n" + "="*50 + "\n")
    print(final_output)
