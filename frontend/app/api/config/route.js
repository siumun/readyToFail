import { getConfig, proxy } from '../../../lib/backend';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    return Response.json(await getConfig(), {headers:{'Cache-Control':'no-store'}});
  } catch (error) {
    return Response.json({error:error.message, reason:error.reason}, {
      status:503, headers:{'Cache-Control':'no-store'}
    });
  }
}
export const PUT = request => proxy(request, '/api/config');
