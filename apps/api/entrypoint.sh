#!/bin/sh
set -e
# Solo el servicio api prepara la base de datos; el worker arranca con RUN_MIGRATIONS=0.
if [ "${RUN_MIGRATIONS:-1}" = "1" ]; then
  python manage.py migrate --noinput
  if [ "${DJANGO_DEBUG:-1}" != "1" ]; then
    python manage.py collectstatic --noinput >/dev/null
  fi
  python manage.py seed_demo
fi
exec "$@"
