const KEY = 'vani_personal_last_refs';

export function readPersonalContext() {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return { lastTaskId: null, lastEventId: null, lastReminderId: null };
        const p = JSON.parse(raw);
        return {
            lastTaskId: p.lastTaskId || null,
            lastEventId: p.lastEventId || null,
            lastReminderId: p.lastReminderId || null,
        };
    } catch {
        return { lastTaskId: null, lastEventId: null, lastReminderId: null };
    }
}

export function writePersonalContext(updates) {
    const prev = readPersonalContext();
    const next = { ...prev, ...updates };
    localStorage.setItem(KEY, JSON.stringify(next));
}

export function touchFromPatch(patch) {
    const u = {};
    const tasks = patch.tasks || [];
    const events = patch.events || [];
    const reminders = patch.reminders || [];
    if (tasks.length) u.lastTaskId = tasks[tasks.length - 1].id;
    if (events.length) u.lastEventId = events[events.length - 1].id;
    if (reminders.length) u.lastReminderId = reminders[reminders.length - 1].id;
    if (Object.keys(u).length) writePersonalContext(u);
}
