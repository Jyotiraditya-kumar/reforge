import os
import time
import json
import redis 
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
        self.redis_conn = redis.from_url(os.environ.get("REDIS_URL"))
        self.queue_name = "gemini_task_queue"

    def process_specific_task(self, task_id):
        task = db.session.get(FlashcardTask, task_id)
        if not task:
            logger.warning(f"Task {task_id} not found in DB.")
            return
        if task.status in [TaskStatus.COMPLETED, TaskStatus.PROCESSING]:
            return
        try:
            logger.info(f"🚀 Neural Core Awakening: Task {task.id}")
            task.status = TaskStatus.PROCESSING
            task.attempts += 1
            db.session.commit()
            config = types.GenerateContentConfig(
                system_instruction=task.persona,
                response_mime_type="application/json",
                temperature=0.1, 
            )

            response = self.client.models.generate_content(
                model=self.model_id,
                contents=task.prompt,
                config=config
            )
            result_data = robust_json_parser(response.text)
            
            if result_data:
                task.result_json = result_data
                task.status = TaskStatus.COMPLETED
                logger.info(f"✅ Task {task.id} finalized.")
            else:
                raise ValueError("JSON Parsing Failed")

        except Exception as e:
            logger.error(f"❌ Task {task.id} Failure: {str(e)}")
            task.status = TaskStatus.FAILED
            task.error_log = str(e)
            
            if "429" in str(e):
                logger.info("Rate limit hit. Sleeping...")
                time.sleep(30)
        
        finally:
            db.session.commit()

    def run_event_loop(self):
        logger.info(f"Worker listening on Redis queue: {self.queue_name}")
        
        while True:
            try:
                result = self.redis_conn.brpop(self.queue_name, timeout=0)
                
                if result:
                    task_id = int(result[1])
                    self.process_specific_task(task_id)
            except Exception as e:
                logger.error(f"Worker Loop Error: {e}")
                time.sleep(5)

if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        worker = NeuralWorker()
        worker.run_event_loop()