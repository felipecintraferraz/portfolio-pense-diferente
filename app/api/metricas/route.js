import { ingestMetrics } from '../../../lib/server/metrics.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const POST = ingestMetrics;
export const GET = ingestMetrics;
