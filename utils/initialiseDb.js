import { useSQLiteContext } from "expo-sqlite";
import { useEffect } from "react";

export function DatabaseInitializer() {
    const database = useSQLiteContext();

    useEffect(() => {
        (async () => {
        await createDbIfNeeded();
        })();
    }, []);

    const createDbIfNeeded = async () => {
        const queries = [
        `CREATE TABLE IF NOT EXISTS analyse (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            guid TEXT UNIQUE NOT NULL,
            name TEXT UNIQUE NOT NULL,
            uri TEXT,
            json TEXT,
            favorite INTEGER DEFAULT 0,
            date TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
            brand TEXT NOT NULL,
            model TEXT NOT NULL
        );`
        ];
        
        await Promise.all(queries.map(query => database.runAsync(query)));
    };

    return null;
}