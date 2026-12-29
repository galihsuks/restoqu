import { z } from "zod";
import { route } from "../../utils/route.js";
import { keywords, search } from "../../utils/pagination.js";
import { Province, Regency, District, Village } from "./region.model.js";

const options = {
    output: z.array(
        z.object({
            code: z.string(),
            name: z.string(),
            postal_code: z.string().nullable().optional(),
        }),
    ),
};
async function list(model: typeof Province, query: string, parent = "") {
    const data = await model
        .find({ parent, name: search(query) })
        .select("code name postal_code -_id")
        .sort("name")
        .lean();
    return { data };
}
const code = (length: number) => z.string().length(length).regex(/^\d+$/);
route(
    "get",
    "/regions/provinces",
    "public",
    "REGIONS_RETRIEVED",
    z.object({ keywords }),
    (q) => list(Province, q.keywords),
    options,
);
route(
    "get",
    "/regions/regencies",
    "public",
    "REGIONS_RETRIEVED",
    z.object({ keywords, province_code: code(2) }),
    (q) => list(Regency, q.keywords, q.province_code),
    options,
);
route(
    "get",
    "/regions/districts",
    "public",
    "REGIONS_RETRIEVED",
    z.object({ keywords, regency_code: code(4) }),
    (q) => list(District, q.keywords, q.regency_code),
    options,
);
route(
    "get",
    "/regions/villages",
    "public",
    "REGIONS_RETRIEVED",
    z.object({ keywords, district_code: code(7) }),
    (q) => list(Village, q.keywords, q.district_code),
    options,
);
