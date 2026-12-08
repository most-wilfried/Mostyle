#!/bin/bash
# Exécuté une seule fois, à la création du volume.
# Crée l'utilisateur du projet (sans droits d'administrateur), la base de développement
# et la base temporaire des migrations Prisma (shadow), avec PostGIS.
set -euo pipefail

psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres \
  -v utilisateur="$MOSTYLE_DB_USER" -v motdepasse="$MOSTYLE_DB_PASSWORD" <<'SQL'
CREATE ROLE :"utilisateur" LOGIN PASSWORD :'motdepasse'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;

CREATE DATABASE mostyle_dev OWNER :"utilisateur";
CREATE DATABASE mostyle_shadow OWNER :"utilisateur";

-- Aucun accès aux autres bases.
REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
REVOKE CONNECT ON DATABASE template1 FROM PUBLIC;
REVOKE ALL ON DATABASE mostyle_dev FROM PUBLIC;
REVOKE ALL ON DATABASE mostyle_shadow FROM PUBLIC;
GRANT CONNECT, TEMPORARY ON DATABASE mostyle_dev TO :"utilisateur";
GRANT CONNECT, TEMPORARY ON DATABASE mostyle_shadow TO :"utilisateur";
SQL

# PostGIS doit être installé par l'administrateur, dans chaque base.
for base in mostyle_dev mostyle_shadow; do
  psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$base" -v utilisateur="$MOSTYLE_DB_USER" <<'SQL'
CREATE EXTENSION IF NOT EXISTS postgis;
ALTER SCHEMA public OWNER TO :"utilisateur";
SQL
done
