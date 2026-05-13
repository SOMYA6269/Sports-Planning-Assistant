import os
import sys
import json
from crewai import Agent, Task, Crew, Process
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv(dotenv_path="../.env")

# OpenRouter Configuration
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

# Initialize LLM (Gemini 2.0 Flash Lite - FREE Mode)
llm = ChatOpenAI(
    model="google/gemini-2.0-flash-001",
    openai_api_key=OPENROUTER_API_KEY,
    openai_api_base=OPENROUTER_BASE_URL,
    default_headers={
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "ScoreHub AI"
    }
)

class ScoreHubCrew:
    def __init__(self):
        # Define the Research Agent
        self.researcher = Agent(
            role='Cricket Data Specialist',
            goal='Identify key match facts and statistical trends for {topic}',
            backstory='Expert in IPL match analysis and historical player performance.',
            llm=llm,
            verbose=True,
            allow_delegation=False
        )
        
        # Define the Writer Agent
        self.writer = Agent(
            role='Senior Sports Journalist',
            goal='Compose a professional, high-energy match recap for {topic}',
            backstory='Renowned cricket columnist at ScoreHub Live known for engaging and accurate reporting.',
            llm=llm,
            verbose=True
        )

    def kickoff(self, topic):
        # Define Tasks
        research_task = Task(
            description=f"Analyze the current state or history of: {topic}. Focus on scores, key players, and match impact.",
            agent=self.researcher,
            expected_output="A bulleted summary of essential match facts and statistics."
        )
        
        writing_task = Task(
            description=f"Using the gathered facts, write a professional sports recap. Use Markdown tables for stats and include 🏏 emojis.",
            agent=self.writer,
            expected_output="A full-length professional cricket recap in clean Markdown."
        )

        # Create and Execute the Crew
        crew = Crew(
            agents=[self.researcher, self.writer],
            tasks=[research_task, writing_task],
            process=Process.sequential,
            verbose=True
        )

        return crew.kickoff(inputs={'topic': topic})

if __name__ == "__main__":
    # Get topic from CLI or default
    input_topic = sys.argv[1] if len(sys.argv) > 1 else "Current IPL Standing"
    
    try:
        if not OPENROUTER_API_KEY:
            print("Error: OPENROUTER_API_KEY not found.")
            sys.exit(1)
            
        crew_engine = ScoreHubCrew()
        result = crew_engine.kickoff(input_topic)
        print(result)
    except Exception as e:
        print(f"Engine Error: {str(e)}")
        sys.exit(1)
