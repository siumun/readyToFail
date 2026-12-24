import { ADMIN_COOKIE } from '../../../../lib/admin-session';

export async function POST() {
  return Response.json({ok:true}, {
    headers:{'Cache-Control':'no-store', 'Set-Cookie':`${ADMIN_COOKIE}=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0`}
  });
}
