import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import {
    addDays,
    monthMatrix,
    overlaps,
    sameDay,
    suggestSlotAfterConflict,
    toDatetimeLocalValue,
    weekRangeContaining,
} from '../utils/personalCalendarUtils';

// Compact label: leading emoji chars + first 2 words of text
function compactLabel(title) {
    if (!title) return '';
    // Split into characters, grab leading non-letter/non-digit chars as emoji prefix
    const emojiMatch = title.match(/^[^\w\s]+/);
    const emoji = emojiMatch ? emojiMatch[0].trim() : '';
    const rest  = title.slice(emoji.length).trim();
    const words = rest.split(/\s+/).slice(0, 2).join(' ');
    return emoji ? `${emoji} ${words}` : words || title.slice(0, 12);
}

const VIEWS = [
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'year', label: 'Year' },
];

export const PersonalCalendarPanel = ({ events, onUpdateEvents }) => {
    const [view, setView] = useState('month');
    const [cursor, setCursor] = useState(() => new Date());
    const [editingId, setEditingId] = useState(null);
    const [draftStart, setDraftStart] = useState('');
    const [draftEnd, setDraftEnd] = useState('');
    const [draftTitle, setDraftTitle] = useState('');

    const year = cursor.getFullYear();
    const month = cursor.getMonth();

    const eventsForDay = (day) => {
        if (!day) return [];
        return events.filter((e) => {
            const s = new Date(e.startISO);
            return sameDay(s, day);
        });
    };

    const weekRange = useMemo(() => weekRangeContaining(cursor), [cursor]);

    const yearMonths = useMemo(() => {
        const list = [];
        for (let m = 0; m < 12; m++) list.push(new Date(year, m, 1));
        return list;
    }, [year]);

    const openEdit = (ev) => {
        setEditingId(ev.id);
        setDraftTitle(ev.title);
        setDraftStart(toDatetimeLocalValue(ev.startISO));
        setDraftEnd(toDatetimeLocalValue(ev.endISO));
    };

    const saveEdit = () => {
        if (!editingId) return;
        const start = new Date(draftStart);
        const end = draftEnd ? new Date(draftEnd) : new Date(start.getTime() + 60 * 60 * 1000);
        const ev = events.find((e) => e.id === editingId);
        if (!ev) return;
        const updated = { ...ev, title: draftTitle.trim() || ev.title, startISO: start.toISOString(), endISO: end.toISOString() };
        const others = events.filter((e) => e.id !== editingId);
        const hit = others.find((e) => overlaps(e, updated));
        if (hit) {
            const { start: s, end: en } = suggestSlotAfterConflict(hit, start);
            const ok = window.confirm(
                `Overlaps "${hit.title}". Reschedule to ${s.toLocaleString()} – ${en.toLocaleString()}?`
            );
            if (ok) {
                updated.startISO = s.toISOString();
                updated.endISO = en.toISOString();
            } else {
                return;
            }
        }
        onUpdateEvents((list) => list.map((e) => (e.id === editingId ? updated : e)));
        setEditingId(null);
    };

    const nav = (dir) => {
        const n = new Date(cursor);
        if (view === 'day') n.setDate(n.getDate() + dir);
        else if (view === 'week') n.setDate(n.getDate() + dir * 7);
        else if (view === 'month') n.setMonth(n.getMonth() + dir);
        else n.setFullYear(n.getFullYear() + dir);
        setCursor(n);
    };

    const goToday = () => setCursor(new Date());

    const matrix = useMemo(() => monthMatrix(year, month), [year, month]);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                    {VIEWS.map((v) => (
                        <button
                            key={v.id}
                            type="button"
                            onClick={() => setView(v.id)}
                            className={`px-2.5 py-1.5 text-xs font-semibold ${
                                view === v.id ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            {v.label}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-1">
                    <button type="button" onClick={() => nav(-1)} className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50">
                        <ChevronLeft size={18} />
                    </button>
                    <button type="button" onClick={goToday} className="px-2 py-1 text-xs font-semibold text-indigo-600">
                        Today
                    </button>
                    <button type="button" onClick={() => nav(1)} className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50">
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            <div className="text-center text-sm font-semibold text-gray-800">
                {view === 'year'
                    ? year
                    : view === 'month'
                      ? cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })
                      : view === 'week'
                        ? `${weekRange.start.toLocaleDateString()} – ${weekRange.end.toLocaleDateString()}`
                        : cursor.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>

            {view === 'day' && (
                <div className="border border-gray-100 rounded-xl p-3 bg-white min-h-[160px]">
                    {eventsForDay(cursor).length === 0 ? (
                        <p className="text-sm text-gray-400">No events this day</p>
                    ) : (
                        <ul className="space-y-2">
                            {eventsForDay(cursor)
                                .sort((a, b) => new Date(a.startISO) - new Date(b.startISO))
                                .map((ev) => (
                                    <li key={ev.id} className={`flex items-start justify-between gap-2 text-sm border-b border-gray-50 pb-2 ${ev.isTask ? 'opacity-80' : ''}`}>
                                        <div>
                                            <div className={`font-medium ${ev.isTask ? 'text-green-700' : ''}`}>{ev.title}</div>
                                            <div className="text-xs text-gray-500">
                                                {new Date(ev.startISO).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                {!ev.isTask && <> – {new Date(ev.endISO).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>}
                                                {ev.isTask && <span className="ml-2 text-green-600">{ev.completed ? '✅ done' : '⬜ pending'}</span>}
                                            </div>
                                        </div>
                                        {!ev.isTask && (
                                            <button type="button" onClick={() => openEdit(ev)} className="text-indigo-600 p-1">
                                                <Pencil size={14} />
                                            </button>
                                        )}
                                    </li>
                                ))}
                        </ul>
                    )}
                </div>
            )}

            {view === 'week' && (
                <div className="grid grid-cols-7 gap-1 text-[10px]">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={i} className="text-center font-bold text-gray-400 py-1">
                            {d}
                        </div>
                    ))}
                    {Array.from({ length: 7 }, (_, i) => addDays(weekRange.start, i)).map((day) => (
                        <button
                            key={day.toISOString()}
                            type="button"
                            onClick={() => {
                                setCursor(day);
                                setView('day');
                            }}
                            className={`min-h-[72px] rounded-lg border p-1 text-left ${
                                sameDay(day, new Date()) ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100 bg-white'
                            }`}
                        >
                            <div className="font-semibold text-gray-700">{day.getDate()}</div>
                            <div className="space-y-0.5 mt-1">
                                {eventsForDay(day)
                                    .slice(0, 3)
                                    .map((ev) => (
                                        <div key={ev.id} className={`truncate text-[9px] rounded px-0.5 ${ev.isTask ? 'bg-green-100 text-green-900' : 'bg-violet-100 text-violet-900'}`}>
                                            {new Date(ev.startISO).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}{' '}
                                            {compactLabel(ev.title)}
                                        </div>
                                    ))}
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {view === 'month' && (
                <div className="grid grid-cols-7 gap-1 text-[10px]">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                        <div key={d} className="text-center font-bold text-gray-400 py-1">
                            {d}
                        </div>
                    ))}
                    {matrix.map((cell, idx) => (
                        <div key={idx} className={`min-h-[64px] rounded-lg border p-0.5 ${
                            cell && sameDay(cell, new Date()) ? 'border-indigo-500 bg-indigo-50/50' : 'border-gray-100 bg-white'
                        } ${!cell ? 'opacity-30' : ''}`}>
                            {cell && (
                                <button type="button" className="w-full h-full text-left"
                                    onClick={() => { setCursor(cell); setView('day'); }}>
                                    <span className="font-semibold text-gray-700 text-[10px]">{cell.getDate()}</span>
                                    <div className="space-y-0.5 mt-0.5">
                                        {eventsForDay(cell).slice(0, 2).map((ev) => (
                                            <div key={ev.id}
                                                className={`truncate text-[8px] rounded px-0.5 leading-tight ${ev.isTask ? 'bg-green-50 text-green-800' : 'bg-indigo-50 text-indigo-800'}`}
                                                title={ev.title}>
                                                {compactLabel(ev.title)}
                                            </div>
                                        ))}
                                        {eventsForDay(cell).length > 2 && (
                                            <span className="text-[8px] text-gray-400">+{eventsForDay(cell).length - 2}</span>
                                        )}
                                    </div>
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {view === 'year' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {yearMonths.map((m) => (
                        <button
                            key={m.getMonth()}
                            type="button"
                            onClick={() => {
                                setCursor(m);
                                setView('month');
                            }}
                            className="p-3 rounded-xl border border-gray-100 bg-white text-left hover:border-indigo-200"
                        >
                            <div className="text-sm font-bold text-gray-800">{m.toLocaleString(undefined, { month: 'long' })}</div>
                            <div className="text-xs text-gray-400 mt-1">
                                {events.filter((e) => new Date(e.startISO).getMonth() === m.getMonth() && new Date(e.startISO).getFullYear() === year).length}{' '}
                                events
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {editingId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-5 space-y-3">
                        <h3 className="font-bold text-gray-900">Edit event</h3>
                        <input
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            placeholder="Title"
                        />
                        <div className="grid grid-cols-1 gap-2">
                            <label className="text-xs text-gray-500">Start</label>
                            <input
                                type="datetime-local"
                                value={draftStart}
                                onChange={(e) => setDraftStart(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            />
                            <label className="text-xs text-gray-500">End</label>
                            <input
                                type="datetime-local"
                                value={draftEnd}
                                onChange={(e) => setDraftEnd(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            />
                        </div>
                        <div className="flex gap-2 justify-end pt-2">
                            <button type="button" className="px-4 py-2 text-sm text-gray-600" onClick={() => setEditingId(null)}>
                                Cancel
                            </button>
                            <button type="button" className="btn-primary py-2 px-4 text-sm" onClick={saveEdit}>
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
