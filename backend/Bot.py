import os
from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()

class Bot:
    def __init__(self, gamemode, difficulty, opponent=None, advice=None, verdict=False):
        api_key = os.getenv("PRODUCTION_KEY") or os.getenv("OPENROUTER_API_KEY")
        self.client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=api_key,
        )
        self.gamemode = gamemode
        self.difficulty = difficulty
        self.personality = self.getPersonality(self.gamemode, self.difficulty)
        self.verdict_given = verdict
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
            message = self._chat_completion(
                messages,
                max_tokens=int(self.personality["response_limit"]),
                temperature=0.7,
                stop=["\nUser:", "\nGladiator:", "\n\n"],
                frequency_penalty=0.4,
                presence_penalty=0.2
            )
            if message:
                self.refutes.append(message)
                return message
            return "Unexpected response format from the API."

        except Exception as e:
            print(f"Error generating opening statement: {e}")
            return "Sorry, an unexpected issue occurred."


    def interact_with_user(self, user_input, round_number=None, total_rounds=None, idea_name=None, idea=None):
        """Interact with the user based on current gamemode, personality, difficulty, and round context."""
        try:
            system_content = (
                f"{self.personality['role']} "
                f"Tone: {self.personality['tone']} "
                f"Guideline: {self.personality['response_rule']}"
            )

            # Safely retrieve conversation context
            previous_refutes = getattr(self, "refutes", [])
            previous_responses = getattr(self.opponent, "responses", [])

            # Add round context if provided
            round_info = ""
            if round_number is not None and total_rounds is not None:
                round_info = f"\nCurrent Round: {round_number} / {total_rounds}\n"

            # Construct messages for the chat model
            messages = [
                {
                    "role": "system",
                    "content": (
                        f"{system_content}\n"
                        f"Gamemode: {self.gamemode}\n"
                        f"Difficulty: {self.difficulty}\n"
                        f"Previous Refutations: {previous_refutes}\n"
                        f"Previous User Responses: {previous_responses}"
                        f"{round_info}"
                        f"Instructions: Remain focused on the debate and structure your argument accordingly.\n"
                        f"User's Idea Name: {idea_name}\n"
                        f"User's Idea Description: {idea}"
                    )
                },
                {
                    "role": "user",
                    "content": (
                        f"Newest User Input: {user_input}"
                    )
                }
            ]

            # Make the API call
            message = self._chat_completion(
                messages,
                max_tokens=int(self.personality["response_limit"]),
                temperature=0.7,
                stop=["\nUser:", "\nGladiator:", "\n\n"],
                frequency_penalty=0.4,
                presence_penalty=0.2
            )
            if message:
                self.refutes.append(message)
                return message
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
    


    def _parse_verdict_text(self, raw_text: str):
        result_value = "draw"
        feedback_lines = []
        capture_feedback = False

        for line in raw_text.splitlines():
            stripped = line.strip()
            upper = stripped.upper()

            if upper.startswith("RESULT:"):
                candidate = stripped.split(":", 1)[1].strip().lower()
                if "win" in candidate:
                    result_value = "win"
                elif "loss" in candidate or "lose" in candidate:
                    result_value = "loss"
                elif "draw" in candidate:
                    result_value = "draw"
            elif upper.startswith("FEEDBACK:"):
                capture_feedback = True
                part = stripped.split(":", 1)[1].strip()
                if part:
                    feedback_lines.append(part)
            elif capture_feedback and stripped:
                feedback_lines.append(stripped)

        if not feedback_lines and raw_text:
            feedback_lines = [raw_text]

        return result_value, " ".join(feedback_lines)

    def _confirm_result(self, raw_text: str) -> str | None:
        prompt = (
            "Review the following verdict text and respond with exactly one word: win, loss, or draw.\n"
            "Do not provide any other text.\n"
            f"Verdict text:\n{raw_text}"
        )
        try:
            response = self.client.chat.completions.create(
                model="openai/gpt-5.1-chat",
                messages=[
                    {"role": "system", "content": "You are a verifier."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=16,
                temperature=0.0
            )

            if hasattr(response, "choices") and response.choices:
                answer = response.choices[0].message.content.strip().lower()
                for token in ("win", "loss", "draw"):
                    if token in answer:
                        return token
        except Exception as e:
            print(f"Error confirming verdict: {e}")
        return None

    def verdict(self, refutes, responses, idea_name=None, idea=None):
        """Generate a human-readable verdict report."""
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
                        f"User's Idea Name: {idea_name}\n"
                        f"User's Idea Description: {idea}\n"
                        f"Refutations: {refutes}\n"
                        f"Responses: {responses}\n\n"
                        "Your job is to determine who won the debate.\n"
                        "Format your answer exactly like this:\n"
                        "RESULT: <win|loss|draw>\n"
                        "FEEDBACK: <detailed constructive feedback>\n"
                        "You can add extra sentences after FEEDBACK if needed.\n"
                    )
                },
                {
                    "role": "user",
                    "content": (
                        "Evaluate the debate betweem the gladiator and user and return the structured verdict now. Refuations are the gladiator's points, responses are the user's replies."
                    )
                }
            ]

            raw = self._chat_completion(
                messages,
                max_tokens=int(self.personality["response_limit"]),
                temperature=0.4,
                stop=["\nRESULT:", "\nFEEDBACK:", "\n\n"],
                frequency_penalty=0.5,
                presence_penalty=0.3
            )
            if raw:
                result_value, feedback_value = self._parse_verdict_text(raw)
                confirm_value = self._confirm_result(raw)
                if confirm_value:
                    result_value = confirm_value
                return {
                    "result": result_value,
                    "feedback": feedback_value,
                    "raw": raw,
                }

            return {
                "result": "draw",
                "feedback": "Unexpected API format.",
                "raw": ""
            }

        except Exception as e:
            print(f"Error generating verdict: {e}")
            return {
                "result": "draw",
                "feedback": "An error occurred while generating the verdict.",
                "raw": ""
            }

    def _chat_completion(self, messages, max_tokens, temperature, stop=None, frequency_penalty=0.0, presence_penalty=0.0):
        try:
            response = self.client.chat.completions.create(
                model="openai/gpt-5.1-chat",
                messages=messages,
                max_tokens=max_tokens,
                temperature=temperature,
                stop=stop,
                frequency_penalty=frequency_penalty,
                presence_penalty=presence_penalty,
            )
            if hasattr(response, "choices") and response.choices:
                return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"OpenRouter request failed: {e}")
        return ""


