import { nextNumber } from "../../database/sequence.js";
import { Product } from "./catalog.model.js";

export async function nextProductCode(): Promise<string> {
    // Manually edited codes may already occupy a future sequence number.
    for (;;) {
        const number = await nextNumber("product_code", async () => 0);
        const code = "PRD-" + String(number).padStart(5, "0");
        if (!(await Product.exists({ code }))) return code;
    }
}
