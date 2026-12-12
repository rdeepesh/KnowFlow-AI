# Authentication Flow

KnowFlow AI uses database-backed sessions with an HttpOnly cookie.

## Endpoints

| Method | Endpoint | Access | Expected result |
|---|---|---|---|
| GET | `/auth/health` | Public | `200 OK` |
| POST | `/auth/register` | Public | `201 Created`; returns safe user fields |
| POST | `/auth/login` | Public | `200 OK`; sets a session cookie |
| GET | `/auth/me` | Protected | `200 OK` with a valid session; otherwise `401 Unauthorized` |
| POST | `/auth/logout` | Protected | `204 No Content`; ends the current session |

## Manual test in Postman

1. Start the API and PostgreSQL database.
2. Register with a valid email and password using `POST /auth/register`.
3. Confirm the response does not contain `passwordHash`.
4. Log in with `POST /auth/login`.
5. Confirm the response does not contain `passwordHash`. The server sets a session cookie.
6. Send `GET /auth/me` using the same Postman cookie jar. Expect `200 OK` and the authenticated user's safe fields.
7. Send `POST /auth/logout` using that cookie jar. Expect `204 No Content`.
8. Send `GET /auth/me` again using the same cookie jar. Expect `401 Unauthorized`.

## Notes

- Keep the same host in Postman for all requests, such as `localhost`.
- Do not manually copy the session cookie into the JSON request body.
- Never return the user's password or password hash from an API endpoint.