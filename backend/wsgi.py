from app import create_app

app = create_app()
app.logger.info("Starting Reforge API...")
if __name__ == "__main__":
    app.run(debug=True, port=5000)
