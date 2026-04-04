import { newId } from './personalStore';

const WEEKDAYS = [
    ['sunday', 0],
    ['monday', 1],
    ['tuesday', 2],
    ['wednesday', 3],
    ['thursday', 4],
    ['friday', 5],
    ['saturday', 6],
];

export function stripTimePhrases(str) {
    return str
        .replace(/\b(at|on|by)\s+\d{1,2}(:\d{2})?\s*(am|pm)?\b/gi, '')
        .replace(/\b(today|tomorrow)\b/gi, '')
        .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
        .replace(/\s+/g, ' ')
        .replace(/^[,\s]+|[,\s]+$/g, '')
        .trim();
}

function parseTimeOnDate(str, baseDate) {
    const d = new Date(baseDate);
    const m = str.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    if (!m) {
        const h24 = str.match(/\b(\d{1,2}):(\d{2})\b/);
        if (h24) {
            d.setHours(parseInt(h24[1], 10), parseInt(h24[2], 10), 0, 0);
            return d;
        }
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

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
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
        const d = startOfDay(now);
        d.setDate(d.getDate() + 1);
        return d;
    }
    if (lower.includes('today')) {
        return startOfDay(now);
    }
    for (const [name, dow] of WEEKDAYS) {
        if (lower.includes(name)) {
            return nextWeekday(now, dow);
        }
    }
    return null;
}

function extractParticipants(text) {
    const m = text.match(
        /\b(?:with|from)\s+([a-zA-Z][a-zA-Z\s,.]+?)(?=\s+(?:on|at|tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|$)/i
    );
    if (!m) return [];
    return m[1]
        .split(/,|\band\b/i)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5);
}

function formatSpoken(date) {
    try {
        return date.toLocaleString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    } catch {
        return date.toISOString();
    }
}

function splitSegments(text) {
    const cleaned = text.trim();
    if (!cleaned) return [];
    return cleaned
        .split(/\s*(?:,|;|\.(?:\s+|$)|\band\b|\balso\b|\bthen\b|\bplus\b)\s*/i)
        .map((s) => s.trim())
        .filter((s) => s.length > 2);
}

function buildTask(title, raw, now, dueDate = null) {
    let priority = 'medium';
    if (/\b(urgent|asap|high\s+priority)\b/i.test(raw)) priority = 'high';
    if (/\b(low\s+priority)\b/i.test(raw)) priority = 'low';
    return {
        id: newId(),
        title: title.slice(0, 200),
        completed: false,
        priority,
        dueDate,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
    };
}

function buildEvent(title, when, participants, durationMin = 60) {
    const end = new Date(when.getTime() + durationMin * 60 * 1000);
    return {
        id: newId(),
        title: title.slice(0, 120),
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

/** Extract tasks / events / reminders from a single conversational segment */
function extractFromSegment(segment, now) {
    const raw = segment.trim();
    if (!raw) return { tasks: [], events: [], reminders: [], clarify: null };
    const lower = raw.toLowerCase();

    const out = { tasks: [], events: [], reminders: [], clarify: null };

    // Reminder: remind me / don't forget / ping me
    if (/\bremind\s+me\b/i.test(raw) || /\bdon't\s+forget\s+to\b/i.test(raw) || /\bping\s+me\b/i.test(raw)) {
        const after = raw
            .replace(/^.*?\bremind\s+me\s+(?:to\s+)?/i, '')
            .replace(/^.*?\bdon't\s+forget\s+to\s+/i, '')
            .replace(/^.*?\bping\s+me\s+(?:to\s+)?/i, '')
            .trim();
        const dayAnchor = resolveDayAnchor(lower, now) || startOfDay(now);
        let when = parseTimeOnDate(lower, dayAnchor);
        if (!when) {
            when = new Date(dayAnchor);
            when.setHours(9, 0, 0, 0);
        }
        const title = stripTimePhrases(after) || after || 'Reminder';
        if (title.length < 2) {
            out.clarify = 'What should I remind you about?';
            return out;
        }
        const cat = /\b(water|stretch|break|walk)\b/i.test(title) ? 'lifestyle' : 'general';
        out.reminders.push(buildReminder(title, when, cat));
        return out;
    }

    // Follow-up phrasing
    if (/\bfollow[\s-]?up\b/i.test(raw)) {
        let dayAnchor;
        if (/\btomorrow\b/i.test(lower)) {
            dayAnchor = startOfDay(now);
            dayAnchor.setDate(dayAnchor.getDate() + 1);
        } else {
            dayAnchor = resolveDayAnchor(lower, now) || startOfDay(now);
        }
        let when = parseTimeOnDate(lower, dayAnchor) || new Date(dayAnchor);
        if (!parseTimeOnDate(lower, dayAnchor)) when.setHours(10, 0, 0, 0);
        const title = stripTimePhrases(raw.replace(/\bfollow[\s-]?up\s+(?:on|with)?\s*/i, '')) || 'Follow-up';
        out.reminders.push(buildReminder(`Follow-up: ${title}`, when, 'followup'));
        return out;
    }

    // Meeting / call / sync / catch up
    if (
        /\b(meeting|schedule|appointment|call|sync|catch\s*up|book)\b/i.test(raw) ||
        /\b(let's|let us)\s+(meet|sync)\b/i.test(lower)
    ) {
        const participants = extractParticipants(raw);
        const dayAnchor = resolveDayAnchor(lower, now);
        if (!dayAnchor) {
            out.clarify = 'What day should I put on the calendar?';
            return out;
        }
        const when = parseTimeOnDate(lower, dayAnchor);
        if (!when) {
            out.clarify = 'What time works for that?';
            return out;
        }
        let title = raw
            .replace(/\b(meeting|schedule|appointment|call|sync|catch\s*up|book)\s+(?:with\s+)?/gi, '')
            .replace(/\b(let's|let us)\s+(meet|sync)\s*/gi, '')
            .replace(/\bwith\s+[a-zA-Z][a-zA-Z\s,.]+\b/gi, '')
            .trim();
        title = stripTimePhrases(title) || 'Meeting';
        if (participants.length) {
            title = `${title.replace(/\s+$/g, '')} (${participants.join(', ')})`;
        }
        out.events.push(buildEvent(title, when, participants));
        return out;
    }

    // Tasks: explicit (segment-level anchors reduce false positives like "I need to know")
    if (
        /\badd\s+task\b/i.test(raw) ||
        /^todo\b/i.test(raw) ||
        /^need\s+to\b/i.test(raw) ||
        /^remember\s+to\b/i.test(raw) ||
        /^make\s+sure\s+to\b/i.test(raw)
    ) {
        let title = raw
            .replace(/^.*?\badd\s+task\s*[:\s]*/i, '')
            .replace(/^.*?\btodo\s*[:\s]*/i, '')
            .replace(/^.*?\bneed\s+to\s+/i, '')
            .replace(/^.*?\bremember\s+to\s+/i, '')
            .replace(/^.*?\bmake\s+sure\s+to\s+/i, '')
            .trim();
        title = stripTimePhrases(title) || title;
        if (!title) {
            out.clarify = 'What should I add to your to-do list?';
            return out;
        }
        const anchor = resolveDayAnchor(lower, now);
        let dueDate = null;
        if (anchor) {
            const t = parseTimeOnDate(lower, anchor);
            dueDate = (t || anchor).toISOString();
        }
        out.tasks.push(buildTask(title, raw, now, dueDate));
        return out;
    }

    // Passive: "send the report by Friday"
    if (/\bby\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today)\b/i.test(lower)) {
        const anchor = resolveDayAnchor(lower, now);
        if (anchor) {
            const t = parseTimeOnDate(lower, anchor);
            const due = t || anchor;
            const title = stripTimePhrases(raw.replace(/\bby\s+\w+\b/i, '')) || raw;
            if (title.length > 3) {
                out.tasks.push(buildTask(title, raw, now, due.toISOString()));
                return out;
            }
        }
    }

    return out;
}

function mergePatches(a, b) {
    return {
        tasks: [...a.tasks, ...b.tasks],
        events: [...a.events, ...b.events],
        reminders: [...a.reminders, ...b.reminders],
        clarifies: [...(a.clarifies || []), ...(b.clarifies || [])].filter(Boolean),
    };
}

function followUpTaskForEvent(ev, now) {
    const end = new Date(ev.endISO);
    const due = new Date(end);
    due.setDate(due.getDate() + 1);
    due.setHours(17, 0, 0, 0);
    const shortTitle = ev.title.replace(/\s*\([^)]*\)\s*$/, '').trim() || ev.title;
    return buildTask(`Follow up after: ${shortTitle.slice(0, 80)}`, `follow-up ${shortTitle}`, now, due.toISOString());
}

function tryContextCommand(text, now, ctx, data) {
    const lower = text.toLowerCase().trim();
    const { lastTaskId, lastEventId, lastReminderId } = ctx;

    if (/^(mark\s+(it|that|this)\s+)?(as\s+)?done\.?$/.test(lower) || lower === 'done' || lower === 'complete') {
        const tid = lastTaskId;
        if (!tid) {
            return { kind: 'clarify', message: "I don't have a recent task to mark. Which task did you mean?" };
        }
        const task = data.tasks.find((t) => t.id === tid);
        if (!task || task.completed) {
            return { kind: 'clarify', message: 'That task is already done or was removed.' };
        }
        return {
            kind: 'apply',
            patch: {},
            mutate: (prev) => ({
                ...prev,
                tasks: prev.tasks.map((t) =>
                    t.id === tid ? { ...t, completed: true, completedAt: now.toISOString(), updatedAt: now.toISOString() } : t
                ),
            }),
            speak: `Marked "${task.title}" as done.`,
        };
    }

    const moveRe =
        /^(move|reschedule|push)\s+(it|that|the\s+meeting|the\s+event|the\s+reminder|the\s+task)?\s*(to\s+)?tomorrow\b/i;
    if (moveRe.test(lower)) {
        const preferEvent = /meeting|event/.test(lower) || lastEventId;
        const eid = lastEventId;
        const rid = lastReminderId;
        if (preferEvent && eid) {
            const ev = data.events.find((e) => e.id === eid);
            if (!ev) {
                return { kind: 'clarify', message: "I couldn't find that event to reschedule." };
            }
            const start = new Date(ev.startISO);
            const end = new Date(ev.endISO);
            const dur = end.getTime() - start.getTime();
            const tomorrow = startOfDay(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(start.getHours(), start.getMinutes(), 0, 0);
            const newEnd = new Date(tomorrow.getTime() + dur);
            return {
                kind: 'apply',
                patch: {},
                mutate: (prev) => ({
                    ...prev,
                    events: prev.events.map((e) =>
                        e.id === eid ? { ...e, startISO: tomorrow.toISOString(), endISO: newEnd.toISOString() } : e
                    ),
                }),
                speak: `Moved "${ev.title}" to tomorrow at ${formatSpoken(tomorrow)}.`,
            };
        }
        if (rid) {
            const rem = data.reminders.find((r) => r.id === rid);
            if (!rem) {
                return { kind: 'clarify', message: "I couldn't find that reminder to move." };
            }
            const t = new Date(rem.fireAt);
            const tomorrow = startOfDay(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(t.getHours(), t.getMinutes(), 0, 0);
            return {
                kind: 'apply',
                patch: {},
                mutate: (prev) => ({
                    ...prev,
                    reminders: prev.reminders.map((r) => (r.id === rid ? { ...r, fireAt: tomorrow.toISOString() } : r)),
                }),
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
    if (patch.events?.length) {
        patch.events.forEach((e) => bits.push(`Calendar: ${e.title} at ${formatSpoken(new Date(e.startISO))}.`));
    }
    if (patch.tasks?.length) {
        patch.tasks.forEach((t) => {
            const label = /^follow up after:/i.test(t.title) ? 'Follow-up task' : 'To-do';
            bits.push(`${label}: ${t.title}.`);
        });
    }
    if (patch.reminders?.length) {
        patch.reminders.forEach((r) => bits.push(`Reminder: ${r.title} at ${formatSpoken(new Date(r.fireAt))}.`));
    }
    return bits.join(' ');
}

/**
 * Full pipeline: context commands → multi-segment extraction → optional follow-up tasks for new meetings.
 * @param {object} ctx — { lastTaskId, lastEventId, lastReminderId }
 * @param {object} data — current { tasks, events, reminders }
 */
export function processPersonalUtterance(text, now = new Date(), ctx = {}, data = { tasks: [], events: [], reminders: [] }) {
    const ctxCmd = tryContextCommand(text, now, ctx, data);
    if (ctxCmd) return ctxCmd;

    const agg = aggregateConversation(text, now);
    const hasItems = agg.tasks.length + agg.events.length + agg.reminders.length > 0;

    if (agg.clarifies.length && !hasItems) {
        return { kind: 'clarify', message: agg.clarifies[0] };
    }

    if (!hasItems) {
        return { kind: 'none' };
    }

    const extraTasks = [];
    for (const ev of agg.events) {
        extraTasks.push(followUpTaskForEvent(ev, now));
    }

    const patch = {
        tasks: [...agg.tasks, ...extraTasks],
        events: agg.events,
        reminders: agg.reminders,
    };

    let speak = speakFromPatch(patch);
    if (agg.clarifies.length) {
        speak += ` Note: ${agg.clarifies[0]}`;
    }

    return { kind: 'apply', patch, speak };
}

/**
 * Lighter extraction for assistant / customer dialogue (no context commands, stricter segments).
 */
export function extractPassiveFromTranscript(text, now = new Date()) {
    const agg = aggregateConversation(text, now);
    if (!agg.tasks.length && !agg.events.length && !agg.reminders.length) return null;
    if (agg.clarifies.length && !agg.tasks.length && !agg.events.length && !agg.reminders.length) return null;

    const patch = {
        tasks: agg.tasks,
        events: agg.events,
        reminders: agg.reminders,
    };
    return patch;
}

/** @deprecated use processPersonalUtterance */
export function parsePersonalMessage(text, now = new Date()) {
    return processPersonalUtterance(text, now, {}, { tasks: [], events: [], reminders: [] });
}
