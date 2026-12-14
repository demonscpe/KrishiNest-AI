import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const extraSource = await readFile(new URL("../src/features/i18n/extra-languages.js", import.meta.url), "utf8");
const { LANGUAGE_OPTIONS, NAV_TRANSLATIONS } = await import(
  `data:text/javascript;base64,${Buffer.from(extraSource).toString("base64")}`
);
const dictionaries = Object.fromEntries(await Promise.all(
  ["en", "hi", "te"].map(async code => [
    code,
    JSON.parse(await readFile(new URL(`../src/messages/${code}.json`, import.meta.url), "utf8")),
  ])
));

const navKeys = [
  "farmerDashboard", "nurseryDashboard", "workerDashboard", "expertDashboard",
  "adminDashboard", "nurseries", "seeds", "seedlings", "digitalTwin", "qrCheck",
  "plantScan", "quality", "growth", "assistant", "farms", "soil", "crops",
  "fertilizers", "irrigation", "weather", "marketplace", "orders", "forecasting",
  "schemes", "reports", "notifications", "settings",
].map(key => `nav.${key}`);

const farmerNavKeys = [
  "farmer-home", "lands", "plants", "weather", "water", "find-nurseries",
  "marketplace", "orders", "qr-check", "assistant", "schemes", "links",
  "notifications", "settings", "overview", "myFarm", "buyPlants", "aiHelp",
  "support", "collapse", "expand",
].map(key => `farmerNav.${key}`);

const mobileNavKeys = [
  "explore", "browse", "previewRole", "signedIn", "open", "close",
  "sections.overview", "sections.nursery", "sections.ai", "sections.agriculture",
  "sections.commerce", "sections.system", "sections.myFarm", "sections.buyPlants",
  "sections.aiHelp", "sections.support", "roles.farmer", "roles.nursery_owner",
  "roles.nursery_worker", "roles.agriculture_expert", "roles.super_admin",
].map(key => `mobileNav.${key}`);

const requiredKeys = [
  "common.language",
  "common.signIn",
  "common.signOut",
  ...navKeys,
  ...farmerNavKeys,
  ...mobileNavKeys,
];

function getPath(source, path) {
  return path.split(".").reduce((value, part) => value?.[part], source);
}

test("language selector lists the ten navigation languages", () => {
  assert.deepEqual(LANGUAGE_OPTIONS.map(([code]) => code), [
    "en", "hi", "te", "ta", "kn", "ml", "mr", "bn", "gu", "pa",
  ]);
});

test("every supported language has complete, readable navigation labels", () => {
  for (const [language] of LANGUAGE_OPTIONS) {
    const source = dictionaries[language] || NAV_TRANSLATIONS[language];
    assert.ok(source, `Missing navigation dictionary for ${language}`);
    for (const key of requiredKeys) {
      const value = dictionaries[language]
        ? getPath(source, key)
        : NAV_TRANSLATIONS[language][key];
      assert.equal(typeof value, "string", `${language} is missing ${key}`);
      assert.ok(value.trim(), `${language} has an empty translation for ${key}`);
      assert.ok(!/\?{2,}/.test(value), `${language} has a broken placeholder for ${key}`);
    }
  }
});
