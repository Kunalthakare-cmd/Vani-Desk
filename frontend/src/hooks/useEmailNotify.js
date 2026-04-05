/**
 * useEmailNotify
 * Sends ONE email per patch containing ALL new items (events + tasks + reminders).
 * Auto-sends to stored email. Asks once if no email is known.
 */
import { useCallback, useRef, useState } from 'react';
import api from '../api/client';

const IDLE      = 'idle';
const ASK_EMAIL = 'asking_email';
const SENDING   = 'sending';
const DONE      = 'done';
const ERROR     = 'error';

function extractEmail(text) {
    const m = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
    return m ? m[0] : null;
}

function getStoredEmail() {
    try {
        const u = JSON.parse(localStorage.getItem('user') || '{}');
        return u.email || localStorage.getItem('notifyEmail') || '';
    } catch { return ''; }
}

/**
 * Build a summary from a PATCH (multiple items) rather than a single item.
 * The first event (or task with dueDate) provides the calendar date for the .ics.
 */
function buildPatchSummary(patch) {
    const events    = patch.events    || [];
    const tasks     = patch.tasks     || [];
    const reminders = patch.reminders || [];

    // Collect all item titles for the description
    const lines = [];
    events.forEach(e => {
        const d = new Date(e.startISO);
        lines.push(`📅 ${e.title} — ${d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`);
    });
    tasks.filter(t => !t.title.startsWith('Follow up after:')).forEach(t => {
        const due = t.dueDate ? new Date(t.dueDate).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'no date';
        lines.push(`☑ ${t.title} — due ${due}`);
    });
    reminders.forEach(r => {
        const at = new Date(r.fireAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        lines.push(`🔔 ${r.title} — ${at}`);
    });

    // Use the first scheduled item for the .ics date
    const anchor = events[0] || tasks.find(t => t.dueDate) || reminders[0];
    const startISO = anchor?.startISO || anchor?.dueDate || anchor?.fireAt || null;
    const endISO   = anchor?.endISO   || null;

    // Title: first item or count
    const totalItems = events.length + tasks.filter(t => !t.title.startsWith('Follow up after:')).length + reminders.length;
    const title = totalItems === 1
        ? (anchor?.title || 'New item')
        : `${totalItems} new items added`;

    const startDate = startISO ? new Date(startISO) : null;

    return {
        type:        events.length > 0 ? 'event' : 'task',
        title,
        description: lines.join('\n'),
        date:        startDate ? startDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '',
        time:        startDate ? startDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '',
        notes:       lines.join('\n'),
        startISO,
        endISO,
        location:    '',
    };
}

export function useEmailNotify() {
    const [state, setState]          = useState(IDLE);
    const [currentPrompt, setPrompt] = useState(null);

    const stateRef   = useRef(IDLE);
    const patchRef   = useRef(null);   // stores the full patch, not just one item

    const setS = (s) => { stateRef.current = s; setState(s); };

    const reset = useCallback(() => {
        setS(IDLE);
        setPrompt(null);
        patchRef.current = null;
    }, []);

    const doSend = useCallback(async (email) => {
        const summary = buildPatchSummary(patchRef.current || {});
        setS(SENDING);
        setPrompt(null);
        try {
            const res = await api.post('/notify/send', { email, summary });
            const hasInvite = res.data?.calendarInvite;
            const reply = hasInvite
                ? `✅ Sent to ${email} with a calendar invite!`
                : `✅ Summary sent to ${email}.`;
            setS(DONE);
            setPrompt(reply);
            setTimeout(reset, 4000);
            return { consumed: true, reply };
        } catch (err) {
            const msg = err.response?.data?.error || 'Email send failed.';
            setS(ERROR);
            const reply = `Sorry, couldn't send: ${msg}`;
            setPrompt(reply);
            setTimeout(reset, 5000);
            return { consumed: true, reply };
        }
    }, [reset]);

    /**
     * Call with the full patch after items are added.
     * Sends immediately if email is known, asks once if not.
     */
    const triggerForPatch = useCallback((patch) => {
        const events    = patch.events    || [];
        const tasks     = patch.tasks     || [];
        const reminders = patch.reminders || [];
        const hasItems  = events.length + tasks.filter(t => !t.title.startsWith('Follow up after:')).length + reminders.length > 0;
        if (!hasItems) return;
        if (stateRef.current !== IDLE) return;

        patchRef.current = patch;
        const email = getStoredEmail();
        if (email) {
            doSend(email);
        } else {
            setS(ASK_EMAIL);
            setPrompt("What email should I send the summary to?");
        }
    }, [doSend]);

    // Keep backward-compat: single item trigger
    const triggerForItem = useCallback((item) => {
        if (!item) return;
        triggerForPatch({
            events:    item.startISO ? [item] : [],
            tasks:     item.dueDate  ? [item] : (!item.startISO ? [item] : []),
            reminders: item.fireAt   ? [item] : [],
        });
    }, [triggerForPatch]);

    const handleUserReply = useCallback(async (text) => {
        if (stateRef.current !== ASK_EMAIL) return { consumed: false, reply: null };
        const found = extractEmail(text);
        if (found) {
            localStorage.setItem('notifyEmail', found);
            return doSend(found);
        }
        const prompt = "I didn't catch a valid email. Please type your email address.";
        setPrompt(prompt);
        return { consumed: true, reply: prompt };
    }, [doSend]);

    return {
        triggerForPatch,
        triggerForItem,
        handleUserReply,
        currentPrompt,
        isBusy:   state === SENDING,
        isActive: state === ASK_EMAIL,
        reset,
    };
}
