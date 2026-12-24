
from google import genai

from app.config import settings


def generate_board_summary(board, lists):
    if not settings.GEMINI_API_KEY:
        raise ValueError("Gemini API key is not configured.")

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    board_data = []

    for board_list in lists:
        cards_data = []

        for card in board_list.cards:
            cards_data.append({
                "title": card.title,
                "description": card.description,
                "priority": card.priority,
                "due_date": (
                    card.due_date.isoformat()
                    if card.due_date else None
                ),
            })

        board_data.append({
            "list_name": board_list.name,
            "cards": cards_data,
        })

    prompt = f"""
You are an AI project management assistant.

Analyze this project board and generate a useful summary.

Board name: {board.name}
Board description: {board.description}

Board data:
{board_data}

Include these sections:
1. Overall project status
2. Completed work
3. Work in progress
4. Pending work
5. High priority tasks
6. Upcoming due dates
7. Practical next steps

Use only the information provided.
Do not invent task statuses, deadlines, or progress.
If information is unavailable, clearly mention that.
Write a clear and professional summary.
"""

    response = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt,
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty summary.")

    return response.text.strip()