# EaseDrive Local Backend (NestJS)

A lightweight NestJS backend to run the Flutter app locally. It mocks essential REST endpoints and Socket.IO events used by the app.

## Requirements
- Node.js 18+
- npm or yarn

## Install

```bash
# from the project root
npm install --prefix backend
```

## Run (development)

```bash
# from the project root
npm run start:dev --prefix backend
```

The server starts on http://localhost:3000 with API base path `/api/v1` and Socket.IO at `/socket.io`.

## Flutter integration

The Flutter app has been updated to support environment-based URLs.

Run the Flutter app with local URLs:

```bash
flutter run \
  --dart-define=API_BASE_URL=http://localhost:3000/api/v1 \
  --dart-define=SOCKET_URL=http://localhost:3000/
```

Alternatively, build with the same `--dart-define` flags.

## Implemented Endpoints
- POST `/api/v1/auth/firebase`
- GET `/api/v1/user/firebase/:firebaseUid`
- POST `/api/v1/driver/basic-registration`
- GET `/api/v1/rider/basic-registration/:registrationId`
- GET `/api/v1/rider/basic-registration/guarantor-requests/:userId`
- PATCH `/api/v1/rider/basic-registration/guarantor-approval/:beneficiaryId`
- POST `/api/v1/vehicle/register` (multipart)
- GET `/api/v1/vehicle/my-vehicles`
- POST `/api/v1/vehicle/import/request`
- GET `/api/v1/vehicle/import-requests/pending`
- PATCH `/api/v1/vehicle/import/request/:requestId/process`
- GET `/api/v1/vehicle-live-locations/nearby?lat=&lng=&radius=` (plus alternative aliases tried by the app)

## Socket.IO Events
- `firebaseIdRecord` -> emits `firebaseIdData`
- `rideTypesData` -> emits `rideTypesDataResponse`
- `rideRequest` -> emits `rideRequestResponse` and `rideRequests`
- `rideSearch` -> emits `rideSearchResponse`
- `driverLocationGet` -> acks with `{ success, data: [...] }` and emits `driverLocationGetResponse`

This backend stores everything in memory and resets on restart. It's intended for local development and integration testing.
