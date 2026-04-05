"""Email + calendar invite route — RFC 5545 compliant .ics for Gmail/Outlook"""

import calendar as _cal
import datetime
import os
import re as _re
import smtplib
import uuid
from email import encoders
from email.mime.base import MIMEBase
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from flask import Blueprint, request, jsonify

notify_bp = Blueprint('notify', __name__, url_prefix='/notify')


# ── helpers ───────────────────────────────────────────────────────────────────

def _smtp_cfg():
    return {
        'host':     os.environ.get('SMTP_HOST', 'smtp.gmail.com'),
        'port':     int(os.environ.get('SMTP_PORT', 587)),
        'user':     os.environ.get('SMTP_USER', '').strip(),
        'password': os.environ.get('SMTP_PASSWORD', '').strip(),
    }


def _to_utc_dt(iso_str, fallback_hour=9):
    """Parse an ISO-8601 string to a naive UTC datetime."""
    if not iso_str:
        return datetime.datetime.utcnow().replace(
            hour=fallback_hour, minute=0, second=0, microsecond=0)
    try:
        d = datetime.datetime.fromisoformat(iso_str.replace('Z', '+00:00'))
        if d.tzinfo is not None:
            ts = _cal.timegm(d.utctimetuple())
            d  = datetime.datetime.utcfromtimestamp(ts)
        return d
    except Exception:
        return datetime.datetime.utcnow().replace(
            hour=fallback_hour, minute=0, second=0, microsecond=0)


def _ascii_title(raw: str) -> str:
    """Remove non-ASCII chars (emojis) for ICS SUMMARY field compatibility."""
    cleaned = _re.sub(r'[^\x00-\x7F]+', '', raw).strip()
    return cleaned or raw  # fall back to original if everything was stripped


def _fold(line: str) -> str:
    """
    RFC 5545 §3.1 line folding: lines > 75 octets must be folded with CRLF + SPACE.
    """
    encoded = line.encode('utf-8')
    if len(encoded) <= 75:
        return line
    result = b''
    while len(encoded) > 75:
        result += encoded[:75] + b'\r\n '
        encoded  = encoded[75:]
    result += encoded
    return result.decode('utf-8')


def _build_ics(summary: dict, organizer_email: str) -> str:
    """
    Build a fully RFC-5545-compliant .ics string.
    - No leading whitespace on any line
    - CRLF line endings
    - Long lines folded at 75 octets
    - ORGANIZER field so Gmail shows "Add to Calendar"
    - METHOD:REQUEST so it appears as an invite, not just an attachment
    """
    uid      = str(uuid.uuid4())
    now_utc  = datetime.datetime.utcnow().strftime('%Y%m%dT%H%M%SZ')
    dtstart  = _to_utc_dt(summary.get('startISO'), 9).strftime('%Y%m%dT%H%M%SZ')
    dtend    = _to_utc_dt(summary.get('endISO'),   10).strftime('%Y%m%dT%H%M%SZ')

    raw_title = (summary.get('title', 'Task') or 'Task').replace('\n', ' ')
    title     = _ascii_title(raw_title)
    desc      = (summary.get('description', '') or '').replace('\r', '').replace('\n', '\\n')
    loc       = (summary.get('location', '') or '').replace('\n', ' ')

    lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//VaniDesk//Personal Assistant//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:REQUEST',
        'BEGIN:VEVENT',
        f'UID:{uid}',
        f'DTSTAMP:{now_utc}',
        f'DTSTART:{dtstart}',
        f'DTEND:{dtend}',
        f'SUMMARY:{title}',
        f'DESCRIPTION:{desc}',
        f'LOCATION:{loc}',
        f'ORGANIZER;CN=VaniDesk:mailto:{organizer_email}',
        'STATUS:CONFIRMED',
        'SEQUENCE:0',
        'TRANSP:OPAQUE',
        'BEGIN:VALARM',
        'TRIGGER:-PT30M',
        'ACTION:DISPLAY',
        'DESCRIPTION:Reminder',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
    ]

    # Fold long lines, join with CRLF
    return '\r\n'.join(_fold(l) for l in lines) + '\r\n'


def _build_html(summary: dict) -> str:
    title    = summary.get('title', 'Task') or 'Task'
    date_str = summary.get('date', '')
    time_str = summary.get('time', '')
    desc     = summary.get('description', '')
    notes    = summary.get('notes', '')
    itype    = (summary.get('type', 'task') or 'task').capitalize()

    rows = ''
    if date_str:
        rows += f'<tr><td style="padding:6px 12px;color:#6b7280;font-weight:600">Date</td><td style="padding:6px 12px">{date_str}</td></tr>'
    if time_str:
        rows += f'<tr><td style="padding:6px 12px;color:#6b7280;font-weight:600">Time</td><td style="padding:6px 12px">{time_str}</td></tr>'
    if desc:
        rows += f'<tr><td style="padding:6px 12px;color:#6b7280;font-weight:600">Details</td><td style="padding:6px 12px">{desc}</td></tr>'
    if notes:
        rows += f'<tr><td style="padding:6px 12px;color:#6b7280;font-weight:600">Notes</td><td style="padding:6px 12px">{notes}</td></tr>'

    return f"""<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:24px 28px">
    <h1 style="color:#fff;margin:0;font-size:20px">🎙️ VaniDesk — {itype} Summary</h1>
    <p style="color:#c7d2fe;margin:6px 0 0;font-size:13px">Sent by your Personal Voice Assistant</p>
  </div>
  <div style="padding:24px 28px">
    <h2 style="margin:0 0 16px;font-size:18px;color:#111827">{title}</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;color:#374151">{rows}</table>
    <p style="margin:20px 0 0;font-size:12px;color:#9ca3af">
      A calendar invite is attached. Open <strong>invite.ics</strong> to add it to Google Calendar or Outlook.
    </p>
  </div>
</div>"""


def _build_plain(summary: dict) -> str:
    title    = summary.get('title', 'Task')
    date_str = summary.get('date', '')
    time_str = summary.get('time', '')
    lines    = [f"VaniDesk — {title}"]
    if date_str: lines.append(f"Date: {date_str}")
    if time_str: lines.append(f"Time: {time_str}")
    lines.append("\nOpen the attached invite.ics to add this to your calendar.")
    return '\n'.join(lines)


# ── Google Calendar API (optional) ────────────────────────────────────────────

def _push_to_google_calendar(summary: dict, calendar_id: str):
    key_file = os.environ.get('GOOGLE_SERVICE_ACCOUNT_JSON', '').strip()
    if not key_file or not os.path.exists(key_file):
        return None
    try:
        from google.oauth2 import service_account
        from googleapiclient.discovery import build
        creds     = service_account.Credentials.from_service_account_file(
            key_file, scopes=['https://www.googleapis.com/auth/calendar'])
        delegated = creds.with_subject(calendar_id)
        service   = build('calendar', 'v3', credentials=delegated, cache_discovery=False)
        s = _to_utc_dt(summary.get('startISO'), 9)
        e = _to_utc_dt(summary.get('endISO'),   10)
        body = {
            'summary':     summary.get('title', 'VaniDesk Event'),
            'description': summary.get('description', '') or summary.get('notes', ''),
            'location':    summary.get('location', ''),
            'start':       {'dateTime': s.strftime('%Y-%m-%dT%H:%M:%S') + 'Z', 'timeZone': 'UTC'},
            'end':         {'dateTime': e.strftime('%Y-%m-%dT%H:%M:%S') + 'Z', 'timeZone': 'UTC'},
            'reminders':   {'useDefault': False, 'overrides': [
                {'method': 'email', 'minutes': 30}, {'method': 'popup', 'minutes': 10}]},
        }
        return service.events().insert(calendarId=calendar_id, body=body, sendUpdates='all').execute()
    except Exception as ex:
        print(f'[notify] GCal push failed: {ex}')
        return None


# ── Main route ────────────────────────────────────────────────────────────────

@notify_bp.route('/send', methods=['POST'])
def send_notification():
    data     = request.get_json(silent=True) or {}
    to_email = (data.get('email') or '').strip()
    summary  = data.get('summary') or {}

    if not to_email:
        return jsonify({'error': 'email is required'}), 400
    if not summary.get('title'):
        return jsonify({'error': 'summary.title is required'}), 400

    cfg = _smtp_cfg()
    if not cfg['user'] or not cfg['password']:
        return jsonify({'error': 'SMTP not configured. Set SMTP_USER and SMTP_PASSWORD in .env'}), 503

    has_schedule = bool(summary.get('startISO') or summary.get('date'))
    gcal_event   = None

    # Optional: push directly to Google Calendar via API
    if has_schedule:
        gcal_event = _push_to_google_calendar(summary, to_email)

    try:
        ics_content = _build_ics(summary, cfg['user']) if has_schedule else None

        # ── Build the email ───────────────────────────────────────────────────
        # Structure that makes Gmail show "Add to Calendar":
        #
        #   multipart/mixed
        #     └─ multipart/alternative
        #          ├─ text/plain
        #          ├─ text/html
        #          └─ text/calendar; method=REQUEST   ← inline, triggers Gmail button
        #     └─ application/octet-stream (invite.ics as downloadable attachment)

        outer = MIMEMultipart('mixed')
        outer['From']    = cfg['user']
        outer['To']      = to_email
        outer['Subject'] = f"📅 VaniDesk: {summary.get('title', 'Task Summary')}"

        # multipart/alternative holds the readable body + inline calendar part
        alt = MIMEMultipart('alternative')

        # 1. Plain text fallback
        alt.attach(MIMEText(_build_plain(summary), 'plain', 'utf-8'))

        # 2. HTML body
        alt.attach(MIMEText(_build_html(summary), 'html', 'utf-8'))

        # 3. Inline text/calendar — this is what triggers Gmail's "Add to Calendar" button
        if ics_content:
            cal_inline = MIMEText(ics_content, 'calendar', 'utf-8')
            cal_inline.set_param('method', 'REQUEST')
            cal_inline.set_param('name', 'invite.ics')
            # inline (not attachment) so Gmail processes it as a calendar invite
            cal_inline.add_header('Content-Disposition', 'inline', filename='invite.ics')
            alt.attach(cal_inline)

        outer.attach(alt)

        # 4. Also attach as a downloadable .ics file for Outlook / other clients
        if ics_content:
            ics_bytes = ics_content.encode('utf-8')
            attach    = MIMEBase('application', 'octet-stream')
            attach.set_payload(ics_bytes)
            encoders.encode_base64(attach)
            attach.add_header('Content-Disposition', 'attachment', filename='invite.ics')
            attach.add_header('Content-Type', 'application/octet-stream; name="invite.ics"')
            outer.attach(attach)

        # ── Send ──────────────────────────────────────────────────────────────
        with smtplib.SMTP(cfg['host'], cfg['port'], timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(cfg['user'], cfg['password'])
            server.sendmail(cfg['user'], to_email, outer.as_string())

        return jsonify({
            'success':        True,
            'calendarInvite': has_schedule,
            'googleCalendar': gcal_event is not None,
        }), 200

    except smtplib.SMTPAuthenticationError:
        return jsonify({'error': 'Gmail auth failed. Use an App Password — https://myaccount.google.com/apppasswords'}), 503
    except smtplib.SMTPException as ex:
        return jsonify({'error': f'SMTP error: {str(ex)}'}), 503
    except Exception as ex:
        print(f'[notify] send error: {ex}')
        return jsonify({'error': str(ex)}), 500
