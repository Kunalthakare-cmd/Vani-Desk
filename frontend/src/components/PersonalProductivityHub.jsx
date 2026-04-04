import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckSquare, Clock, Plus, Trash2, Bell, Pencil } from 'lucide-react';
import { newId } from '../utils/personalStore';
import { overlaps, suggestSlotAfterConflict } from '../utils/personalCalendarUtils';
import { createLifestyleReminder, nextFireAfterAcknowledge } from '../utils/personalRecurring';
import { PersonalCalendarPanel } from './PersonalCalendarPanel';

const TABS = [
    { id: 'tasks', label: 'To-Do', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'reminders', label: 'Reminders', icon: Bell },
];

const LIFESTYLE_PRESETS = [
    {
        label: 'Water (every 2h)',
        template: {
            title: 'Drink water',
            intervalMinutes: 120,
            recurrence: { kind: 'interval', intervalMinutes: 120 },
        },
    },
    {
        label: 'Stretch (hourly)',
        template: {
            title: 'Stretch / move',
            intervalMinutes: 60,
            recurrence: { kind: 'interval', intervalMinutes: 60 },
        },
    },
    {
        label: 'Break (hourly)',
        template: {
            title: 'Take a short break',
            intervalHours: 1,
            recurrence: { kind: 'hourly', intervalHours: 1 },
        },
    },
    {
        label: 'Walk (daily 6pm)',
        template: {
            title: 'Evening walk',
            intervalMinutes: 0,
            recurrence: { kind: 'daily' },
        },
    },
];

function sortOpenTasks(list) {
    const pr = { high: 0, medium: 1, low: 2 };
    return [...list].sort((a, b) => {
        const pd = (pr[a.priority] ?? 1) - (pr[b.priority] ?? 1);
        if (pd !== 0) return pd;
        const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        return da - db;
    });
}

export const PersonalProductivityHub = ({ data, onChange }) => {
    const [tab, setTab] = useState('tasks');
    const [taskTitle, setTaskTitle] = useState('');
    const [eventTitle, setEventTitle] = useState('');
    const [eventStart, setEventStart] = useState('');
    const [eventEnd, setEventEnd] = useState('');
    const [reminderTitle, setReminderTitle] = useState('');
    const [reminderWhen, setReminderWhen] = useState('');
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editDraft, setEditDraft] = useState('');

    const { tasks, events, reminders } = data;

    const sortedEvents = useMemo(
        () => [...events].sort((a, b) => new Date(a.startISO) - new Date(b.startISO)),
        [events]
    );

    const conflicts = useMemo(() => {
        const list = [];
        for (let i = 0; i < events.length; i++) {
            for (let j = i + 1; j < events.length; j++) {
                if (overlaps(events[i], events[j])) {
                    list.push([events[i], events[j]]);
                }
            }
        }
        return list;
    }, [events]);

    const patchEvents = (fn) => onChange((prev) => ({ ...prev, events: fn(prev.events) }));

    const addTask = () => {
        const t = taskTitle.trim();
        if (!t) return;
        const now = new Date().toISOString();
        onChange((prev) => ({
            ...prev,
            tasks: [
                ...prev.tasks,
                {
                    id: newId(),
                    title: t,
                    completed: false,
                    priority: 'medium',
                    dueDate: null,
                    createdAt: now,
                    updatedAt: now,
                },
            ],
        }));
        setTaskTitle('');
    };

    const addEvent = () => {
        const title = eventTitle.trim();
        if (!title || !eventStart) return;
        const start = new Date(eventStart);
        const end = eventEnd ? new Date(eventEnd) : new Date(start.getTime() + 60 * 60 * 1000);
        const ev = { id: newId(), title, startISO: start.toISOString(), endISO: end.toISOString(), participants: [], notes: '' };
        onChange((prev) => {
            const hit = prev.events.find((e) => overlaps(e, ev));
            if (hit) {
                const { start: s, end: e } = suggestSlotAfterConflict(hit, start);
                const ok = window.confirm(
                    `Overlaps with "${hit.title}". Use suggested slot ${s.toLocaleString()} – ${e.toLocaleString()} instead?`
                );
                if (!ok) return prev;
                return {
                    ...prev,
                    events: [
                        ...prev.events,
                        {
                            ...ev,
                            startISO: s.toISOString(),
                            endISO: e.toISOString(),
                        },
                    ],
                };
            }
            return { ...prev, events: [...prev.events, ev] };
        });
        setEventTitle('');
        setEventStart('');
        setEventEnd('');
    };

    const addReminder = () => {
        const title = reminderTitle.trim();
        if (!title || !reminderWhen) return;
        const fireAt = new Date(reminderWhen);
        onChange((prev) => ({
            ...prev,
            reminders: [
                ...prev.reminders,
                {
                    id: newId(),
                    title,
                    fireAt: fireAt.toISOString(),
                    snoozedUntil: null,
                    done: false,
                    category: 'general',
                    smartNudge: false,
                    recurrence: { kind: 'none' },
                    linkedTaskId: null,
                },
            ],
        }));
        setReminderTitle('');
        setReminderWhen('');
    };

    const addPresetReminder = (preset) => {
        const base = createLifestyleReminder(preset.template);
        if (preset.template.recurrence?.kind === 'daily' && !preset.template.intervalMinutes) {
            const d = new Date();
            d.setHours(18, 0, 0, 0);
            if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
            base.fireAt = d.toISOString();
        }
        onChange((prev) => ({ ...prev, reminders: [...prev.reminders, base] }));
    };

    const toggleTaskComplete = (t) => {
        const now = new Date().toISOString();
        onChange((prev) => ({
            ...prev,
            tasks: prev.tasks.map((x) =>
                x.id === t.id
                    ? {
                          ...x,
                          completed: !x.completed,
                          completedAt: !x.completed ? now : null,
                          updatedAt: now,
                      }
                    : x
            ),
        }));
    };

    const saveTaskEdit = (id) => {
        const title = editDraft.trim();
        if (!title) return;
        const now = new Date().toISOString();
        onChange((prev) => ({
            ...prev,
            tasks: prev.tasks.map((x) => (x.id === id ? { ...x, title, updatedAt: now } : x)),
        }));
        setEditingTaskId(null);
    };

    const activeReminders = reminders.filter((r) => !r.done);
    const doneTasks = tasks.filter((t) => t.completed);
    const openTasks = sortOpenTasks(tasks.filter((t) => !t.completed));

    const onUpdateEvents = patchEvents;

    return (
        <div className="card p-0 overflow-hidden border border-indigo-100 shadow-lg">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-3">
                <h2 className="text-lg font-bold">Your day</h2>
                <p className="text-indigo-100 text-xs mt-0.5">Conversation-aware tasks, calendar, and reminders</p>
            </div>

            <div className="flex border-b border-gray-100">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setTab(id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors ${
                            tab === id ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Icon size={16} />
                        {label}
                    </button>
                ))}
            </div>

            <div className="p-4 max-h-[min(85vh,720px)] overflow-y-auto">
                {conflicts.length > 0 && (
                    <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                        <strong>Scheduling conflict:</strong> two or more events overlap. Adjust times in the calendar.
                    </div>
                )}

                {tab === 'tasks' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        <div className="flex gap-2">
                            <input
                                value={taskTitle}
                                onChange={(e) => setTaskTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                                placeholder="New task…"
                                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                            />
                            <button type="button" onClick={addTask} className="btn-primary py-2 px-3 text-sm flex items-center gap-1">
                                <Plus size={16} /> Add
                            </button>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Open (priority & due)</p>
                            <ul className="space-y-2">
                                {openTasks.length === 0 && <li className="text-sm text-gray-400">No open tasks</li>}
                                {openTasks.map((t) => (
                                    <li key={t.id} className="flex items-start gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100">
                                        <input
                                            type="checkbox"
                                            checked={false}
                                            onChange={() => toggleTaskComplete(t)}
                                            className="mt-1"
                                            aria-label="Mark complete"
                                        />
                                        <div className="flex-1 min-w-0">
                                            {editingTaskId === t.id ? (
                                                <div className="flex gap-1">
                                                    <input
                                                        value={editDraft}
                                                        onChange={(e) => setEditDraft(e.target.value)}
                                                        className="flex-1 text-sm px-2 py-1 border border-indigo-200 rounded"
                                                        onKeyDown={(e) => e.key === 'Enter' && saveTaskEdit(t.id)}
                                                    />
                                                    <button type="button" className="text-xs text-indigo-600 font-semibold" onClick={() => saveTaskEdit(t.id)}>
                                                        Save
                                                    </button>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-gray-800">{t.title}</p>
                                            )}
                                            {t.dueDate && (
                                                <p className="text-[10px] text-gray-400 mt-0.5">Due {new Date(t.dueDate).toLocaleString()}</p>
                                            )}
                                            <div className="flex gap-2 mt-1 flex-wrap">
                                                {['low', 'medium', 'high'].map((p) => (
                                                    <button
                                                        key={p}
                                                        type="button"
                                                        onClick={() =>
                                                            onChange((prev) => ({
                                                                ...prev,
                                                                tasks: prev.tasks.map((x) =>
                                                                    x.id === t.id ? { ...x, priority: p, updatedAt: new Date().toISOString() } : x
                                                                ),
                                                            }))
                                                        }
                                                        className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${
                                                            t.priority === p ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'
                                                        }`}
                                                    >
                                                        {p}
                                                    </button>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingTaskId(t.id);
                                                        setEditDraft(t.title);
                                                    }}
                                                    className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 flex items-center gap-0.5"
                                                >
                                                    <Pencil size={10} /> Edit
                                                </button>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onChange((prev) => ({ ...prev, tasks: prev.tasks.filter((x) => x.id !== t.id) }))}
                                            className="text-gray-400 hover:text-red-500 p-1"
                                            aria-label="Delete task"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Completed (history)</p>
                            <ul className="space-y-1">
                                {doneTasks.length === 0 && <li className="text-sm text-gray-400">None yet</li>}
                                {doneTasks
                                    .slice()
                                    .sort((a, b) => new Date(b.completedAt || b.updatedAt) - new Date(a.completedAt || a.updatedAt))
                                    .map((t) => (
                                        <li key={t.id} className="flex items-center gap-2 text-sm text-gray-500">
                                            <input type="checkbox" checked onChange={() => toggleTaskComplete(t)} aria-label="Mark incomplete" />
                                            <span className="line-through flex-1">{t.title}</span>
                                            {t.completedAt && (
                                                <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                                    {new Date(t.completedAt).toLocaleDateString()}
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => onChange((prev) => ({ ...prev, tasks: prev.tasks.filter((x) => x.id !== t.id) }))}
                                                className="text-gray-400 hover:text-red-500"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </li>
                                    ))}
                            </ul>
                        </div>
                    </motion.div>
                )}

                {tab === 'calendar' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        <div className="space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <p className="text-xs font-semibold text-gray-500">Quick add</p>
                            <input
                                value={eventTitle}
                                onChange={(e) => setEventTitle(e.target.value)}
                                placeholder="Event title"
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[10px] text-gray-500 uppercase">Start</label>
                                    <input
                                        type="datetime-local"
                                        value={eventStart}
                                        onChange={(e) => setEventStart(e.target.value)}
                                        className="w-full px-2 py-1.5 rounded border border-gray-200 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-gray-500 uppercase">End (optional)</label>
                                    <input
                                        type="datetime-local"
                                        value={eventEnd}
                                        onChange={(e) => setEventEnd(e.target.value)}
                                        className="w-full px-2 py-1.5 rounded border border-gray-200 text-xs"
                                    />
                                </div>
                            </div>
                            <button type="button" onClick={addEvent} className="btn-primary w-full py-2 text-sm">
                                Add event
                            </button>
                        </div>

                        <PersonalCalendarPanel events={sortedEvents} onUpdateEvents={onUpdateEvents} />

                        <div>
                            <p className="text-xs font-semibold text-gray-400 mb-2">All events (list)</p>
                            <ul className="space-y-2">
                                {sortedEvents.length === 0 && <li className="text-sm text-gray-400">No events</li>}
                                {sortedEvents.map((ev) => (
                                    <li key={ev.id} className="p-3 rounded-lg border border-gray-100 bg-white text-sm flex justify-between gap-2">
                                        <div>
                                            <div className="font-medium text-gray-900">{ev.title}</div>
                                            <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                                <Clock size={12} />
                                                {new Date(ev.startISO).toLocaleString()} — {new Date(ev.endISO).toLocaleTimeString()}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onChange((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== ev.id) }))}
                                            className="text-xs text-red-600 self-start"
                                        >
                                            Delete
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                )}

                {tab === 'reminders' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 mb-2">Lifestyle & wellness</p>
                            <div className="flex flex-wrap gap-2">
                                {LIFESTYLE_PRESETS.map((p) => (
                                    <button
                                        key={p.label}
                                        type="button"
                                        onClick={() => addPresetReminder(p)}
                                        className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                                    >
                                        + {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <p className="text-xs font-semibold text-gray-500">One-time reminder</p>
                            <input
                                value={reminderTitle}
                                onChange={(e) => setReminderTitle(e.target.value)}
                                placeholder="Reminder"
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            />
                            <input
                                type="datetime-local"
                                value={reminderWhen}
                                onChange={(e) => setReminderWhen(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            />
                            <button type="button" onClick={addReminder} className="btn-primary w-full py-2 text-sm">
                                Add reminder
                            </button>
                        </div>
                        <ul className="space-y-2">
                            {activeReminders.length === 0 && <li className="text-sm text-gray-400">No active reminders</li>}
                            {activeReminders.map((r) => (
                                <li key={r.id} className="p-3 rounded-lg border border-gray-100 flex flex-col gap-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="text-sm font-medium">{r.title}</div>
                                            <div className="text-xs text-gray-500">{new Date(r.fireAt).toLocaleString()}</div>
                                            {r.recurrence?.kind !== 'none' && (
                                                <div className="text-[10px] text-emerald-600 mt-1">
                                                    Recurring · smart nudge {r.smartNudge ? 'on' : 'off'}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onChange((prev) => ({
                                                    ...prev,
                                                    reminders: prev.reminders.map((x) =>
                                                        x.id === r.id
                                                            ? {
                                                                  ...x,
                                                                  snoozedUntil: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
                                                                  fireAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
                                                              }
                                                            : x
                                                    ),
                                                }))
                                            }
                                            className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200"
                                        >
                                            Snooze 15m
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onChange((prev) => ({
                                                    ...prev,
                                                    reminders: prev.reminders.map((x) =>
                                                        x.id === r.id
                                                            ? {
                                                                  ...x,
                                                                  fireAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
                                                              }
                                                            : x
                                                    ),
                                                }))
                                            }
                                            className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200"
                                        >
                                            Snooze 1h
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const next = nextFireAfterAcknowledge(r, new Date());
                                                if (next) {
                                                    onChange((prev) => ({
                                                        ...prev,
                                                        reminders: prev.reminders.map((x) =>
                                                            x.id === r.id ? { ...x, fireAt: next, done: false } : x
                                                        ),
                                                    }));
                                                } else {
                                                    onChange((prev) => ({
                                                        ...prev,
                                                        reminders: prev.reminders.map((x) => (x.id === r.id ? { ...x, done: true } : x)),
                                                    }));
                                                }
                                            }}
                                            className="text-xs px-2 py-1 rounded bg-indigo-100 text-indigo-800"
                                        >
                                            {r.recurrence?.kind !== 'none' ? 'Done (next)' : 'Done'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onChange((prev) => ({ ...prev, reminders: prev.reminders.filter((x) => x.id !== r.id) }))
                                            }
                                            className="text-xs text-red-600"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </div>
        </div>
    );
};
