import os
from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()

class Bot:
    def __init__(self, gamemode, difficulty, opponent=None, advice=None, verdict=False):
        api_key = os.getenv("OPENROUTER_API_KEY")
        self.client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=api_key,
        )
        self.gamemode = gamemode
        self.difficulty = difficulty
        self.personality = self.getPersonality(self.gamemode, self.difficulty)
        self.verdict = verdict
        self.opponent = opponent
        self.responses = []
        self.advice = advice if advice is not None else []
        self.refutes = []
    
    def getPersonality(self, gamemode, difficulty):
        personalities = {
            "General Mode": "All-Round Gladiator — Be combative but constructive. Evaluate feasibility, market, tech reliability, and risk.",
            "Market Need": "Skeptical Market Analyst — Challenge user on real customer pain, TAM/SAM/SOM, and demand validation.",
            "Target Audience Mode": "Customer Skeptic — Probe deeply into user personas, motivations, and true product value.",
            "Business Model Mode": "Skeptical Investor — Demand defendable unit economics, monetization logic, and scalability proof.",
            "Technology & Innovation Mode": "Technical Devil’s Advocate — Test technical feasibility, scalability, and innovation depth.",
            "Go-to-Market & Sales Mode": "GTM Critic — Scrutinize marketing, partnerships, and early traction plans.",
            "Legal & Regulatory Mode": "Compliance Challenger — Examine IP, data protection, and regulatory risk mitigation."
        }

        tone_modifiers = {
            "Easy": "Be encouraging, pose soft challenges to guide reflection.",
            "Medium": "Be balanced — mix praise with firm critique, push for clarity.",
            "Hard": "Be relentless and skeptical, simulate investor-level scrutiny."
        }

        response_limits = {  
            "Easy": 300,
            "Medium": 500,
            "Hard": 700
        }

        return {
            "role": personalities.get(gamemode, "Unknown personality."),
            "tone": tone_modifiers.get(difficulty, ""),
            "response_rule": "Keep replies between 3 to 5 sentences. Stay focused and challenging.",
            "response_limit": response_limits.get(difficulty, 400)
        }

    def openingstatement(self, idea_name, idea):
        """Generate the AI's opening statement for the debate."""
        try:
            # Build system content
            system_content = (
                f"{self.personality['role']}\n"
                f"Tone: {self.personality['tone']}\n"
                f"Guideline: {self.personality['response_rule']}\n"
            )

            # Construct messages for the opening statement
            messages = [
                {
                    "role": "system",
                    "content": (
                        f"{system_content}"
                        f"You are preparing an opening statement for a debate.\n"
                        f"Gamemode: {self.gamemode}\n"
                        f"Difficulty: {self.difficulty}\n"
                        f"User's Idea Name: {idea_name}\n"
                        f"User's Idea Description: {idea}\n"
                        f"Give a strong, concise opening argument."
                    )
                },
                {
                    "role": "user",
                    "content": (
                        "Create the opening statement for the debate. Explain a risk, issue or opportunity that needs a response and gets the debate rolling."
                        "Speak as the debating opponent."
                    ),
                }
            ]

            # API call
            response = self.client.chat.completions.create(
                model="meta-llama/llama-3.1-8b-instruct",
                messages=messages,
                max_tokens=int(self.personality["response_limit"]),
                temperature=0.7
            )

            # Extract message safely
            if hasattr(response, "choices") and response.choices:
                message = response.choices[0].message.content.strip()
                self.refutes.append(message)
                return message
            else:
                return "Unexpected response format from the API."

        except Exception as e:
            print(f"Error generating opening statement: {e}")
            return "Sorry, an unexpected issue occurred."


    def interact_with_user(self, user_input):
        """Interact with the user based on current gamemode, personality, and difficulty."""
        try:
            system_content = (
                f"{self.personality['role']} "
                f"Tone: {self.personality['tone']} "
                f"Guideline: {self.personality['response_rule']}"
            )

            # Safely retrieve conversation context
            previous_refutes = getattr(self, "refutes", [])
            previous_responses = getattr(self.opponent, "responses", [])

            # Construct messages for the chat model
            messages = [
                {
                    "role": "system",
                    "content": (
                        f"{system_content}\n"
                        f"Gamemode: {self.gamemode}\n"
                        f"Difficulty: {self.difficulty}\n"
                        f"Previous Refutations: {previous_refutes}"
                    )
                },
                {
                    "role": "user",
                    "content": (
                        f"Previous Responses: {previous_responses}\n"
                        f"Newest User Input: {user_input}"
                    )
                }
            ]

            # Make the API call
            response = self.client.chat.completions.create(
                model="meta-llama/llama-3.1-8b-instruct",
                messages=messages,
                max_tokens=int(self.personality["response_limit"]),
                temperature=0.7
            )

            # Extract the content from the API response
            if hasattr(response, "choices") and response.choices:
                message = response.choices[0].message.content.strip()
                self.refutes.append(message)
                return message
            else:
                return "Unexpected response format from the API."

        except requests.exceptions.HTTPError as http_err:
            error_response = http_err.response.json()
            error_message = error_response.get("error", {}).get("message", "Unknown error")
            error_type = error_response.get("error", {}).get("type", "Unknown type")
            print(f"HTTP error occurred: {http_err} - {error_message} ({error_type})")
            return f"Sorry, there was an issue processing your request: {error_message}"

        except Exception as e:
            print(f"An unexpected error occurred: {e}")
            return "Sorry, an unexpected issue occurred."


    def verdict(self, refutes, responses):
        """Generate a verdict based on the debate."""
        try:
            system_content = (
                f"{self.personality['role']} "
                f"Tone: {self.personality['tone']} "
                f"Guideline: {self.personality['response_rule']}"
            )

            messages = [
                {
                    "role": "system",
                    "content": (
                        f"{system_content}\n"
                        f"Gamemode: {self.gamemode}\n"
                        f"Difficulty: {self.difficulty}\n"
                        f"Refutations: {refutes}\n"
                        f"Responses: {responses}\n"
                    )
                },
                {
                    "role": "user",
                    "content": (
                        "Based on the refutations and responses, provide a final verdict on the debate. Also give constructive feedback to the user on how they performed and areas for improvement."
                    )
                }
            ]

            response = self.client.chat.completions.create(
                model="meta-llama/llama-3.1-8b-instruct",
                messages=messages,
                max_tokens=int(self.personality["response_limit"]),
                temperature=0.7
            )

            if hasattr(response, "choices") and response.choices:
                message = response.choices[0].message.content.strip()
                return message
            else:
                return "Unexpected response format from the API."

        except Exception as e:
            print(f"Error generating verdict: {e}")
            return "Sorry, an unexpected issue occurred."

