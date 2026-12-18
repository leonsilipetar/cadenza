# Osnove razvoja web i mobilnih aplikacija

Repozitorij sadrži zadatke iz laboratorijskih vježbi i projektni zadatak

---

## Projektni zadatak

### Naziv projekta: **Cadenza**

*Sustav za digitalno arhiviranje i organizaciju notnih zapisa*

---

### Opis sustava
**Cadenza** je sustav koji objedinjuje web aplikaciju i Android mobilnu aplikaciju s ciljem centralizacije i bržeg pretraživanja digitalnih notnih zapisa (PDF i slike). Sustav rješava problem nepreglednosti velikog broja notnih zapisa i materijala podijeljenih po različitim zbirkama, prigodama i tonalitetima.


### Web aplikacija (projekt/web)
- Tehnologije: HTML5, CSS3, JavaScript
- Domena: cadenza.com.hr
- Uloga: višestranični katalog, pregled lista i unos novih zapisa

### Mobilna aplikacija (projekt/android)
- Tehnologije: Kotlin, Jetpack Compose
- Uloga: brza pretraga arhive i pregled lista nota tijekom proba i nastupa

### Server
- Tehnologije: Node.js, Express, SQLite, Multer
- Domena: api.cadenza.com.hr
- Uloga: REST API, uravljanje bazom podataka i pohrana datoteka

---

## Glavne funkcionalnosti

### Web aplikacija
Jasno odvojene stranice (Početna, Katalog nota, Raspored/Liste, Unos i kontakt) s responzivnim dizajnom za sve veličine zaslona

- Arhiva nota i filtriranje: prikaz skladbi u obliku kartica s metapodacima (naslov, skladatelj, tonalitet, kategorija...)
- prikaz rasporeda/popisa skladbi za probe i nastupe
- unos novih zapisa kroz HTML obrazac

### Mobilna aplikacija
- Brzo pretraživanje arhive po nazivu, kategoriji, tonalitetu ili oznakama.
- Otvaranje unaprijed pripremljenih lista ia izvođenje i jednostavno prebacivanje između skladbi 
- Pregled notnih zapisa


