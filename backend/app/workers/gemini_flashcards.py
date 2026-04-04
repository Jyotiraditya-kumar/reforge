import os
import time
import json
from google import genai
from google.genai import types
from datetime import datetime
from sqlalchemy import select
from app import db,create_app
from app.models.tasks import FlashcardTask, TaskStatus
from app.services.logger import setup_logger
import re

logger = setup_logger("GeminiWorker")
def robust_json_parser( raw_text):
    match = re.search(r'\{.*\}', raw_text, re.DOTALL)
    if not match:
        logger.warning (f"⚠️ No JSON object found in response for ")
        return None
    text = match.group(0)
    text = text.replace('\b', '\\b')
    def fix_slashes(m):
        full_match = m.group(0) # e.g., "\sigma" or "\n"
        char = m.group(1)      # e.g., "s" or "n"
        
        if char in 'nrtbf"\\/':
            return full_match        
        return "\\\\" + char

    final_text = re.sub(r'\\(.)', fix_slashes, text)

    try:
        return json.loads(final_text)
    except json.JSONDecodeError as e:
        logger.error(f"❌ Parse Failure  at char {e.pos}")
        snippet = final_text[max(0, e.pos-40):e.pos+40]
        logger.error(f"Context: ...{snippet}...")
        return None



class NeuralWorker:
    def __init__(self):
        self.api_key = os.environ.get("GEMINI_API_KEY")
        self.client = genai.Client(api_key=self.api_key)
        self.model_id = os.environ.get("GEMINI_MODEL_ID", "gemini-3-flash-preview")

    def execute_workflow(self):
        # 1. Fetch pending tasks
        stmt = select(FlashcardTask).where(
            (FlashcardTask.status == TaskStatus.PENDING) | 
            ((FlashcardTask.status == TaskStatus.FAILED) & (FlashcardTask.attempts < FlashcardTask.max_retries))
        )
        tasks = db.session.execute(stmt).scalars().all()

        for task in tasks:
            try:
                logger.info(f"Initializing Task {task.id}...")
                task.status = TaskStatus.PROCESSING
                task.attempts += 1
                db.session.commit()
                persona = task.persona 
                
                config = types.GenerateContentConfig(
                    system_instruction=persona,
                    response_mime_type="application/json",
                    temperature=0.1, 
                )

                response = self.client.models.generate_content(
                    model=self.model_id,
                    contents=task.prompt,
                    config=config
                )
                result_data = robust_json_parser(response.text)
                
                task.result_json = result_data
                task.status = TaskStatus.COMPLETED
                logger.info(f"SUCCESS: Task {task.id} finalized.")

            except Exception as e:
                logger.error(f"CRITICAL FAILURE: Task {task.id} -> {str(e)}")
                task.status = TaskStatus.FAILED
                task.error_log = str(e)
                
                if "429" in str(e):
                    logger.info("Rate limit reached. Entering 60s cooldown...")
                    time.sleep(60)
            
            finally:
                db.session.commit()

if __name__ == "__main__":
    app=create_app()
    with app.app_context():
        worker = NeuralWorker()
        while True:
            worker.execute_workflow()
            time.sleep(10) 