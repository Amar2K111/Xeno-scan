import { useSQLiteContext } from "expo-sqlite";
import { capitalizeWords, formatNumber, getPointByBrand, removeAccents, safeParseJson } from "../../utils/functions";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useDatabase = () => {
    const database = useSQLiteContext();

    const isDatabaseInitialized = () => {
        return database !== null && database !== undefined;
    };

    const MIGRATION_KEY = "analyse_migration_version_1_4_0";

    const migrateAnalyseAddCarFields = async () => {
        try {
        const migratedVersion = await AsyncStorage.getItem(MIGRATION_KEY);
        if (migratedVersion === "true") {
            console.log("Migration already done, skipping.");
            return;
        }
        const columns = await database.getAllAsync(`PRAGMA table_info(analyse);`);
        const columnNames = columns.map(c => c.name);
        if (columnNames.includes("brand") && columnNames.includes("model") && columnNames.includes("name")) {
            console.log("Table already has brand, model, and name. Skipping migration.");
            await AsyncStorage.setItem(MIGRATION_KEY, "true");
            return;
        }


        console.log("Starting migration...");

        // 1. Créer la nouvelle table
        await database.runAsync(`
            CREATE TABLE IF NOT EXISTS analyse_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guid TEXT UNIQUE NOT NULL,
                name TEXT UNIQUE NOT NULL,
                uri TEXT,
                json TEXT,
                favorite INTEGER DEFAULT 0,
                date TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                brand TEXT NOT NULL,
                model TEXT NOT NULL
            );
        `);

        // 2. Copier les anciennes données
        await database.runAsync(`
            INSERT OR IGNORE INTO analyse_new (guid, name, uri, json, favorite, date, brand, model)
            SELECT guid, guid, uri, json, favorite, date, "", "" FROM analyse;
        `);

        const rows = await database.getAllAsync(`SELECT guid, json FROM analyse_new;`);
        const seen = new Set();

        for (const row of rows) {
            const data = safeParseJson(row.json);
            const brand = row.brand ?? data?.brand ?? null;
            const model = row.model ?? data?.model ?? null;

            // Supprimer si brand ou model manquent
            if (!brand || !model) {
                await database.runAsync(`DELETE FROM analyse_new WHERE guid = ?;`, [row.guid]);
                continue;
            }

            // Générer une clé unique brand|model
            const key = `${brand.toLowerCase()}|${model.toLowerCase()}`;

            if (seen.has(key)) {
                // Supprimer si la combinaison existe déjà
                await database.runAsync(`DELETE FROM analyse_new WHERE guid = ?;`, [row.guid]);
            } else {
                // Marquer comme vue et mettre à jour brand/model si nécessaire
                seen.add(key);
                if (!row.brand || !row.model) {
                    await database.runAsync(
                        `UPDATE analyse_new SET brand = ?, model = ?, name = ? WHERE guid = ?;`,
                        [brand.toLowerCase(), model.toLowerCase(), key, row.guid]
                    );
                }
            }
        }

        // 4. Supprimer l'ancienne table
        await database.runAsync(`DROP TABLE analyse;`);

        // 5. Renommer la nouvelle
        await database.runAsync(`ALTER TABLE analyse_new RENAME TO analyse;`);

        // 6. Marquer la migration comme faite
        await AsyncStorage.setItem(MIGRATION_KEY, "true");

        console.log("Migration completed successfully!");
        }catch(e){
            console.log(e)
        }
        
    };

    const getDistinctModelCount = async () => {
        try {
            const allAnalyses = await database.getAllAsync(`SELECT * FROM analyse ORDER BY date DESC, id DESC`);
        
            const distinctNames = new Set(
            allAnalyses
                .map(a => a.name)
                .filter(name => name != null) // filtre undefined ou null
            );

            return distinctNames.size;
        } catch (error) {
            console.error("Erreur lors du comptage des models différentes:", error);
            return 0;
        }
    };

    const getInsights = async () => {
        try {
            // Nombre de scans total + cette semaine
            const weeklyResult = await database.getFirstAsync(`
            SELECT COUNT(*) as total
            FROM analyse
            WHERE date >= datetime('now', '-7 days');
            `);

            // Top brand du mois
            const topBrandResult = await database.getFirstAsync(`
            SELECT brand, COUNT(*) as count
            FROM analyse
            WHERE date >= datetime('now', 'start of month')
            GROUP BY brand
            ORDER BY count DESC
            LIMIT 1;
            `);

            // Total scans ce mois-ci
            const monthlyTotal = await database.getFirstAsync(`
            SELECT COUNT(*) as total
            FROM analyse
            WHERE date >= datetime('now', 'start of month');
            `);

            const topBrandName = topBrandResult?.brand || "N/A";
            const topBrandCount = topBrandResult?.count || 0;
            const totalThisMonth = monthlyTotal?.total || 0;
            const percentage = totalThisMonth > 0
            ? ((topBrandCount / totalThisMonth) * 100).toFixed(0)
            : 0;

            return {
                topBrandName: capitalizeWords(topBrandName),
                topBrandCount: topBrandCount,
                totalThisMonth: totalThisMonth,
                percentage: percentage,
                totalWeekly: weeklyResult?.total || 0

            }
        } catch (error) {
            console.error("Erreur lors de la génération des insights:", error);
            return {
                topBrandName: "N/A",
                topBrandCount: 0,
                totalThisMonth: 0,
                percentage: 0,
                totalWeekly: 0

            }
        }
    };

    const getStats = async () => {
        try {
            // Total scans
            const totalResult = await database.getFirstAsync(`
            SELECT COUNT(*) as total FROM analyse;
            `);

            // Scans cette semaine
            const weeklyResult = await database.getFirstAsync(`
            SELECT COUNT(*) as total
            FROM analyse
            WHERE date >= datetime('now', '-7 days');
            `);

            // Calculer les points basés sur les models par brand
            const brandModelsResult = await database.getAllAsync(`
            SELECT 
                brand,
                COUNT(*) as model_count
            FROM analyse
            WHERE brand IS NOT NULL AND model IS NOT NULL
            GROUP BY brand;
            `);

            // Calculer les points totaux
            let totalPoints = 0;
            
            for (const row of brandModelsResult) {
            const pointsPerModel = getPointByBrand(row.brand);
            totalPoints += pointsPerModel * row.model_count;
            }
            
            return {
                totalScans: totalResult?.total || 0,
                points: totalPoints,
                scanWeekly: weeklyResult?.total || 0,
            }
        } catch (error) {
            console.error("Erreur lors de la génération des stats:", error);
            return null;
        }
    };

    const getAllAnalyseWithLimitOffset = async (limit = 0, offset = 0) => {
        if (!database) return [];
        const query = `
            SELECT guid, name, uri, brand, model
            FROM analyse
            ORDER BY date DESC, id DESC
            ${limit > 0 ? "LIMIT ? OFFSET ?" : ""}
        `;
        const params = limit > 0 ? [limit, offset] : [];
        const result = await database.getAllAsync(query, params);
        return result ?? [];
    };

    const getAllAnalyse = async () => {
        const query = `
            SELECT guid, name, uri, brand, model
            FROM analyse;
        `;
        const result = await database.getAllAsync(query);
        return result ?? [];
    };
  
    const getCountAnalyse = async () => {
        if (!database) return 0;
        const query = `SELECT COUNT(*) as total FROM analyse;`;
        const result = await database.getAllAsync(query);
        return result?.[0]?.total ?? 0;
    };

    const updateFavoriteByGuid = async (guid, favorite) => {
        await database.runAsync(`
            UPDATE analyse SET favorite = ? WHERE guid = ?;
        `, [favorite, guid]);
    };

    const updateAnalyseNameByGuid = async (guid, name) => {
        if (!database) return;
        await database.runAsync(`
            UPDATE analyse SET name = ? WHERE guid = ?;
        `, [String(name ?? "").trim(), guid]);
    };

    const getAnalyseByGuid = async (guid) => {
        return await database.getFirstAsync(`
            SELECT * FROM analyse WHERE guid = ?;
        `, [guid]);
    };

    const getCountFavorites = async () => {
        const query = `SELECT COUNT(*) as total FROM analyse where favorite = 1;`;
        const result = await database.getAllAsync(query);
        return result?.[0]?.total ?? 0;
    };

    const getAllFavoritesWithLimitOffset  = async (limit = 0, offset = 0) => {
        let query = `
            SELECT * FROM analyse
            WHERE favorite = 1
            ORDER BY date DESC, id DESC
        `;

        if (limit > 0) {
            query += ` LIMIT ${limit} OFFSET ${offset}`;
        }

        const result = await database.getAllAsync(query);
        return result ?? [];
    };

    const insertAnalyse = async (guid, name, uri, json, brand, model) => {
        const normalizedBrand = removeAccents(brand.trim().toLowerCase());
        const normalizedModel = removeAccents(model.trim().toLowerCase());

        await database.runAsync(`
            INSERT INTO analyse (guid, name, uri, json, brand, model)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(name) DO UPDATE SET
            guid = excluded.guid,
            brand = excluded.brand,
            model = excluded.model,
            uri = excluded.uri,
            json = excluded.json,
            date = datetime('now', 'localtime');

        `, [guid, name, uri, json, normalizedBrand, normalizedModel]);
    };

    const searchAnalyses = async (text = null, limit = 0, offset = 0) => {
        if (!database) return [];
        try {
            let query = `SELECT guid, name, uri, brand, model FROM analyse WHERE 1=1`;
            const params = [];

            if (text) {
                query += ` AND (LOWER(brand) LIKE LOWER(?) OR LOWER(model) LIKE LOWER(?))`;
                const searchText = `%${text}%`;
                params.push(searchText, searchText);
            }

            query += ` ORDER BY date DESC, id DESC`;

            if (limit > 0) {
                query += ` LIMIT ? OFFSET ?`;
                params.push(limit, offset);
            }

            const result = await database.getAllAsync(query, params);
            return result ?? [];
        } catch (error) {
            console.error("Erreur lors de la recherche des analyses:", error);
            return [];
        }
    };

    const getCountSearchAnalyses = async (query = "") => {
        if (!database) return 0;
        if (!query) return await getCountAnalyse();

        const result = await database.getFirstAsync(
            `SELECT COUNT(*) as count FROM analyse WHERE lower(brand) LIKE ? OR lower(brand) LIKE ?`,
            [`%${query}%`, `%${query}%`]
        );
        return result?.count ?? 0;
    };

    const searchAnalysesByRarity = async (brands, limit = 0, offset = 0) => {
        if (!database || !brands || brands.length === 0) return [];

        const placeholders = brands.map(() => "?").join(",");
        const query = `
            SELECT * FROM analyse
            WHERE lower(brand) IN (${placeholders})
            ORDER BY date DESC, id DESC
            ${limit > 0 ? `LIMIT ${limit} OFFSET ${offset}` : ""}
        `;
        return await database.getAllAsync(query, brands);
    };

    const getCountSearchByRarity = async (brands) => {
        if (!database || !brands || brands.length === 0) return 0;

        const placeholders = brands.map(() => "?").join(",");
        const query = `
            SELECT COUNT(*) as count FROM analyse
            WHERE lower(brand) IN (${placeholders});
        `;

        const result = await database.getAllAsync(query, brands);
        return result?.[0]?.count ?? 0;
    };

    const deleteAnalyseByGuid = async (guid) => {
        if (!database || !guid) return;
        await database.runAsync(`DELETE FROM analyse WHERE guid = ?;`, [guid]);
    };

    return { 
        database, 
        isDatabaseInitialized,
        getDistinctModelCount,
        getInsights,
        getStats,
        getAllAnalyse,
        getAllAnalyseWithLimitOffset, 
        getCountAnalyse,
        updateFavoriteByGuid,
        updateAnalyseNameByGuid,
        getAnalyseByGuid,
        getCountFavorites,
        getAllFavoritesWithLimitOffset,
        insertAnalyse,
        searchAnalyses,
        getCountSearchAnalyses,
        searchAnalysesByRarity,
        getCountSearchByRarity,
        deleteAnalyseByGuid,
        migrateAnalyseAddCarFields
    };

};