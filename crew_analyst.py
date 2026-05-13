import os
import sys
import json
import requests
import re
import datetime
from urllib.parse import quote_plus
from dotenv import load_dotenv

# Load environment variables
script_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(script_dir, '../.env')
load_dotenv(dotenv_path=env_path)

def web_search(query: str, num_results: int = 5) -> str:
    \"\"\"Fetch live search results from DuckDuckGo HTML to ground the AI.\"\"\"
    try:
        search_url = f"https://html.duckduckgo.com/html/?q={quote_plus(query)}"
        resp = requests.get(
            search_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
            timeout=8
        )
        # Extract titles and snippets separately
        titles = re.findall(r'class="result__a"[^>]*>(.*?)</a>', resp.text, re.DOTALL)
        snippets = re.findall(r'class="result__snippet"[^>]*>(.*?)</(?:td|div)', resp.text, re.DOTALL)
        
        results = []
        for i, (t, s) in enumerate(zip(titles[:num_results], snippets[:num_results])):
            t_clean = re.sub(r'<[^>]+>', '', t).strip()
            s_clean = re.sub(r'<[^>]+>', '', s).strip()
            results.append(f"[{i+1}] {t_clean}: {s_clean}")
        
        if results:
            return "\n".join(results)
        return "No search results found."
    except Exception as e:
        return f"Web search unavailable: {str(e)}"

def run_analysis(query: str):
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")
    
    # Step 1: Grounding with Web Search
    search_context = web_search(query)
    today = datetime.date.today().isoformat()

    # Step 2: Call LLM (using OpenRouter or Direct Gemini via Requests)
    if openrouter_key:
        try:
            response = requests.post(
                url="https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {openrouter_key}",
                    "HTTP-Referer": "http://localhost",
                    "X-Title": "Sports AI Scout - Integrated",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "google/gemini-2.0-flash-lite-001",
                    "messages": [
                        {
                            "role": "system", 
                            "content": (
                                f"You are an elite sports analytics AI. Today's date is {today}.\n\n"
                                "You MUST use the WEB SEARCH RESULTS below to answer the user's question. "
                                "These results contain the latest, most current information available.\n"
                                "NEVER guess or speculate when the search results contain the answer.\n"
                                "Be specific: use real names, real stats, real dates from the search results.\n"
                                "Provide 4-6 detailed, factual sentences.\n\n"
                                f"=== WEB SEARCH RESULTS ===\n{search_context}\n=== END RESULTS ==="
                            )
                        },
                        {"role": "user", "content": query}
                    ]
                },
                timeout=30
            )
            if response.status_code == 200:
                return response.json()['choices'][0]['message']['content']
            else:
                return f"API Error ({response.status_code}): {response.text}"
        except Exception as e:
            return f"Request Error: {str(e)}"
    elif gemini_key:
        # Fallback to direct Gemini API if OpenRouter fails
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}"
            prompt = (
                f"You are an elite sports analytics AI. Today's date is {today}.\n\n"
                f"=== WEB SEARCH RESULTS ===\n{search_context}\n=== END RESULTS ===\n\n"
                f"Question: {query}\n\n"
                "Provide a detailed, factual analysis based on the search results."
            )
            response = requests.post(
                url,
                json={"contents": [{"parts": [{"text": prompt}]}]},
                timeout=30
            )
            if response.status_code == 200:
                return response.json()['candidates'][0]['content']['parts'][0]['text']
            else:
                return f"Gemini Error ({response.status_code}): {response.text}"
        except Exception as e:
            return f"Gemini Request Error: {str(e)}"
    else:
        return "Error: No API key found (OPENROUTER_API_KEY or GEMINI_API_KEY)."

if __name__ == "__main__":
    # Ensure UTF-8 output
    if sys.platform == 'win32':
        import io
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
        
    if len(sys.argv) > 1:
        user_query = sys.argv[1]
        try:
            print(run_analysis(user_query))
        except Exception as e:
            print(f"Error during analysis: {str(e)}")
    else:
        print("Error: No query provided")
