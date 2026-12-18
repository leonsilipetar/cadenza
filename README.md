# Cadenza

Studentski projekt sustava za digitalnu pohranu i organizaciju notnih zapisa te repertoara za probe i nastupe.

## Planirane komponente

- **Web** — višestranična responzivna aplikacija za pregled, unos i organizaciju nota.
- **Android** — mobilna aplikacija za pretraživanje i pregled nota te korištenje popisa skladbi.
- **Server** — zajednički REST API i PostgreSQL baza za web i Android.

## Tehnologije

- Web: HTML5, CSS i JavaScript
- Android: Kotlin
- Server: Node.js, Express, PostgreSQL, Multer i JWT

## Trenutačno stanje

U repozitoriju je započet API: lokalna PostgreSQL konfiguracija, registracija i prijava korisnika, zaštićene rute, početne rute za notne zapise i popise skladbi te upload datoteka. Web i Android aplikacije još su u planu.

Projekt je obrazovni prototip; nije namijenjen produkcijskoj upotrebi.

## Lokalno pokretanje API-ja

Preduvjeti: Node.js i Docker Desktop.

U terminalu:

```powershell
cd server
Copy-Item .env.example .env
npm install
docker compose up -d
npm run dev
```

Ako `.env` već postoji, nemojte ga prepisati. API je dostupan na `http://localhost:3000`, a provjera rada na `http://localhost:3000/api/health`.

Za Android emulator koristite `http://10.0.2.2:3000/api` kao API adresu. Lokalni Docker korisnik i lozinka služe samo za razvoj. Ne stavljajte stvarne tajne u Git.

## Početne API rute

| Metoda | Ruta | Namjena |
|---|---|---|
| GET | `/api/health` | Provjera rada API-ja |
| POST | `/api/auth/register` | Registracija |
| POST | `/api/auth/login` | Prijava |
| GET | `/api/auth/me` | Podaci prijavljenog korisnika |
| GET, POST | `/api/scores` | Pregled i dodavanje vlastitih nota |
| GET, DELETE | `/api/scores/:id` | Pregled ili brisanje vlastite note |
| GET | `/api/files/:filename` | Zaštićeno preuzimanje datoteke |
| GET, POST | `/api/setlists` | Pregled ili izrada repertoara |
| POST | `/api/setlists/:id/items` | Dodavanje skladbe u repertoar |

Za zaštićene rute šalje se `Authorization: Bearer <token>`. Upload datoteka trenutačno prima PDF, JPEG, PNG i WebP.
