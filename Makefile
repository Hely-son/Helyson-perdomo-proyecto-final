# MedSupply AI: atajos para instalar, ejecutar y probar el MVP.
# `make help` lista los targets. Detalle y precondiciones: README.md, "Instalación y ejecución".

DELIVERY_COMPOSE := docker compose -f docker-compose.delivery.yml
DEV_COMPOSE := docker compose -f docker-compose.yml

.PHONY: help setup check-node install \
	up down status logs \
	dev-db db-generate db-migrate dev-backend dev-frontend \
	test test-db e2e

# Sin paralelismo, ni con `make -j`: hay targets que dependen del orden (dev-db y db-migrate, install y las pruebas).
.NOTPARALLEL:

help:
	@echo "MedSupply AI - uso: make <target>"
	@echo ""
	@echo "Preparación"
	@echo "  help          Muestra esta ayuda"
	@echo "  setup         Crea .env desde .env.example solo si no existe"
	@echo "  install       npm ci en backend y frontend (Node 26)"
	@echo ""
	@echo "Entrega: http://127.0.0.1:8080 (Docker)"
	@echo "  Los cuatro exigen todas las variables obligatorias de .env, incluidas las SEED_*"
	@echo "  up            Construye, levanta y espera a los servicios (aplica migraciones y seed)"
	@echo "  down          Detiene el entorno y conserva los datos"
	@echo "  status        Estado de los servicios"
	@echo "  logs          Logs de los servicios"
	@echo ""
	@echo "Desarrollo (la primera vez en este orden, tras setup, completar .env e install)"
	@echo "  dev-db        PostgreSQL de desarrollo; espera a que esté listo (Docker y .env)"
	@echo "  db-generate   Genera el cliente de Prisma (Node 26)"
	@echo "  db-migrate    Aplica las migraciones a la base de DATABASE_URL (Node 26)"
	@echo "  dev-backend   API en primer plano, en una terminal propia (Node 26)"
	@echo "  dev-frontend  Vite en primer plano, en otra terminal (Node 26)"
	@echo ""
	@echo "Pruebas (Node 26; requieren install y db-generate)"
	@echo "  test          Solo unitarias de backend y frontend"
	@echo "  test-db       Integración del backend; RECREA la base medsupply_test (requiere dev-db)"
	@echo "  e2e           test-db y después E2E, en serie (requiere dev-db y Chromium de Playwright)"

# --- Preparación -------------------------------------------------------------

setup:
	@if [ -e .env ] || [ -L .env ]; then \
		echo ".env ya existe: no se modifica."; \
	else \
		( umask 077 && cp .env.example .env ) && echo ".env creado desde .env.example."; \
	fi
	@echo "Completa las variables obligatorias en .env (ver sus comentarios); en desarrollo, ajusta también DATABASE_URL."

# Precondición de los targets que usan npm: package.json exige Node 26 y npm solo lo advierte.
check-node:
	@node -e 'const v = process.versions.node; if (v.split(".")[0] !== "26") { console.error("Se requiere Node 26 (activo: " + v + "). Por ejemplo: nvm use 26"); process.exit(1); }'

install: check-node
	cd backend && npm ci
	cd frontend && npm ci

# --- Entrega -----------------------------------------------------------------

up:
	$(DELIVERY_COMPOSE) up -d --build --wait
	@echo "Aplicación disponible en http://127.0.0.1:8080"

down:
	$(DELIVERY_COMPOSE) down

status:
	$(DELIVERY_COMPOSE) ps -a

logs:
	$(DELIVERY_COMPOSE) logs

# --- Desarrollo --------------------------------------------------------------

dev-db:
	$(DEV_COMPOSE) up -d --wait

db-generate: check-node
	cd backend && npm run db:generate

db-migrate: check-node
	cd backend && npm run db:migrate:deploy

dev-backend: check-node
	cd backend && npm run dev

dev-frontend: check-node
	cd frontend && npm run dev

# --- Pruebas -----------------------------------------------------------------

test: check-node
	cd backend && npm test
	cd frontend && npm test

test-db: check-node
	cd backend && npm run test:db

# test-db es prerrequisito: termina (y debe pasar) antes de los E2E, porque comparten medsupply_test.
e2e: test-db
	cd frontend && npm run test:e2e
