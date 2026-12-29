import mongoose from "mongoose";
import { getProvinces, getRegencies, getDistricts, getVillages } from "kode-wilayah-id";
import { Province, Regency, District, Village } from "../modules/region/region.model.js";
import { connect } from "./connect.js";
import { logger } from "../modules/log/logger.js";

type Region = { bps_code: string; name: string; postal_code?: string | null };
async function seed(collection: typeof Province, rows: readonly Region[], parentLength: number) {
    await collection.init();
    for (let i = 0; i < rows.length; i += 500) {
        const batch = rows.slice(i, i + 500);
        await collection.bulkWrite(
            batch.map(({ bps_code: code, name, postal_code }) => ({
                updateOne: {
                    filter: { code },
                    update: {
                        $set: { code, name, parent: code.slice(0, parentLength), postal_code },
                    },
                    upsert: true,
                },
            })),
        );
    }
    logger.info(
        { module: "regions" },
        `Imported ${rows.length} records into ${collection.collection.name}.`,
    );
}
try {
    await connect();
    await seed(Province, getProvinces(), 0);
    await seed(Regency, getRegencies(), 2);
    await seed(District, getDistricts(), 4);
    await seed(Village, getVillages(), 7);
} catch (error) {
    logger.error(
        { module: "regions", reason: error instanceof Error ? error.name : "Unknown" },
        "Region import failed.",
    );
    console.error("Could not import regions. Check your database settings and permissions.");
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
