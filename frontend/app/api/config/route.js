import { proxy } from '../../../lib/backend';
export const dynamic = 'force-dynamic';
export const GET = request => proxy(request, '/api/config');
export const PUT = request => proxy(request, '/api/config');
