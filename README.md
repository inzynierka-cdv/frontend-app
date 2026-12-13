# frontend-app

Aplikacja webowa (Next.js 16, React 19). Użytkownik może w niej:
- zarejestrować się i zalogować;
- wypełnić profil firmy i preferencje projektu;
- przeglądać nabory dopasowane do firmy;
- prowadzić shortlistę;
- przejść przez kreator wniosku o dotację.

Dane pochodzą z `backend-api`.

## Uruchomienie

```bash
npm ci
npm run dev
```

Aplikacja działa pod http://localhost:3000 i oczekuje backendu pod http://localhost:8080 (`docker compose up` w `backend-api`).

Zmienne (w `.env.local`, wartości wchodzą do kodu przy buildzie):

| Zmienna | Domyślnie | Co |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` (w obrazie Dockera `/api`) | adres backendu |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | puste | logowanie przez Google (puste = przycisk ukryty); w CI ze zmiennej Actions `GOOGLE_CLIENT_ID` |
| `NEXT_PUBLIC_USE_MOCKS` | `false` | mock wyszukiwania firm |

Nabory pochodzą z backendu (`/calls`). Definicje formularzy wniosków są na razie mockiem (`src/lib/mocks/applications`).

## Testy i jakość

```bash
npm test            # testy jednostkowe (vitest)
npm run test:e2e    # Playwright, backend mockowany w e2e/demo-backend.ts (nabory: e2e/fixtures/calls.json)
npm run lint
npm run build       # build produkcyjny, wykrywa też błędy prerenderu
```

Typy API: `npm run api:gen` (wymaga działającego backendu) generuje `src/api/generated/schema.ts`.

## Wdrożenie

Push na `main` buduje obraz (`Dockerfile`, Next.js `standalone`) i wdraża go na `vm-api` (wspólny workflow z repo
`deploy`). Na produkcji nginx serwuje frontend pod `/`, a backend pod `/api/` na tym samym hoście.
