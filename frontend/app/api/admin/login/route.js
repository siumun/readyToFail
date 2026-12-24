import { ADMIN_COOKIE, createAdminSession, lifetimeSeconds, verifyAdminPassword } from '../../../../lib/admin-session';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let password = '';
  try { password = (await request.json()).password || ''; } catch {}
  if (!verifyAdminPassword(password)) {
    return Response.json({error:'The password is incorrect.'}, {status:401, headers:{'Cache-Control':'no-store'}});
  }
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return Response.json({ok:true}, {
    headers:{
      'Cache-Control':'no-store',
      'Set-Cookie':`${ADMIN_COOKIE}=${createAdminSession()}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${lifetimeSeconds}${secure}`
    }
  });
}
