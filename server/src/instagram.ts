import axios from 'axios';

// Typdefinition für den erwarteten Payload beim Veröffentlichen eines Posts.
// Hinweise:
// - Felder sind optional, weil der Aufrufer entscheiden kann, welche Informationen er liefert.
// - Das `scheduled`-Feld wird in dieser Implementierung nicht verarbeitet; es ist nur ein Hinweis
//   im Payload und sollte in zukünftigen Erweiterungen berücksichtigt werden (z. B. Job-Queue).
type PostPayload = {
  caption?: string;
  imageUrl?: string;
  tags?: string[];
  scheduled?: boolean;
};

/**
 * publishInstagramPost
 * --------------------
 * Führt den zweistufigen Flow der Instagram Graph API aus:
 *  1) Erzeugt ein Media-Container-Objekt (Container wird erstellt, enthält Bild-URL + Caption)
 *  2) Veröffentlicht das zuvor erzeugte Container-Objekt
 *
 * Wichtige Hinweise für Entwickler und KI-Assistenten:
 * - Benötigte Umgebungsvariablen (müssen im Deployment/CI gesetzt sein):
 *   - IG_USER_ID: ID des Instagram Business Accounts
 *   - IG_ACCESS_TOKEN: Long‑Lived Access Token mit der Berechtigung
 *     `instagram_content_publish` (nicht in Logs ausgeben!)
 * - API-Version: Die URLs verwenden aktuell die Graph-API v17.0. Bei einem Upgrade
 *   auf eine neuere Graph-API-Version sollten die URLs und ggf. Payload-Felder geprüft werden.
 * - Fehlerbehandlung: Funktion wirft bei fehlender Konfiguration oder wenn API-Antworten
 *   nicht die erwarteten Felder enthalten. Aufrufer sollten `try/catch` verwenden.
 * - Testbarkeit: In Unit-Tests kann `axios` gemockt werden (z. B. mit jest.mock('axios')).
 *   Prüfe, dass bei Fehlern angemessene Fehlermeldungen geworfen werden.
 * - Sicherheit: Access Tokens und IDs sind sensitive Daten. Niemals in Logs oder Fehlernachrichten
 *   ungeschützt ausgeben. Verwende Secrets-Management in CI/CD.
 * - Erweiterungen: Für geplante Veröffentlichungen (`scheduled`) sollte eine separate Queue/Job
 *   verwendet werden; diese Funktion behandelt nur den sofortigen Publish-Flow.
 */
export async function publishInstagramPost(payload: PostPayload) {
  // Lese benötigte Umgebungsvariablen. Diese werden beim Start der App/Container gesetzt.
  const igUserId = process.env.IG_USER_ID;
  const accessToken = process.env.IG_ACCESS_TOKEN;

  // Validierung: Stelle sicher, dass die Konfiguration vorhanden ist.
  if (!igUserId || !accessToken) {
    // Wir geben keine sensiblen Werte aus; nur eine allgemeine Fehlermeldung.
    throw new Error('Missing IG_USER_ID or IG_ACCESS_TOKEN in environment');
  }

  // 1) Create media object (media container)
  // Die Graph API erwartet einen POST an /<igUserId>/media mit image_url und caption.
  // Beachte die verwendete API-Version in der URL (v17.0). Bei API-Änderungen anpassen.
  const createUrl = `https://graph.facebook.com/v17.0/${igUserId}/media`;

  // Caption zusammenbauen: vorhandenen Text plus Hashtags aus `tags`.
  // - `.filter(Boolean)` entfernt undefined / leere Strings.
  // - Hashtags werden mit einem führenden `#` erzeugt.
  const caption = [payload.caption, ...(payload.tags ?? []).map((t) => `#${t}`)]
    .filter(Boolean)
    .join(' ');

  // Anfrage an die Graph API, um das Media-Container-Objekt zu erzeugen.
  // In Tests: axios.post kann gemockt werden, um verschiedene Antwortformen zu simulieren.
  const createResp = await axios.post(createUrl, {
    image_url: payload.imageUrl,
    caption,
    access_token: accessToken,
  });

  // Die API sollte ein `id`-Feld zurückliefern, das die Container-ID darstellt.
  if (!createResp.data || !createResp.data.id) {
    // Genaue Fehlerdiagnosen können hilfreich sein, aber keine sensiblen Daten ausgeben.
    throw new Error('Failed to create media container');
  }

  const creationId = createResp.data.id;

  // 2) Publish: Verwende die erstellte Container-ID, um tatsächlich zu veröffentlichen.
  const publishUrl = `https://graph.facebook.com/v17.0/${igUserId}/media_publish`;
  const publishResp = await axios.post(publishUrl, {
    creation_id: creationId,
    access_token: accessToken,
  });

  // Rückgabe: die rohe API-Antwort für den Publisher-Aufrufer.
  // Der Aufrufer kann hieraus ID/Status entnehmen. Bei Bedarf kann hier noch ein
  // Mapping/Normalisieren der Antwort erfolgen.
  return publishResp.data;
}
