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

## Instagram

- `INSTAGRAM_TOKEN`: Token der Instagram-API mit Instagram-Login für das Konto der Schule.
- `GH_SECRETS_TOKEN`: fine-grained Token nur für dieses Repository mit „Secrets: Read and write“, damit der nächtliche Lauf den Instagram-Token verlängern kann.

## Regeln auf GitHub

- Ruleset auf `main`: Pull-Request nötig, Prüfung „CI“ grün, Freigabe durch die Code-Owner, kein Force-Push außer für Eigentümer (Löschprozess, `docs/loeschen.md`).
- Team „redaktion“ anlegen und in `.github/CODEOWNERS` für `/src/content/` eintragen.
- Actions: Workflows aus Forks brauchen die Freigabe eines Maintainers beim ersten Beitrag.
