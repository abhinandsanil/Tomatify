import os
from dotenv import load_dotenv
import google.generativeai as genai

# Load .env file
load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

print("GOOGLE_API_KEY =", GOOGLE_API_KEY)

# Configure Gemini
genai.configure(api_key=GOOGLE_API_KEY)


def generate_crop_advisory(disease):
    model = genai.GenerativeModel("gemini-2.5-flash")

    prompt = f"""
    Provide treatment recommendations for {disease}.

    Include:
    - Description
    - Causes
    - Symptoms
    - Organic treatment
    - Chemical treatment
    - Prevention
    - Irrigation advice
    """

    response = model.generate_content(prompt)

    return {
        "description": response.text,
        "causes": "",
        "symptoms": "",
        "organic_treatment": "",
        "chemical_treatment": "",
        "prevention": "",
        "irrigation": "",
        "environmental_conditions": "",
        "action_plan": ""
    }