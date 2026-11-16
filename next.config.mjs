/** @type {import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    ...(phase === 'phase-development-server' ? {} : { output: 'export' }),
    agentRules: false,
    trailingSlash: true,
    // The existing public URL /privacidade.html keeps its file extension.
    skipTrailingSlashRedirect: true,
    images: { unoptimized: true },
    poweredByHeader: false,
    ...(phase === 'phase-development-server' ? {
      async rewrites() {
        const backend = process.env.PD_PHP_ORIGIN || 'http://127.0.0.1:8082';
        return [
          // Next serves public files by filename; Apache resolves these indexes in production.
          {
            source: '/versoes/:project/:day/:stage(antes|depois)/',
            destination: '/versoes/:project/:day/:stage/index.html',
          },
          { source: '/api/:path*', destination: `${backend}/api/:path*` },
          { source: '/metricas/', destination: `${backend}/api/metricas-painel.php` },
        ];
      },
    } : {}),
  };
};
