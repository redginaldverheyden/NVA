# N-VA Event Management Application

Een moderne web applicatie voor lokale N-VA afdelingen om evenementen te beheren, RSVP's te tracken en voorstellen te verwerken.

## Features

### Voor Gebruikers
-  Registratie en login met email verificatie
-  Evenementen bekijken per afdeling
-  RSVP voor evenementen (met extra gasten)
-  Evenementen voorstellen via "+" menu

### Voor Organizers
-  Evenementen aanmaken en beheren
-  Voorstellen goedkeuren/afwijzen
-  Dashboard met overzicht
-  Email herinneringen sturen (in ontwikkeling)

### Voor Admins
-  Alle organizer rechten
-  Gebruikers beheren (in ontwikkeling)
-  Wachtwoorden resetten (in ontwikkeling)

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authenticatie**: JWT + bcrypt
- **Validatie**: Joi
- **Rate Limiting**: express-rate-limit

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Vanilla CSS (N-VA design system)
- **HTTP Client**: Fetch API

## Design System

### Kleuren
- **Primair (Zwart)**: #000000
- **Accent (Geel)**: #FFD100
- **Achtergrond**: #FFFFFF
- **Secundair**: #F5F5F5

### WCAG Compliance
- Zwart op Geel: 15.3:1  AAA
- Wit op Zwart: 21:1  AAA

## Quick Start

Zie [SETUP_GUIDE.md](SETUP_GUIDE.md) voor gedetailleerde instructies.

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm of yarn

### Installatie

1. Clone de repository
2. Setup backend:
   `ash
   cd backend
   npm install
   cp .env.example .env
   # Pas .env aan met je database credentials
   npm run migrate
   npm run dev
   `

3. Setup frontend:
   `ash
   cd frontend
   npm install
   npm run dev
   `

4. Open http://localhost:5173

## Project Structuur

`
NVA/
 backend/          # Express API server
    src/
       config/      # Database configuratie
       controllers/ # Request handlers
       db/          # Migraties
       middleware/  # Auth, rate limiting
       routes/      # API routes
       utils/       # Helpers (auth, validation, audit)
       server.js    # Entry point
    package.json
 frontend/         # React applicatie
    src/
       components/  # React componenten
       pages/       # Page componenten
       services/    # API service
       context/     # React context
       index.css    # N-VA design system
    package.json
 README.md
`

## API Documentatie

Zie [implementation_plan.md](implementation_plan.md) voor volledige API specificatie met voorbeelden.

### Base URL
`
http://localhost:3000/api/v1
`

### Belangrijkste Endpoints

#### Authenticatie
- POST /auth/register - Registreren
- POST /auth/login - Inloggen

#### Events
- GET /events - Lijst van events
- POST /events - Event aanmaken (Organizer)
- POST /events/:id/rsvp - RSVP

#### Proposals
- POST /proposals - Voorstel indienen
- PUT /proposals/:id/approve - Goedkeuren (Organizer)

## Security

-  Bcrypt password hashing (cost factor 12)
-  JWT tokens (1h expiry)
-  Rate limiting op alle endpoints
-  Input validatie met Joi
-  SQL injection preventie (parameterized queries)
-  CORS configuratie
-  Audit logging
-  GDPR compliance

## Roadmap

### MVP (Voltooid)
- [x] Database setup
- [x] Authenticatie (registratie, login, JWT)
- [x] Event CRUD
- [x] RSVP functionaliteit
- [x] Voorstel systeem
- [x] Frontend basis structuur

### Iteratie 1 (In Progress)
- [/] Email verificatie
- [ ] Wachtwoord reset
- [ ] Admin user management
- [ ] Frontend componenten

### Iteratie 2 (Gepland)
- [ ] Automatische herinneringen
- [ ] Email notificaties
- [ ] Locatiewijziging alerts

### Iteratie 3 (Gepland)
- [ ] UI polish
- [ ] WCAG accessibility audit
- [ ] Meertaligheid (NL/FR/EN)
- [ ] Performance optimalisatie

## Contributing

1. Fork het project
2. Maak een feature branch (git checkout -b feature/AmazingFeature)
3. Commit je changes (git commit -m 'Add AmazingFeature')
4. Push naar de branch (git push origin feature/AmazingFeature)
5. Open een Pull Request

## License

ISC

## Contact

N-VA Events Team - nva-events@example.be
