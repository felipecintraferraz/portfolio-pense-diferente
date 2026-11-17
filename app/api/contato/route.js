import { handleContact } from '../../../lib/server/contact.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export const GET = handleContact;
export const POST = handleContact;
export const PUT = handleContact;
export const PATCH = handleContact;
export const DELETE = handleContact;
export const OPTIONS = handleContact;
