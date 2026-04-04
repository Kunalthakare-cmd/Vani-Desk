const PREFIX = 'vani_personal_';

export function defaultPersonalData() {
    return { tasks: [], events: [], reminders: [] };
}

export function getPersonalStorageKey() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const id = user.id || user.email || user.name || 'anon';
    return `${PREFIX}${id}`;
}

function normalizeTask(t) {
    const now = new Date().toISOString();
    return {
        ...t,
        priority: t.priority || 'medium',
        completed: !!t.completed,
        completedAt: t.completedAt || null,
        dueDate: t.dueDate || null,
        createdAt: t.createdAt || now,
        updatedAt: t.updatedAt || t.createdAt || now,
    };
}

function normalizeEvent(e) {
    return {
        ...e,
        participants: Array.isArray(e.participants) ? e.participants : [],
        notes: e.notes || '',
    };
}

function normalizeReminder(r) {
    return {
        ...r,
        snoozedUntil: r.snoozedUntil || null,
        category: r.category || 'general',
        smartNudge: !!r.smartNudge,
        recurrence: r.recurrence || { kind: 'none' },
        linkedTaskId: r.linkedTaskId || null,
    };
}

export function loadPersonalData() {
    try {
        const raw = localStorage.getItem(getPersonalStorageKey());
        if (!raw) return defaultPersonalData();
        const parsed = JSON.parse(raw);
        return {
            ...defaultPersonalData(),
            tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map(normalizeTask) : [],
            events: Array.isArray(parsed.events) ? parsed.events.map(normalizeEvent) : [],
            reminders: Array.isArray(parsed.reminders) ? parsed.reminders.map(normalizeReminder) : [],
        };
    } catch {
        return defaultPersonalData();
    }
}

export function savePersonalData(data) {
    localStorage.setItem(getPersonalStorageKey(), JSON.stringify(data));
}

export function newId() {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}
