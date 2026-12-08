# itue301--exam-d25ce149-A

SwiftParcel courier booking and tracking, ITUE301 Set A, D25CE149, batch A.

## Run locally

Requires Node.js 22.12+ and MongoDB. Start the MongoDB service locally or use an Atlas connection string.

1. Copy the root .env.example to .env. Set MONGO_URI to your MongoDB database and JWT_SECRET to a long random secret. PORT defaults to 4100.
2. In backend run npm install, npm run seed, then npm start. You can also start with node server.js from backend.
3. Copy frontend/.env.example to frontend/.env and set VITE_API_URL to the backend URL including /api/v1.
4. In frontend run npm install and npm run dev. Open the URL printed by Vite.
5. Register a customer in the UI. To create an agent, register another account, then run the following in mongosh against your database.

```js
db.Customer.updateOne({email: "your-agent@example.com"}, {$set: {role: "agent"}})
```

Sign in again after changing roles. Production frontend commands are npm run build and npm run preview. Real environment files and dependencies are ignored by Git.

## Architecture and rules

frontend/src/components contains NavBar, ProtectedRoute and the presentational ParcelCard. Pages are under frontend/src/pages. AuthContext exposes customer, token, role, login and logout, with a per-tab session. AgentPanel uses React.lazy and Suspense.

The backend uses the exact collection names Customer, Hub and Parcel. Seed creates three hubs including a closed hub. Passwords use bcrypt and are excluded from API profiles. JWTs expire in one hour. Public registration always assigns the customer role.

Parcel booking computes charge on the server. Status transitions and cancellation use conditional MongoDB updates to protect against concurrent updates. Each customer list is scoped to the authenticated customer and populates origin hub name and city. The hubs cache has a 60-second TTL and a revision check prevents an overlapping invalidation from storing a stale result.

## API endpoints

| Method | Path under /api/v1 | Access |
| --- | --- | --- |
| POST | /auth/register | Public, creates customer |
| POST | /auth/login | Public |
| GET | /hubs | Public |
| PATCH | /hubs/:id | Agent |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner, booked status |
| PATCH | /parcels/:id/status | Agent, next delivery stage |

The API reaches Richardson Maturity Model level 2 through resource URLs, HTTP methods and meaningful status codes.
Responses provide resource data and errors, with no hypermedia action links.

## Task 2 bundle measurements

The same source and locked dependencies were built with eager AgentPanel import, then with React.lazy.

| Build | Main JavaScript bytes | Main JS decimal kB |
| --- | ---: | ---: |
| Eager | 271297 | 271.297 |
| Lazy | 271558 | 271.558 |

The separate AgentPanel chunk is 1133 bytes. The small panel makes the lazy runtime overhead larger than the code removed from the main bundle, so the measured main bundle increases by 261 bytes. The panel is still fetched on navigation to /agent. Raw build outputs are in evidence/.

## Task 3 verification

A Postman collection is included in evidence/SwiftParcel.postman_collection.json. The measured run used Newman, Postman's command-line runner, against the real MongoDB database. The original performance run completed 34 requests and 54 assertions. The expanded Set A audit completed 48 requests and 71 assertions with zero failures in a separate MongoDB database. Both runs are saved under evidence/.

The collection environment requires baseUrl, customerEmail (unused email), agentEmail, otherEmail (empty customer account) and password. Run against a disposable database after seeding. API results with tokens omitted are in evidence/api-results.json.

Validated registration role, duplicate email 409, authentication, owner-only cancellation, missing-token 401, forbidden-role 403, invalid identifier 400, unavailable hubs, server charge, forward-only delivery status, account isolation, populated origin and 404 handling.

## Task 5 cache measurements

Measured in the real Postman desktop app against the local audit API. The first MISS follows TTL expiry. The next two MISS responses follow agent hub toggles, which invalidate the cache. The second toggle restores the original hub availability.

| Run | MISS ms | HIT ms |
| --- | ---: | ---: |
| 1 | 91 | 19 |
| 2 | 19 | 23 |
| 3 | 21 | 19 |
| Average | 43.67 | 20.33 |

The HIT average was 23.33 ms lower in this sample. Individual timings vary, including a 23 ms HIT after a 19 ms MISS. All six screenshots and the measured values are in evidence/postman-timings.json and evidence/postman-*.png.

The custom EventEmitter emits parcel-booked after the parcel is saved. Its separate listener waits two seconds asynchronously. For the booking captured in Postman, the server logged its 201 response in 126.31 ms, before the matching notification completed 2.007 seconds after it started. Postman measured 152 ms for the complete client request. See evidence/notification-postman.log.

## Scaling analysis

Three backend instances each hold a separate node-cache, so a write invalidates only one instance and other instances can serve stale hubs.
Use a shared Redis cache with a consistent invalidation strategy and a 60-second TTL.
An in-process EventEmitter loses unfinished notifications on process exit and cannot coordinate work across instances.
Use a durable queue such as BullMQ with Redis or RabbitMQ, with retryable workers and idempotent notifications.
Shared persistent state lets API instances remain stateless and independently replaceable.

## Report and evidence

D25CE149_SetA_Report.pdf contains implementation evidence and measured results. Browser checks cover login, protected routes, role redirects, filtering without a second request, live charge, booking, cancellation and logout.

Real Postman desktop screenshots show a 201 booking, 400 invalid weight, 409 duplicate email, three MISS/HIT pairs, and an agent hub toggle. MongoDB Compass shows the same Postman-created parcel saved in the Parcel collection of swiftparcel_seta_audit_20261208. The report also includes frontend, build, Network and saved server-log evidence.

## Set A verification

| Requirement | Source or verification |
| --- | --- |
| Required pages, components, routing and AuthContext | frontend/src, browser workflow passed |
| API-driven parcel list, local status filter and cancellation | MyParcelsPage, browser workflow passed |
| Agent-only lazy route and separate bundle | App.jsx, build and DevTools screenshots |
| Eight REST endpoints, JWT, bcrypt and middleware pipeline | backend/routes and backend/middleware, API assertions passed |
| Exact collections, schema constraints and compound index | backend/models, live MongoDB checks |
| Hub availability, server charge, ownership and status flow | API assertions including delivered terminal state |
| TTL cache, HIT/MISS headers and invalidation | Three measured MISS/HIT pairs and API assertions |
| EventEmitter and two-second background notification | events, listeners and notification.log |
| README measurements and scaling analysis | Sections above |
| Report evidence | Required screenshots and measured outputs included in the report |

The repository name remains itue301--exam-d25ce149-A at the user's explicit request. The PDF specifies itue301-exam-d25ce149-A. Faculty Google Form submission remains pending.


## Clean installation and production verification

Verified a clean Git checkout using Node.js 22.23.5 and the committed lockfiles on 8 December 2026.

- Backend and frontend npm ci passed.
- MongoDB seeding and npm start passed.
- The Vite production build and npm run preview passed, including a separate AgentPanel chunk.
- All 71 assertions passed across 48 API requests.
- Production browser checks passed registration, login, booking, live charge, cancellation without refetch, filtering, logout and agent access.
- Additional browser checks passed all five badge colors, conditional controls, protected routes, loading, exact failure text and logout on 401.

The verification used separate ports and a separate MongoDB database. The local review app remains at http://localhost:5173. Results are saved in evidence/final-verification.json and evidence/clean-verification-results.json.

The current GitHub tree contains one report at D25CE149_SetA_Report.pdf, updated with the real desktop screenshots and these verification results.
