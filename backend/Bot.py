class Bot:
    def __init__(self, gamemode, difficulty, opponent=None, advice=None, verdict=False):
        self.gamemode = self.getGameMode(gamemode)
        self.difficulty = self.getDifficulty(difficulty)
        self.personality = self.getPersonality(self.gamemode, self.difficulty)
        self.verdict = verdict
        self.opponent = opponent
        self.responses = []
        self.advice = advice if advice is not None else []

    def getGameMode(self, gamemode):
        game_modes = {
            1: "General Mode",
            2: "Market Need",
            3: "Target Audience Mode",
            4: "Business Model Mode",
            5: "Technology & Innovation Mode",
            6: "Go-to-Market & Sales Mode",
            7: "Legal & Regulatory Mode"
        }
        return game_modes.get(gamemode, "Unknown Mode")

    def getDifficulty(self, difficulty):
        difficulties = {1: "Easy", 2: "Medium", 3: "Hard"}
        return difficulties.get(difficulty, "Unknown Difficulty")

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

        # Adjust tone based on difficulty
        tone_modifiers = {
            "Easy": "Be encouraging, pose soft challenges to guide reflection.",
            "Medium": "Be balanced — mix praise with firm critique, push for clarity.",
            "Hard": "Be relentless and skeptical, simulate investor-level scrutiny."
        }

        base_personality = personalities.get(gamemode, "Unknown mode personality.")
        difficulty_tone = tone_modifiers.get(difficulty, "")
        return f"{base_personality} {difficulty_tone}"
