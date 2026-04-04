export function overlaps(a, b) {
    const s1 = new Date(a.startISO).getTime();
    const e1 = new Date(a.endISO).getTime();
    const s2 = new Date(b.startISO).getTime();
    const e2 = new Date(b.endISO).getTime();
    return s1 < e2 && e1 > s2;
}

export function suggestSlotAfterConflict(conflictEvent, dayStart) {
    const end = new Date(conflictEvent.endISO);
    const suggestion = new Date(Math.max(end.getTime(), Date.now()));
    const endSlot = new Date(suggestion.getTime() + 60 * 60 * 1000);
    if (suggestion.toDateString() !== new Date(dayStart).toDateString()) {
        const d = new Date(dayStart);
        d.setHours(14, 0, 0, 0);
        return { start: d, end: new Date(d.getTime() + 60 * 60 * 1000) };
    }
    return { start: suggestion, end: endSlot };
}

export function toDatetimeLocalValue(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function startOfDayDate(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

export function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
}

export function sameDay(a, b) {
    return startOfDayDate(a).getTime() === startOfDayDate(b).getTime();
}

export function weekRangeContaining(date) {
    const d = startOfDayDate(date);
    const day = d.getDay();
    const start = addDays(d, -day);
    const end = addDays(start, 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
}

export function monthMatrix(year, monthIndex) {
    const first = new Date(year, monthIndex, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells = [];
    let i = 0;
    for (; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, monthIndex, d));
    while (cells.length % 7 !== 0) cells.push(null);
    while (cells.length < 42) cells.push(null);
    return cells;
}
