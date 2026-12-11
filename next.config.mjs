export default {
  distDir: process.env.NEXT_DIST || '.next',
  experimental: { serverActions: { bodySizeLimit: '12mb' } },
};
