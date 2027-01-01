import { once } from "node:events";
import { mkdirSync, createReadStream } from "node:fs";
import { readdir, unlink } from "node:fs/promises";
import { createInterface } from "node:readline";
import { pino } from "pino";
import { z } from "zod";
import { env } from "../../config/env.js";
import { keywords, offset, paging, pagination } from "../../utils/pagination.js";
import { AppError } from "../../constants/responses.js";

mkdirSync("logs", { recursive: true });
const format = new Intl.DateTimeFormat("sv-SE", {
    timeZone: env.TIMEZONE,
    dateStyle: "short",
    timeStyle: "medium",
});
const local = (date = new Date()) => format.format(date).replace(" ", "T");
const today = () => local().slice(0, 10);
const file = (day: string) => "logs/" + day + ".log";

async function prune(day: string) {
    const cutoff = Date.parse(day) - (env.LOG_DAYS - 1) * 86400000;
    for (const name of await readdir("logs")) {
        if (/^\d{4}-\d\d-\d\d\.log$/.test(name) && Date.parse(name.slice(0, 10)) < cutoff) {
            await unlink("logs/" + name);
        }
    }
}

let active = "";
let stream: ReturnType<typeof pino.destination> | undefined;
// Hold new entries for the active file until its old handle has closed and been removed.
const deleting = new Map<string, string[]>();
function writeLine(day: string, line: string) {
    const queued = deleting.get(day);
    if (queued) {
        queued.push(line);
        return;
    }
    if (!stream || active !== day) {
        stream?.end();
        stream = pino.destination({ dest: file(day), sync: false });
        stream.on("error", () => console.error("Could not write to the log file."));
        active = day;
        void prune(day).catch(() => console.error("Could not remove expired logs."));
    }
    stream.write(line);
}

export const deleteLogQuery = z.object({ date: z.iso.date() }).strict();
export async function deleteLogFile({ date }: z.infer<typeof deleteLogQuery>) {
    if (deleting.has(date)) throw new AppError("CONFLICT");
    const queued: string[] = [];
    deleting.set(date, queued);
    try {
        if (active === date && stream) {
            const previous = stream;
            active = "";
            stream = undefined;
            const closed = once(previous, "close");
            previous.end();
            await closed;
        }
        await unlink(file(date));
        return { data: { date } };
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT")
            throw new AppError("LOG_FILE_MISSING");
        throw error;
    } finally {
        deleting.delete(date);
        if (queued.length) writeLine(date, queued.join(""));
    }
}

export const logger = pino(
    {
        base: null,
        messageKey: "message",
        timestamp: () => ',"timestamp":"' + local() + '"',
        formatters: { level: (label) => ({ level: label === "warn" ? "warning" : label }) },
        redact: ["password", "token", "cookie", "authorization", "*.password", "*.token"],
    },
    {
        write(line: string) {
            writeLine(today(), line);
        },
    },
);

export const logQuery = paging.extend({
    date: z.iso.date().optional(),
    keywords,
    start_time: z.iso.time({ precision: 0 }).default("00:00:00"),
    end_time: z.iso.time({ precision: 0 }).default("23:59:59"),
    level: z.enum(["info", "warning", "error"]).optional(),
    sort_by: z.literal("timestamp").optional(),
});

export async function readLogs(q: z.infer<typeof logQuery>) {
    if (q.start_time > q.end_time) throw new AppError("BAD_REQUEST");
    const path = file(q.date ?? today());
    const data: unknown[] = [];
    let total = 0;
    // Count first so descending pages only retain the requested slice.
    async function scan(collect: boolean) {
        let index = 0;
        const start = q.sort_order === "asc" ? offset(q) : total - offset(q) - q.page_size;
        const input = createReadStream(path);
        try {
            for await (const line of createInterface({ input, crlfDelay: Infinity })) {
                let row;
                try {
                    row = JSON.parse(line);
                } catch {
                    continue;
                }
                if (typeof row?.timestamp !== "string") continue;
                const time = row.timestamp.slice(11, 19);
                if (time < q.start_time || time > q.end_time || (q.level && row.level !== q.level))
                    continue;
                const safe = Object.fromEntries(
                    Object.entries(row).filter(([key]) =>
                        [
                            "timestamp",
                            "level",
                            "module",
                            "message",
                            "request_id",
                            "user_id",
                            "method",
                            "path",
                            "status_code",
                            "duration_ms",
                            "code",
                        ].includes(key),
                    ),
                );
                if (!JSON.stringify(safe).toLowerCase().includes(q.keywords.toLowerCase()))
                    continue;
                if (collect && index >= start && index < start + q.page_size) data.push(safe);
                index++;
                if (collect && index >= start + q.page_size) break;
            }
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        } finally {
            input.destroy();
        }
        return index;
    }
    total = await scan(false);
    if (offset(q) < total) await scan(true);
    return {
        data: q.sort_order === "desc" ? data.reverse() : data,
        pagination: pagination(q, total),
    };
}
