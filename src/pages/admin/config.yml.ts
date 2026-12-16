// Konfiguration des Editors, beim Bauen aus src/lib/sammlungen.mjs erzeugt. JSON ist gültiges YAML.
// EDITOR_AUTH_URL ist die Adresse des Anmelde-Workers (keine geheime Angabe); ohne sie meldet man sich mit Token an.
import type { APIRoute } from 'astro';
import { editorKonfig } from '../../lib/sammlungen.mjs';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(editorKonfig({ repo: 'haushoppe-its/offene-waldparkschule', authUrl: import.meta.env.EDITOR_AUTH_URL }), null, 2),
    { headers: { 'Content-Type': 'text/yaml; charset=utf-8' } },
  );
