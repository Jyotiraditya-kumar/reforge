import logging
import traceback
from flask import jsonify

def register_error_handlers(app):
    @app.errorhandler(Exception)
    def handle_exception(e):
        app.logger.error(f"CRITICAL SYSTEM FAILURE: {str(e)}")
        app.logger.error(traceback.format_exc())
        response = {
            "error": "Internal Server Error",
            "message": "The Neural Pipeline has encountered a fatal exception.",
            "status": 500
        }
        if "psycopg2" in str(e).lower() or "sqlalchemy" in str(e).lower():
            app.logger.critical("DATABASE CONNECTION LOST: Check Postgres container status.")

        return jsonify(response), 500