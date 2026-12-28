# Security maintenance

The historical backend now targets Python 3.12 and Django 5.2 LTS with pinned direct dependencies. Install with `pip install -r requirements.txt`. Configure a new `DJANGO_SECRET_KEY` and explicit `DJANGO_ALLOWED_HOSTS`. HTTPS and secure cookies default on; only local HTTP development should set `DJANGO_HTTPS=false`. Set email credentials in environment variables. Run `python manage.py check`, `python manage.py test mentorship`, and `python manage.py check --deploy` before deployment.

The former embedded Django key must be invalidated everywhere it was used. Do not retain it in `SECRET_KEY_FALLBACKS`. Existing sessions must be invalidated. Public administrator signup is disabled: create administrators through Django's trusted management interface and explicitly assign the ADMIN group.

CSRF exemptions were removed. Approval, rejection, deletion, exit, and logout actions use POST forms with CSRF tokens. Appointment deletion enforces mentor ownership. Private exit reports require administrator access.

Server-side PDF/image processing dependencies were removed because the image library had an unpatched advisory. Reports now open as printable HTML: use the browser Print command and choose Save as PDF. Profile fields retain stored paths but accept only size-bounded PNG/JPEG uploads with matching signatures; they do not decode images. Serve uploads as untrusted content from an isolated media origin, with correct MIME types and no executable content.

These changes do not certify production readiness. Configure TLS, backups, abuse controls, retention, and infrastructure monitoring before hosting real personal data. The existing browser-only `modern/` demo is unchanged.
