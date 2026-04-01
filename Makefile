.PHONY: db-up db-down dev-up dev-down logs refresh rebuild

ENV_FILE ?= .env

db-up:
	docker-compose --env-file $(ENV_FILE) -f docker-compose.db.yml up -d

db-down:
	docker-compose --env-file $(ENV_FILE) -f docker-compose.db.yml down

dev-up:
	docker-compose --env-file $(ENV_FILE) up -d

dev-down:
	docker-compose --env-file $(ENV_FILE) down

# --- Utility Commands ---


refresh:
	docker-compose --env-file $(ENV_FILE) up -d --force-recreate --build


rebuild:
	docker-compose --env-file $(ENV_FILE) build --no-cache
	docker-compose --env-file $(ENV_FILE) up -d --force-recreate

logs:
	docker-compose --env-file $(ENV_FILE) logs -f backend