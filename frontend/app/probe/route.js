import { proxy } from '../../lib/backend';
export const dynamic = 'force-dynamic';
const handle = request => proxy(request, '/probe');
export { handle as GET, handle as HEAD, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
