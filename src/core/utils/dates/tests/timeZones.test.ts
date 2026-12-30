/**
 * @jest-environment node
 */
import { execFileSync } from 'child_process';
import path from 'path';
import { buildSync } from 'esbuild';

// Node reads TZ when it starts, so each zone gets its own process running the real module.
const source = buildSync({ entryPoints: [path.resolve(__dirname, '../isoDate.ts')], bundle: true, format: 'iife', globalName: 'dates', write: false, logLevel: 'silent' }).outputFiles[0].text;

const check = `
const failures = [];
const start = '1970-01-01';
let date = start;
const days = [];
while (date < '2038-01-01') {
    const local = dates.isoToDate(date);
    if (dates.dateToISO(local) !== date) failures.push('round trip ' + date);
    days.push(date);
    const next = dates.addDays(date, 1);
    if (next <= date || !dates.isISODate(next)) failures.push('addDays ' + date);
    date = next;
}
// 68 years, none skipped or doubled.
if (days.length !== (Date.UTC(2038, 0, 1) - Date.UTC(1970, 0, 1)) / 864e5) failures.push('count ' + days.length);
if (dates.weeksOf('2026-03', 0).flat().join() !== dates.weeksOf('2026-03', 0).flat().slice().sort().join()) failures.push('grid order');
const now = new Date(Number(process.argv[1]));
process.stdout.write(JSON.stringify({ failures: failures.slice(0, 5), zone: Intl.DateTimeFormat().resolvedOptions().timeZone, today: dates.dateToISO(now), grid: dates.weeksOf('2026-03', 1) }));
`;

const run = (zone: string, now = Date.UTC(2026, 6, 9, 12)) =>
    JSON.parse(execFileSync(process.execPath, ['-e', source + check, String(now)], { env: { ...process.env, TZ: zone }, encoding: 'utf8' }));

describe('dates are the same in every time zone', () => {
    const reference = run('UTC');

    test.each([
        'Asia/Kolkata',
        'America/New_York',
        'America/Los_Angeles',
        'Europe/London',
        'Australia/Lord_Howe', // changes its clocks by half an hour
        'America/Sao_Paulo', // its summer time used to start at midnight, so some days have no 00:00
        'Africa/Cairo', // same
        'Asia/Beirut', // same
        'Pacific/Pago_Pago' // UTC-11
    ])('%s', (zone) => {
        const result = run(zone);
        // Some runtimes report Kolkata under its older name.
        expect(result.zone.replace('Calcutta', 'Kolkata')).toBe(zone);
        expect(result.failures).toEqual([]);
        expect(result.grid).toEqual(reference.grid);
    });

    test.each([
        ['Pacific/Apia', '2011-12-30'],
        ['Pacific/Kiritimati', '1994-12-31']
    ])('%s, which crossed the date line and skipped %s, only differs on that day', (zone, skipped) => {
        // The day never happened there, so a Date can't hold it. The string still can.
        expect(run(zone).failures).toEqual([`round trip ${skipped}`]);
    });

    test('today depends on where you are', () => {
        const instant = Date.UTC(2026, 6, 9, 12);
        expect(run('Pacific/Kiritimati', instant).today).toBe('2026-07-10');
        expect(run('Pacific/Pago_Pago', instant).today).toBe('2026-07-09');
    });
});
