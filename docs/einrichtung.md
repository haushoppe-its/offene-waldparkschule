# Einrichtung

Was einmal eingerichtet wird, damit Website, Vorschau, Editor und Instagram laufen. Secrets stehen nur bei GitHub, nie im Repository.

## Cloudflare Pages

- Pages-Projekt `offene-waldparkschule` (Direct Upload), eigene Adresse per CNAME auf `offene-waldparkschule.pages.dev`.
- Secrets im Repository: `CLOUDFLARE_API_TOKEN` (nur Account > Cloudflare Pages > Edit) und `CLOUDFLARE_ACCOUNT_ID`.
- Ohne diese Secrets bauen `deploy.yml` und `vorschau.yml` nur und laden nichts hoch.

## Editor (Sveltia CMS)

- Anmeldung über GitHub: eine GitHub-OAuth-App der Schule und der Worker `sveltia-cms-auth` im Cloudflare-Konto der Schule.
- Die Adresse des Workers steht in der Variable `EDITOR_AUTH_URL` des Builds (keine geheime Angabe). Ohne sie meldet man sich im Editor mit einem persönlichen GitHub-Token an.
- Wer im Editor arbeitet, braucht Schreibrechte im Repository (Team „redaktion“).
- Der Editor liegt fertig im Repository unter `public/admin/sveltia/`: Skript, nachgeladene Teile, Sprachdateien und Schriften, mit fester Version und Prüfsumme geholt von `scripts/editor-holen.sh`. Das Skript schreibt die beiden Adressen um, unter denen Sveltia Sprachdateien und Schriften sonst bei unpkg.com und jsDelivr holt; so verlässt beim Arbeiten im Editor nur der Verkehr mit GitHub die Seite.
- Update: im Skript `VERSION` und `INTEGRITY` anpassen (`npm view @sveltia/cms@<version> dist.integrity`), Skript laufen lassen, `npm run build` und `npm run e2e -- e2e/editor.spec.ts`. Bricht das Skript ab, weil Sveltia andere Schriften verlangt, die Liste `SCHRIFTEN` ergänzen. Danach einmal mit einem Zugriffstoken anmelden und einen Eintrag öffnen.

## Instagram

- `INSTAGRAM_TOKEN`: Token der Instagram-API mit Instagram-Login für das Konto der Schule.
- `GH_SECRETS_TOKEN`: fine-grained Token nur für dieses Repository mit „Secrets: Read and write“, damit der nächtliche Lauf den Instagram-Token verlängern kann.

## Regeln auf GitHub

- Ruleset auf `main`: Pull-Request nötig, Prüfung „CI“ grün, Freigabe durch die Code-Owner, kein Force-Push außer für Eigentümer (Löschprozess, `docs/loeschen.md`).
- Team „redaktion“ anlegen und in `.github/CODEOWNERS` für `/src/content/` eintragen.
- Actions: Workflows aus Forks brauchen die Freigabe eines Maintainers beim ersten Beitrag.

## Umzug auf waldparkschule.de

1. In `site.mjs` die Adresse auf `https://waldparkschule.de` setzen. Damit entfallen `noindex` und der `X-Robots-Tag` der Vorschau von selbst, und canonical, Sitemap, `robots.txt` und der Instagram-Fallback zeigen auf die neue Adresse.
2. Die Domain im Pages-Projekt hinzufügen, DNS auf Cloudflare Pages zeigen lassen.
3. `www.waldparkschule.de` per Redirect Rule der Zone auf die Adresse ohne `www` leiten; `_redirects` kann nicht nach Host unterscheiden.
4. In der Zone ausschalten: „Email Address Obfuscation“ und „Rocket Loader“. Beide fügen eigene Skripte in die Seiten ein; das verletzt die Content-Security-Policy, und Rocket Loader bricht Skripte.
5. Nach dem ersten Deploy in Google Search Console die Sitemap einreichen.
