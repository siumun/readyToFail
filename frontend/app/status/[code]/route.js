import { proxy } from '../../../lib/backend';
export const dynamic = 'force-dynamic';
async function handle(request, {params}) {
  const {code} = await params;
  if (!/^\d{3}$/.test(code)) return Response.json({error:'Invalid status'}, {status:400});
  return proxy(request, '/status/' + code);
}
export { handle as GET, handle as HEAD, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
