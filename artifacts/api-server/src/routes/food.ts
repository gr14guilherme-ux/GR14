import { Router, type IRouter } from "express";
import axios from "axios";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/food/search", async (req, res): Promise<void> => {
  const q = req.query["q"];
  if (!q || typeof q !== "string") {
    res.status(400).json({ error: "q query param is required" });
    return;
  }

  const endpoints = [
    "https://es.openfoodfacts.org/api/v2/search",
    "https://world.openfoodfacts.org/api/v2/search",
    "https://es.openfoodfacts.org/cgi/search.pl",
    "https://world.openfoodfacts.org/cgi/search.pl",
  ];
  let lastError: unknown;

  try {
    for (const endpoint of endpoints) {
      try {
        const isV2 = endpoint.includes("/api/v2/");
        const response = await axios.get(endpoint, {
          params: isV2
            ? {
                search_terms: q,
                search_lang: "es",
                page_size: 20,
                fields: "code,product_name,nutriments,brands",
              }
            : {
                search_terms: q,
                search_lang: "es",
                json: 1,
                action: "process",
                page_size: 20,
                fields: "code,product_name,nutriments,brands",
              },
          headers: { "User-Agent": "GR14-Fitness-App/1.0" },
          timeout: 8000,
        });

        const products: unknown[] = response.data?.products ?? [];
        const results = (products as Record<string, unknown>[])
          .filter((p) => p["product_name"])
          .map((p) => {
            const nutriments = (p["nutriments"] as Record<string, number>) ?? {};
            const energyKcal = Number(nutriments["energy-kcal_100g"]);
            const energyKj = Number(nutriments["energy-kj_100g"]);
            return {
              id: String(p["id"] ?? p["code"] ?? ""),
              name: String(p["product_name"] || "Sin nombre"),
              brand: String(p["brands"] || ""),
              kcal_100g: Number.isFinite(energyKcal)
                ? energyKcal
                : Number.isFinite(energyKj)
                  ? Math.round((energyKj / 4.184) * 10) / 10
                  : 0,
              protein_100g: Number(nutriments["proteins_100g"] ?? 0) || 0,
              carbs_100g: Number(nutriments["carbohydrates_100g"] ?? 0) || 0,
              fat_100g: Number(nutriments["fat_100g"] ?? 0) || 0,
            };
          });

        res.json(results);
        return;
      } catch (err) {
        lastError = err;
      }
    }

    req.log.error(
      { q, err: lastError instanceof Error ? lastError.message : String(lastError) },
      "Open Food Facts search failed on all endpoints",
    );
    res.status(503).json({ error: "Open Food Facts no está disponible temporalmente" });
  } catch (err) {
    req.log.error({ q, err: err instanceof Error ? err.message : String(err) }, "Food search failed");
    res.status(500).json({ error: "Food search failed" });
  }
});

router.get("/bedca/search", async (req, res): Promise<void> => {
  const q = req.query["q"];
  if (!q || typeof q !== "string") {
    res.status(400).json({ error: "q query param is required" });
    return;
  }

  try {
    const xmlBody = `q=<request><select>f_id,f_ori_name,f_name</select><from>food</from><where>f_ori_name like '%${q.replace(/'/g, "")}%'</where><order>f_ori_name</order></request>&lang=es`;

    const response = await axios.post(
      "https://www.bedca.net/bdpub/procquery.php",
      xmlBody,
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        timeout: 8000,
      },
    );

    // Parse simple XML - extract food names from response
    const rawXml: string = response.data ?? "";
    const nameMatches = rawXml.match(/<f_ori_name>([^<]+)<\/f_ori_name>/g) ?? [];
    const results = nameMatches.slice(0, 20).map((match, idx) => {
      const name = match.replace(/<\/?f_ori_name>/g, "").trim();
      return {
        id: `bedca-${idx}`,
        name,
        brand: "BEDCA",
        kcal_100g: 0,
        protein_100g: 0,
        carbs_100g: 0,
        fat_100g: 0,
      };
    });

    res.json(results);
  } catch (err) {
    req.log.error({ err }, "BEDCA search failed");
    res.json([]);
  }
});

export default router;
