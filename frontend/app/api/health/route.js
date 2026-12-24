import { getConfig } from '../../../lib/backend';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    await getConfig();
    return Response.json({status:'ok', backend:'connected'}, {headers:{'Cache-Control':'no-store'}});
  } catch (error) {
    return Response.json({status:'unavailable', error:error.message, reason:error.reason}, {
      status:503, headers:{'Cache-Control':'no-store'}
    });
  }
}
