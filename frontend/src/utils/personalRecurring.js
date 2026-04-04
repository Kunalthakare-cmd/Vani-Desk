import { newId } from './personalStore';

/**
 * Advance fireAt for recurring / interval reminders after snooze or acknowledge.
 */
export function nextFireAfterAcknowledge(reminder, now = new Date()) {
    const r = reminder.recurrence;
    if (!r || r.kind === 'none') return null;

    if (r.kind === 'interval' && r.intervalMinutes > 0) {
        return new Date(now.getTime() + r.intervalMinutes * 60 * 1000).toISOString();
    }
    if (r.kind === 'daily') {
        const base = new Date(reminder.fireAt);
        base.setDate(base.getDate() + 1);
        return base.toISOString();
    }
    if (r.kind === 'hourly' && r.intervalHours > 0) {
        return new Date(now.getTime() + r.intervalHours * 60 * 60 * 1000).toISOString();
    }
    return null;
}

export function createLifestyleReminder(template, now = new Date()) {
    const id = newId();
    const next = new Date(now);
    if (template.intervalMinutes) {
        next.setMinutes(next.getMinutes() + template.intervalMinutes);
    } else if (template.intervalHours) {
        next.setHours(next.getHours() + template.intervalHours);
    } else {
        next.setHours(next.getHours() + 1);
    }
    return {
        id,
        title: template.title,
        fireAt: next.toISOString(),
        snoozedUntil: null,
        done: false,
        category: 'lifestyle',
        smartNudge: true,
        recurrence: template.recurrence,
        linkedTaskId: null,
    };
}
