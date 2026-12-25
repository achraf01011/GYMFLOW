---
name: canonical-sprint3-contract
description: Canonical Sprint 3 API contract for GYMFLOW — read-only analysis
metadata:
  type: reference
---
# Analyse canonique Sprint 3 — GYMFLOW

## 1. État des lieux

### Backend (Java / Spring Boot)
**Controllers implémentés :**
- `AuthController` → `/api/auth` (register, login, me)
- `CourseController` → `/api/v1/classes` (GET, POST, PUT, DELETE) — gestion du catalogue de cours
- `BookingController` → `/api/v1/bookings` (GET, DELETE par bookingId) — listing et annulation de réservations
- `SubscriptionController` → `/api/v1/members/{memberId}/subscriptions` (GET, POST)
- `PaymentController` → `/api/v1/payments` (GET, POST — paginé)

**Entities clés :**
- `Course` : id, name, category, description, durationMinutes, level
- `ScheduledSession` : id, course (ManyToOne), coachId, coachEmail, coachName, locationId, room, startsAt, endsAt, capacity, status
- `Booking` : id, session (ManyToOne), member, status, createdAt
- `Subscription` : id, memberId, planId, startDate, endDate, status
- `Plan` : id, name, durationDays, price, currency, features, active

**DTOs :**
- `CourseResponse` (UUID id, String name, category, description, durationMinutes, level)
- `BookingResponse` (UUID id, UUID sessionId, String courseTitle, Instant startsAt, Instant endsAt, UUID memberId, String memberDisplayName, BookingStatus status, Instant createdAt)
- `SubscriptionResponse` (UUID id, UUID memberId, UUID planId, LocalDate startDate, LocalDate endDate, SubscriptionStatus status)
- `PlanResponse` (UUID id, String name, int durationDays, BigDecimal price, String currency, List<String> features, boolean active)
- `CreateCourseRequest` / `UpdateCourseRequest` (name, category, description, durationMinutes, level)

**Sécurité :** JWT via `Authorization: Bearer <token>`. Endpoints protégés selon rôles (ADMIN, COACH, ADHERENT). Pas de champ password dans les réponses.

### Frontend (React / TypeScript)
**API services :**
- `sessionsApi.listForWeek(weekOf, actor)` → GET `/v1/sessions?weekOf=...`
- `sessionsApi.getById(id, actor)` → GET `/v1/sessions/{id}`
- `sessionsApi.create(input, actor)` → POST `/v1/sessions`
- `sessionsApi.update(id, input, actor)` → PUT `/v1/sessions/{id}`
- `sessionsApi.cancel(id, actor)` → DELETE `/v1/sessions/{id}`
- `bookingsApi.create(sessionId, actor)` → POST `/v1/sessions/{sessionId}/bookings`
- `bookingsApi.cancel(bookingId, actor)` → DELETE `/v1/bookings/{bookingId}`
- `bookingsApi.list(filters, actor)` → GET `/v1/bookings?sessionId=...&classId=...&weekOf=...`
- `bookingsApi.listForSession(sessionId, actor)` → GET `/v1/bookings?sessionId=...`
- `subscriptionApiService.listPlans()` → GET `/v1/plans`
- `subscriptionApiService.listForMember(memberId)` → GET `/v1/members/{memberId}/subscriptions`
- `subscriptionApiService.create(memberId, input)` → POST `/v1/members/{memberId}/subscriptions`

**Types clés :**
- `ClassSession` : id, classId, courseTitle?, coachId, coachName?, locationId, room?, startsAt, endsAt, capacity, bookedSeats?, availableSeats?, myReservationStatus?, status
- `Reservation` : id, memberId, sessionId, courseTitle?, startsAt?, endsAt?, memberDisplayName?, status, cancellationReason?, createdAt
- `BookingResponse` extends Reservation : courseTitle, startsAt, endsAt
- `SubscriptionPlan` : id, name, durationDays, price, currency, features, active
- `Subscription` : id, memberId, planId, startDate, endDate, status

**Pages :**
- `WeeklySchedulePage` — planning hebdomadaire par rôle
- `SessionManagementPage` — création/modification/annulation de séances (ADMIN/COACH)
- `SessionDetailsPage` — détail session + réservation/check-in
- `ReservationsManagementPage` — listing de réservations avec filtres

### Documentation existante
1. `docs/sprint3-api-contract.md` — `/api/cours` / `/api/reservations`, IDs numériques, format `YYYY-MM-JJ`
2. `docs/contrat-api-sprint3.md` — Contrat sprint 1/2 (Auth, abonnements, paiements)
3. `docs/contrat_d_api_gymflow.md` — Proposition canonique `/api/v1/classes`, `/api/v1/sessions`, `/api/v1/bookings`, UUIDs, ISO 8601

## 2. Table de comparaison endpoint par endpoint

| Endpoint | Backend | Frontend | Statut | Notes |
|---|---|---|---|---|
| `GET /api/auth/register` | ✅ Implémenté | Non consommé directement | OK | Authentification publique |
| `GET /api/auth/login` | ✅ Implémenté | Non consommé directement | OK | Authentification publique |
| `GET /api/me` | ✅ Implémenté | Non consommé directement | OK | User courant |
| `GET /api/v1/classes` | ✅ CourseController | Non visible côté frontend | OK | Catalogue cours, tous rôles |
| `POST /api/v1/classes` | ✅ CourseController | Non visible côté frontend | OK | Création ADMIN/COACH |
| `PUT /api/v1/classes/{id}` | ✅ CourseController | Non visible côté frontend | OK | Modification propriétaire |
| `DELETE /api/v1/classes/{id}` | ✅ CourseController | Non visible côté frontend | OK | Suppression ADMIN/COACH |
| `GET /api/v1/members/{id}/subscriptions` | ✅ SubscriptionController | `subscriptionApiService.listForMember()` | OK | Abonnements member |
| `GET /api/v1/payments` | ✅ PaymentController (paginé) | Non visible côté frontend | OK | Paiements ADMIN |
| `POST /api/v1/payments` | ✅ PaymentController | Non visible côté frontend | OK | Création paiement |
| `GET /v1/sessions?weekOf=...` | ❌ **Manquant** | `sessionsApi.listForWeek()` | **BLOQUE** | UC3 — planning semaine |
| `GET /v1/sessions/{id}` | ❌ **Manquant** | `sessionsApi.getById()` | **BLOQUE** | UC4 — détail session |
| `POST /v1/sessions` | ❌ **Manquant** | `sessionsApi.create()` | **BLOQUE** | UC7 — création séance |
| `PUT /v1/sessions/{id}` | ❌ **Manquant** | `sessionsApi.update()` | **BLOQUE** | UC7 — modification séance |
| `DELETE /v1/sessions/{id}` | ❌ **Manquant** | `sessionsApi.cancel()` | **BLOQUE** | UC7 — annulation séance |
| `POST /v1/sessions/{sessionId}/bookings` | ❌ **Manquant** | `bookingsApi.create()` | **PARTIEL** | Réservation côté frontend attend backend |
| `DELETE /v1/bookings/{bookingId}` | ✅ BookingController | `bookingsApi.cancel()` | OK | Annulation reservation |
| `GET /v1/bookings` | ✅ BookingController | `bookingsApi.list()` | OK | Listing avec filtres |
| `GET /v1/bookings?sessionId=...` | ✅ BookingController | `bookingsApi.listForSession()` | OK | Réservations par séance |
| `GET /v1/plans` | ❌ Non trouvé | `subscriptionApiService.listPlans()` | OK | Plans d'abonnement |
| `POST /v1/members/{id}/subscriptions` | ❌ Non trouvé côté backend | `subscriptionApiService.create()` | **BLOQUE** | Création abonnement |
| `GET /api/me` (me) | ✅ AuthController | Non visible frontend | OK | Profil user |

## 3. Défis d'implémentation Backend

1. **Contrôleur `SessionsController` manquant** : Nécessite création complète avec :
   - `POST /v1/sessions` — création session (ADMIN/COACH, validation capacité, conflits horaire)
   - `PUT /v1/sessions/{id}` — modification session (respect du coachId own scope)
   - `DELETE /v1/sessions/{id}` — annulation session (soft cancel, conserve bookings)

2. **Modèle `ScheduledSession` manque de logique métier** :
   - Calcul `placesRestantes` = `capacity` - (bookedSeats + checkedInSeats)
   - Vérification abonnement actif avant réservation
   - Détection double réservation
   - Gestion capacité minimale lors mise à jour

3. **Sécurité rôle** : 
   - COACH ne peut créer/modifier que ses propres sessions (coachId must match authenticated user)
   - ADMIN a portée totale
   - ADHERENT n'a pas de permission session management

4. **Pagination `GET /api/v1/payments`** existe mais n'est pas consommée par le frontend

5. **Dates/heures** : Backend stocke `Instant` ; frontend attend ISO 8601 strings ; contrat Sprint 3 utilise `YYYY-MM-JJ`

## 4. Défis d'implémentation Frontend

1. **API paths** : Frontend utilise `/v1/sessions` et `/v1/bookings` — cohérent avec proposition canonique, mais backend n'a pas ces endpoints

2. **Types de session** :
   - `ClassSession` attend `availableSeats` et `myReservationStatus` que le backend doit fournir
   - Format `startsAt/endsAt` : ISO 8601 (`2026-12-15T18:00:00+01:00`) attendu par frontend

3. **Réservation** :
   - `bookingsApi.create(sessionId, actor)` → POST `/v1/sessions/{sessionId}/bookings`
   - Le backend n'a pas encore d'endpoint de création de réservation sur `/sessions/{id}/bookings`
   - Le frontend attend `403` (abonnement expiré), `409` (plein, déjà inscrit, annulé)

4. **Pagination bookings** : `bookingsApi.list(filters, actor)` gère `sessionId`, `classId`, `weekOf` côté backend

5. **Composants UI** :
   - `WeeklySchedulePage` attend `session.bookedSeats`, `session.availableSeats`, `session.status`, `session.coachName`, `session.room`
   - `SessionDetailsPage` attend même forme + `myBookings` + `currentBooking` avec status `BOOKED/WAITLISTED/CHECKED_IN/NO_SHOW`

## 5. Dépendances et blocages

| Blocage | Dépendance | Impact |
|---|---|---|
| `SessionsController` complet | Aucune session backend implémentée | Bloque UC3, UC4, UC7 |
| Création réservation backend | `POST /v1/sessions/{sessionId}/bookings` non codé | Bloque réservation Adherent |
| Validation capacité en temps réel | Besoin de `placesRestantes` calculée côté backend | Bloque "cours complet" (409) |
| Rôle COACH restreint | `ScheduledSession.coachId` doit être vérifié | Bloque gestion coach sessions |
| Format date unifié | Aligner `YYYY-MM-JJ` (Sprint 3) vs ISO 8601 (OpenAPI) | Risque incohérence affichage |

## 6. Ordre d'implémentation sûr pour Sprint 3

### Phase 1 — Foundation (1 semaine)
1. Créer `SessionsController` avec les 3 endpoints CRUD de base :
   - `POST /v1/sessions` — création avec validation conflits/abonnements
   - `PUT /v1/sessions/{id}` — modification (coach scope)
   - `DELETE /v1/sessions/{id}` — annulation soft
2. Ajouter méthode `getAvailableSeats()` sur `ScheduledSessionService`
3. Aligner formats dates : backend renvoie ISO 8601, frontend déjà compatible

### Phase 2 — Réservations (1 semaine)
4. Implémenter logique réservation dans `BookingService` :
   - Vérification abonnement actif (403 si expiré)
   - Vérification capacité > 0 (409 si plein)
   - Vérification double réservation (409 si déjà inscrit)
   - Mise à jour `bookedSeats` / `availableSeats`
5. Tester `POST /v1/sessions/{sessionId}/bookings` avec rôles ADHERENT/ADMIN

### Phase 3 — UC3 — Planning semaine (3-4 jours)
6. Implémenter `GET /v1/sessions?weekOf=...` avec tri date/heure
7. Filtre optionnel `weekOf` (lundi de la semaine)
8. Retourner `availableSeats` et `myReservationStatus` personnalisé
9. Connecter `sessionsApi.listForWeek()` frontend

### Phase 4 — UC4 — Détails et réservation (3-4 jours)
10. Implémenter `GET /v1/sessions/{sessionId}` avec comptes de places actuels
11. Tester `POST /v1/sessions/{sessionId}/bookings` et `DELETE /v1/bookings/{bookingId}`
12. Gestion erreurs : 403 (abonné), 409 (plein, déjà inscrit, annulé), 404 (inexistant)

### Phase 5 — UC7 — Gestion coach (2-3 jours)
13. S'assurer que COACH ne peut créer que ses propres sessions (coachId correspond)
14. S'assurer que COACH ne peut modifier/supprimer que ses sessions
15. Tester scénarios de création/modification/suppression par coach

### Phase 6 — UC12 — Listing réservations (2-3 jours)
16. S'assurer `GET /v1/bookings` filtre correctement par rôle :
   - ADMIN → toutes réservations
   - ADHERENT → seulement ses réservations
   - COACH → réservations de ses séances
17. Ajouter filtres optionnels : `sessionId`, `classId`, `weekOf`

### Phase 7 — Nettoyage et vérification (1 semaine)
18. Corriger incohérences noms de champs (capaciteMax/placesRestantes → capacity)
19. Vérifier tous les cas de test UC3-UC12 (22 cas au total)
20. Revue sécurité des endpoints