// Copies the CMS bundle from node_modules into public/admin so the site serves it
// itself (no third-party scripts, the CSP stays at 'self').
import { copyFileSync } from "node:fs";
copyFileSync("node_modules/@sveltia/cms/dist/sveltia-cms.js", "public/admin/sveltia-cms.js");
