/**
 * Liveness endpoint for the container health check. Deliberately independent of the Express API:
 * a backend outage should not make the frontend container look dead and get restarted.
 */
export function GET() {
  return Response.json(
    { status: 'ok', uptime: Math.round(process.uptime()) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
