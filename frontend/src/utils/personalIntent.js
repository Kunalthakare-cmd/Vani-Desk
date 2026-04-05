import { newId } from './personalStore';

const WEEKDAYS = [
    ['sunday', 0], ['monday', 1], ['tuesday', 2], ['wednesday', 3],
    ['thursday', 4], ['friday', 5], ['saturday', 6],
];

const TRAVEL_KEYWORDS = {
    train: '🚂', railway: '🚂', rail: '🚂',
    flight: '✈️', fly: '✈️', airplane: '✈️', plane: '✈️', airport: '✈️',
    bus: '🚌', coach: '🚌',
    metro: '🚇', subway: '🚇', tube: '🚇',
    cab: '🚕', taxi: '🚕', uber: '🚕', ola: '🚕',
    car: '🚗', drive: '🚗',
    ship: '🚢', cruise: '🚢', ferry: '🚢', boat: '🚢',
    hotel: '🏨', checkin: '🏨', checkout: '🏨',
    trip: '🧳', travel: '🧳', journey: '🧳', tour: '🧳', vacation: '🌴', holiday: '🌴',
    doctor: '🏥', hospital: '🏥', dentist: '🦷',
    birthday: '🎂', party: '🎉', wedding: '💍', anniversary: '💑',
    exam: '📝', interview: '💼', presentation: '📊',
    gym: '💪', workout: '💪', yoga: '🧘',
    lunch: '🍽️', dinner: '🍽️', breakfast: '🍳', coffee: '☕',
    meeting: '📅', appointment: '📅',
};

// Keywords that are strong enough to be travel/event anchors on their own
const STRONG_TRAVEL = /\b(train|flight|fly|plane|bus|metro|cab|taxi|uber|ola|trip|travel|journey|tour|vacation|holiday|cruise|ferry|ship|doctor|dentist|exam|interview|presentation|gym|workout|yoga|meeting|appointment)\b/i;

function getTravelEmoji(text) {
    const lower = text.toLowerCase();
    for (const [kw, emoji] of Object.entries(TRAVEL_KEYWORDS)) {
        if (lower.includes(kw)) return emoji;
    }
    return null;
}

export function stripTimePhrases(str) {
    return str
        .replace(/\b(at|on|by)\s+\d{1,2}(:\d{2})?\s*(am|pm)?\b/gi, '')
        .replace(/\b(today|tomorrow)\b/gi, '')
        .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
        .replace(/\b\d{1,2}(?:st|nd|rd|th)?\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, '')
        .replace(/\b\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\b/g, '')
        .replace(/\s+/g, ' ')
        .replace(/^[,\s]+|[,\s]+$/g, '')
        .trim();
}

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

function parseTimeOnDate(str, baseDate) {
    const d = new Date(baseDate);
    const m = str.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    if (!m) {
        const h24 = str.match(/\b(\d{1,2}):(\d{2})\b/);
        if (h24) { d.setHours(parseInt(h24[1], 10), parseInt(h24[2], 10), 0, 0); return d; }
        return null;
    }
    let h = parseInt(m[1], 10);
    const min = m[2] ? parseInt(m[2], 10) : 0;
    const ap = m[3].toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    d.setHours(h, min, 0, 0);
    return d;
}

// Parse explicit calendar date — never matches bare numbers or times
function parseExplicitDate(str, now) {
    const MONTHS = ['january','february','march','april','may','june','july',
                    'august','september','october','november','december'];
    const lower = str.toLowerCase();

    // "15th June", "June 15", "7 april", "april 7th"
    for (let mi = 0; mi < MONTHS.length; mi++) {
        const mname = MONTHS[mi];
        const re1 = new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+${mname}`, 'i');
        const re2 = new RegExp(`${mname}\\s+(\\d{1,2})(?:st|nd|rd|th)?`, 'i');
        const m = lower.match(re1) || lower.match(re2);
        if (m) {
            const day = parseInt(m[1], 10);
            if (day < 1 || day > 31) continue;
            const year = now.getFullYear();
            const d = new Date(year, mi, day);
            if (isNaN(d.getTime())) continue;
            if (d < startOfDay(now)) d.setFullYear(year + 1);
            return d;
        }
    }

    // DD/MM/YYYY or DD-MM-YYYY (3-part only — avoids matching times)
    const full = str.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/);
    if (full) {
        const day = parseInt(full[1], 10);
        const mon = parseInt(full[2], 10) - 1;
        const yr  = parseInt(full[3], 10) + (full[3].length === 2 ? 2000 : 0);
        const d   = new Date(yr, mon, day);
        if (!isNaN(d.getTime()) && day >= 1 && day <= 31 && mon >= 0 && mon <= 11) return d;
    }

    return null;
}

function nextWeekday(now, targetDow) {
    const d = startOfDay(now);
    const cur = d.getDay();
    let add = (targetDow - cur + 7) % 7;
    if (add === 0) add = 7;
    d.setDate(d.getDate() + add);
    return d;
}

export function resolveDayAnchor(lower, now) {
    if (lower.includes('tomorrow')) {
        const d = startOfDay(now); d.setDate(d.getDate() + 1); return d;
    }
    if (lower.includes('today')) return startOfDay(now);
    for (const [name, dow] of WEEKDAYS) {
        if (lower.includes(name)) return nextWeekday(now, dow);
    }
    const explicit = parseExplicitDate(lower, now);
    if (explicit) return startOfDay(explicit);
    return null;
}

function extractParticipants(text) {
    const m = text.match(
        /\b(?:with|from)\s+([a-zA-Z][a-zA-Z\s,.]+?)(?=\s+(?:on|at|tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|$)/i
    );
    if (!m) return [];
    return m[1].split(/,|\band\b/i).map(s => s.trim()).filter(Boolean).slice(0, 5);
}

function formatSpoken(date) {
    try {
        return date.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch { return date.toISOString(); }
}

/**
 * Smart segment splitter.
 * Splits on "and" ONLY when each side has its own date/travel keyword,
 * so "train and hotel on Monday" stays together but
 * "flight on Monday and meeting on Wednesday" splits correctly.
 */
function splitSegments(text) {
    const cleaned = text.trim();
    if (!cleaned) return [cleaned];

    // First split on hard delimiters
    const hardParts = cleaned
        .split(/\s*(?:;|\.(?:\s+|$)|\balso\b|\bthen\b|\bplus\b)\s*/i)
        .map(s => s.trim())
        .filter(s => s.length > 2);

    // Then try to split each part on "and" if both sides have a date anchor or travel keyword
    const result = [];
    for (const part of hardParts) {
        const andParts = part.split(/\s+and\s+/i);
        if (andParts.length < 2) { result.push(part); continue; }

        // Check if splitting makes sense: each piece should have its own date or travel keyword
        const pieces = [];
        let current = andParts[0];
        for (let i = 1; i < andParts.length; i++) {
            const next = andParts[i];
            const nextLower = next.toLowerCase();
            const hasDate = resolveDayAnchor(nextLower, new Date()) !== null;
            const hasTravel = STRONG_TRAVEL.test(next);
            if (hasDate || hasTravel) {
                pieces.push(current.trim());
                current = next;
            } else {
                current += ' and ' + next;
            }
        }
        pieces.push(current.trim());
        result.push(...pieces.filter(s => s.length > 2));
    }
    return result;
}

function buildTask(title, raw, now, dueDate = null) {
    let priority = 'medium';
    if (/\b(urgent|asap|high\s+priority)\b/i.test(raw)) priority = 'high';
    if (/\b(low\s+priority)\b/i.test(raw)) priority = 'low';
    const emoji = getTravelEmoji(title);
    return {
        id: newId(),
        title: emoji ? `${emoji} ${title.slice(0, 195)}` : title.slice(0, 200),
        completed: false,
        priority,
        dueDate,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
    };
}

function buildEvent(title, when, participants, durationMin = 60, emoji = null) {
    const end = new Date(when.getTime() + durationMin * 60 * 1000);
    const displayTitle = emoji ? `${emoji} ${title.slice(0, 115)}` : title.slice(0, 120);
    return {
        id: newId(),
        title: displayTitle,
        startISO: when.toISOString(),
        endISO: end.toISOString(),
        participants,
        notes: '',
    };
}

function buildReminder(title, when, category = 'general') {
    return {
        id: newId(),
        title,
        fireAt: when.toISOString(),
        snoozedUntil: null,
        done: false,
        category,
        smartNudge: category === 'lifestyle' || category === 'followup',
        recurrence: { kind: 'none' },
        linkedTaskId: null,
    };
}

// Clean a raw segment into a short event/task title
function cleanTitle(raw) {
    return raw
        .replace(/\b(i have|i've got|i got|i am taking|i'm taking|i am going|i'm going|i will|i'll|i need to|i must|i have to)\b/gi, '')
        .replace(/\b(on|at|by|from|to)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today)/gi, '')
        .replace(/\b\d{1,2}(?:st|nd|rd|th)?\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, '')
        .replace(/\b\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\b/g, '')
        .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function extractFromSegment(segment, now) {
    const raw = segment.trim();
    if (!raw) return { tasks: [], events: [], reminders: [], clarify: null };
    const lower = raw.toLowerCase();
    const out = { tasks: [], events: [], reminders: [], clarify: null };

    // ── Reminder ──────────────────────────────────────────────────────────────
    if (/\bremind\s+me\b/i.test(raw) || /\bdon'?t\s+forget\s+to\b/i.test(raw) || /\bping\s+me\b/i.test(raw)) {
        const after = raw
            .replace(/^.*?\bremind\s+me\s+(?:to\s+)?/i, '')
            .replace(/^.*?\bdon'?t\s+forget\s+to\s+/i, '')
            .replace(/^.*?\bping\s+me\s+(?:to\s+)?/i, '')
            .trim();
        const dayAnchor = resolveDayAnchor(lower, now) || startOfDay(now);
        let when = parseTimeOnDate(lower, dayAnchor);
        if (!when) { when = new Date(dayAnchor); when.setHours(9, 0, 0, 0); }
        const title = stripTimePhrases(after) || after || 'Reminder';
        if (title.length < 2) { out.clarify = 'What should I remind you about?'; return out; }
        const cat = /\b(water|stretch|break|walk)\b/i.test(title) ? 'lifestyle' : 'general';
        out.reminders.push(buildReminder(title, when, cat));
        return out;
    }

    // ── Follow-up ─────────────────────────────────────────────────────────────
    if (/\bfollow[\s-]?up\b/i.test(raw)) {
        const dayAnchor = resolveDayAnchor(lower, now) || startOfDay(now);
        let when = parseTimeOnDate(lower, dayAnchor) || new Date(dayAnchor);
        if (!parseTimeOnDate(lower, dayAnchor)) when.setHours(10, 0, 0, 0);
        const title = stripTimePhrases(raw.replace(/\bfollow[\s-]?up\s+(?:on|with)?\s*/i, '')) || 'Follow-up';
        out.reminders.push(buildReminder(`Follow-up: ${title}`, when, 'followup'));
        return out;
    }

    // ── Travel / transport events ─────────────────────────────────────────────
    const travelEmoji = getTravelEmoji(raw);
    if (STRONG_TRAVEL.test(raw)) {
        const dayAnchor = resolveDayAnchor(lower, now);
        if (dayAnchor) {
            const when = parseTimeOnDate(lower, dayAnchor)
                || (() => { const d = new Date(dayAnchor); d.setHours(8, 0, 0, 0); return d; })();
            let title = cleanTitle(raw);
            if (!title) title = raw.trim();
            out.events.push(buildEvent(title, when, [], 120, travelEmoji));
            out.tasks.push(buildTask(title, raw, now, when.toISOString()));
            return out;
        }
        // No date — just a task
        const title = cleanTitle(raw) || raw.trim();
        out.tasks.push(buildTask(title, raw, now, null));
        return out;
    }

    // ── Meeting / appointment / call / sync ───────────────────────────────────
    if (
        /\b(meeting|schedule|appointment|call|sync|catch\s*up|book|interview|presentation|seminar|conference)\b/i.test(raw) ||
        /\b(let'?s|let us)\s+(meet|sync)\b/i.test(lower)
    ) {
        const participants = extractParticipants(raw);
        const dayAnchor = resolveDayAnchor(lower, now);
        if (!dayAnchor) { out.clarify = 'What day should I put on the calendar?'; return out; }
        const when = parseTimeOnDate(lower, dayAnchor);
        if (!when) { out.clarify = 'What time works for that?'; return out; }
        let title = raw
            .replace(/\b(meeting|schedule|appointment|call|sync|catch\s*up|book|interview|presentation)\s+(?:with\s+)?/gi, '')
            .replace(/\b(let'?s|let us)\s+(meet|sync)\s*/gi, '')
            .replace(/\bwith\s+[a-zA-Z][a-zA-Z\s,.]+\b/gi, '')
            .trim();
        title = stripTimePhrases(title) || 'Meeting';
        if (participants.length) title = `${title} (${participants.join(', ')})`;
        out.events.push(buildEvent(title, when, participants, 60, travelEmoji));
        return out;
    }

    // ── Explicit task keywords ────────────────────────────────────────────────
    if (
        /\badd\s+(?:a\s+)?task\b/i.test(raw) ||
        /^todo[:\s]/i.test(raw) ||
        /^need\s+to\b/i.test(raw) ||
        /^remember\s+to\b/i.test(raw) ||
        /^make\s+sure\s+to\b/i.test(raw) ||
        /^i\s+need\s+to\b/i.test(raw) ||
        /^i\s+have\s+to\b/i.test(raw) ||
        /^i\s+must\b/i.test(raw)
    ) {
        let title = raw
            .replace(/^.*?\badd\s+(?:a\s+)?task\s*[:\s]*/i, '')
            .replace(/^.*?\btodo\s*[:\s]*/i, '')
            .replace(/^.*?\b(?:need|have)\s+to\s+/i, '')
            .replace(/^.*?\bremember\s+to\s+/i, '')
            .replace(/^.*?\bmake\s+sure\s+to\s+/i, '')
            .replace(/^.*?\bi\s+must\s+/i, '')
            .trim();
        title = stripTimePhrases(title) || title;
        if (!title) { out.clarify = 'What should I add to your to-do list?'; return out; }
        const anchor = resolveDayAnchor(lower, now);
        let dueDate = null;
        if (anchor) { const t = parseTimeOnDate(lower, anchor); dueDate = (t || anchor).toISOString(); }
        out.tasks.push(buildTask(title, raw, now, dueDate));
        return out;
    }

    // ── "I have X on <date>" — generic event/task ─────────────────────────────
    if (/\bi\s+have\b/i.test(raw)) {
        const dayAnchor = resolveDayAnchor(lower, now);
        if (dayAnchor) {
            const when = parseTimeOnDate(lower, dayAnchor)
                || (() => { const d = new Date(dayAnchor); d.setHours(9, 0, 0, 0); return d; })();
            const title = cleanTitle(raw) || raw.trim();
            const evEmoji = getTravelEmoji(raw);
            out.events.push(buildEvent(title, when, [], 60, evEmoji));
            out.tasks.push(buildTask(title, raw, now, when.toISOString()));
            return out;
        }
    }

    // ── Passive: "send the report by Friday" ─────────────────────────────────
    if (/\bby\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today)\b/i.test(lower)) {
        const anchor = resolveDayAnchor(lower, now);
        if (anchor) {
            const t = parseTimeOnDate(lower, anchor);
            const due = t || anchor;
            const title = stripTimePhrases(raw.replace(/\bby\s+\w+\b/i, '')) || raw;
            if (title.length > 3) { out.tasks.push(buildTask(title, raw, now, due.toISOString())); return out; }
        }
    }

    return out;
}

function mergePatches(a, b) {
    return {
        tasks:     [...a.tasks,     ...b.tasks],
        events:    [...a.events,    ...b.events],
        reminders: [...a.reminders, ...b.reminders],
        clarifies: [...(a.clarifies || []), ...(b.clarifies || [])].filter(Boolean),
    };
}

function followUpTaskForEvent(ev, now) {
    const end = new Date(ev.endISO);
    const due = new Date(end);
    due.setDate(due.getDate() + 1);
    due.setHours(17, 0, 0, 0);
    const shortTitle = ev.title.replace(/^[^\w]+/, '').replace(/\s*\([^)]*\)\s*$/, '').trim() || ev.title;
    return buildTask(`Follow up after: ${shortTitle.slice(0, 80)}`, `follow-up ${shortTitle}`, now, due.toISOString());
}

function tryContextCommand(text, now, ctx, data) {
    const lower = text.toLowerCase().trim();
    const { lastTaskId, lastEventId, lastReminderId } = ctx;

    if (/^(mark\s+(it|that|this)\s+)?(as\s+)?done\.?$/.test(lower) || lower === 'done' || lower === 'complete') {
        const tid = lastTaskId;
        if (!tid) return { kind: 'clarify', message: "I don't have a recent task to mark. Which task did you mean?" };
        const task = data.tasks.find(t => t.id === tid);
        if (!task || task.completed) return { kind: 'clarify', message: 'That task is already done or was removed.' };
        return {
            kind: 'apply', patch: {},
            mutate: (prev) => ({
                ...prev,
                tasks: prev.tasks.map(t => t.id === tid
                    ? { ...t, completed: true, completedAt: now.toISOString(), updatedAt: now.toISOString() }
                    : t),
            }),
            speak: `Marked "${task.title}" as done.`,
        };
    }

    const moveRe = /^(move|reschedule|push)\s+(it|that|the\s+meeting|the\s+event|the\s+reminder|the\s+task)?\s*(to\s+)?tomorrow\b/i;
    if (moveRe.test(lower)) {
        const eid = lastEventId;
        const rid = lastReminderId;
        if (eid) {
            const ev = data.events.find(e => e.id === eid);
            if (!ev) return { kind: 'clarify', message: "I couldn't find that event to reschedule." };
            const start = new Date(ev.startISO);
            const dur = new Date(ev.endISO).getTime() - start.getTime();
            const tomorrow = startOfDay(now); tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(start.getHours(), start.getMinutes(), 0, 0);
            return {
                kind: 'apply', patch: {},
                mutate: (prev) => ({ ...prev, events: prev.events.map(e => e.id === eid
                    ? { ...e, startISO: tomorrow.toISOString(), endISO: new Date(tomorrow.getTime() + dur).toISOString() }
                    : e) }),
                speak: `Moved "${ev.title}" to tomorrow at ${formatSpoken(tomorrow)}.`,
            };
        }
        if (rid) {
            const rem = data.reminders.find(r => r.id === rid);
            if (!rem) return { kind: 'clarify', message: "I couldn't find that reminder to move." };
            const t = new Date(rem.fireAt);
            const tomorrow = startOfDay(now); tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(t.getHours(), t.getMinutes(), 0, 0);
            return {
                kind: 'apply', patch: {},
                mutate: (prev) => ({ ...prev, reminders: prev.reminders.map(r => r.id === rid
                    ? { ...r, fireAt: tomorrow.toISOString() }
                    : r) }),
                speak: `Moved your reminder to ${formatSpoken(tomorrow)}.`,
            };
        }
        return { kind: 'clarify', message: 'What should I move to tomorrow — the last meeting or reminder?' };
    }

    return null;
}

function aggregateConversation(text, now) {
    const segments = splitSegments(text);
    const list = segments.length ? segments : [text.trim()];
    let acc = { tasks: [], events: [], reminders: [], clarifies: [] };
    for (const seg of list) {
        const part = extractFromSegment(seg, now);
        if (part.clarify) acc.clarifies.push(part.clarify);
        acc = mergePatches(acc, part);
    }
    return acc;
}

function speakFromPatch(patch) {
    const bits = [];
    const eventTitles = new Set((patch.events || []).map(e => e.title));
    (patch.events || []).forEach(e =>
        bits.push(`Added to calendar: ${e.title} on ${formatSpoken(new Date(e.startISO))}.`));
    (patch.tasks || []).forEach(t => {
        if (!eventTitles.has(t.title) && !/^follow up after:/i.test(t.title))
            bits.push(`To-do: ${t.title}.`);
    });
    (patch.reminders || []).forEach(r =>
        bits.push(`Reminder: ${r.title} at ${formatSpoken(new Date(r.fireAt))}.`));
    return bits.join(' ');
}

export function processPersonalUtterance(text, now = new Date(), ctx = {}, data = { tasks: [], events: [], reminders: [] }) {
    const ctxCmd = tryContextCommand(text, now, ctx, data);
    if (ctxCmd) return ctxCmd;

    const agg = aggregateConversation(text, now);
    const hasItems = agg.tasks.length + agg.events.length + agg.reminders.length > 0;

    if (agg.clarifies.length && !hasItems) {
        return { kind: 'clarify', message: agg.clarifies[0] };
    }
    if (!hasItems) return { kind: 'none' };

    // Add follow-up tasks only for events that don't already have a matching task
    const extraTasks = [];
    for (const ev of agg.events) {
        const bare = ev.title.replace(/^[^\w]+/, '').trim();
        const alreadyHasTask = agg.tasks.some(t => t.title.replace(/^[^\w]+/, '').trim() === bare);
        if (!alreadyHasTask) extraTasks.push(followUpTaskForEvent(ev, now));
    }

    const patch = {
        tasks:     [...agg.tasks, ...extraTasks],
        events:    agg.events,
        reminders: agg.reminders,
    };

    let speak = speakFromPatch(patch);
    if (agg.clarifies.length) speak += ` Note: ${agg.clarifies[0]}`;

    return { kind: 'apply', patch, speak };
}

export function extractPassiveFromTranscript(text, now = new Date()) {
    const agg = aggregateConversation(text, now);
    if (!agg.tasks.length && !agg.events.length && !agg.reminders.length) return null;
    return { tasks: agg.tasks, events: agg.events, reminders: agg.reminders };
}

export function parsePersonalMessage(text, now = new Date()) {
    return processPersonalUtterance(text, now, {}, { tasks: [], events: [], reminders: [] });
}
