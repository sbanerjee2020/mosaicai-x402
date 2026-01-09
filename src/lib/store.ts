import { DARRecord } from "@/types/property";

declare global {
    var _mockDb: Map<string, DARRecord>;
}

if (!global._mockDb) {
    global._mockDb = new Map();
}

export const mockDb = global._mockDb;
