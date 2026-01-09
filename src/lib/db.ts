
import fs from 'fs/promises';
import path from 'path';
import { DARRecord } from '@/types/property';

const isProd = process.env.NODE_ENV === 'production';
const DB_PATH = isProd ? '/tmp/db.json' : path.join(process.cwd(), 'data', 'db.json');
const DATA_DIR = isProd ? '/tmp' : path.join(process.cwd(), 'data');

// Ensure DB exists
async function ensureDb() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }

    try {
        await fs.access(DB_PATH);
    } catch {
        await fs.writeFile(DB_PATH, JSON.stringify([], null, 2));
    }
}

export async function getRecords(): Promise<DARRecord[]> {
    await ensureDb();
    try {
        const data = await fs.readFile(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
}

export async function getRecord(id: string): Promise<DARRecord | null> {
    const records = await getRecords();
    return records.find(r => r.id === id) || null;
}

export async function saveRecord(record: DARRecord): Promise<void> {
    const records = await getRecords();
    const existingIndex = records.findIndex(r => r.id === record.id);

    if (existingIndex >= 0) {
        records[existingIndex] = record;
    } else {
        records.push(record);
    }

    await fs.writeFile(DB_PATH, JSON.stringify(records, null, 2));
}

export async function clearRecords(): Promise<void> {
    await ensureDb();
    await fs.writeFile(DB_PATH, JSON.stringify([], null, 2));
}
