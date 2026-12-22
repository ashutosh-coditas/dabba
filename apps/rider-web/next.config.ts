import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@dabba/ui', '@dabba/i18n', '@dabba/contracts'],
  // The workspace packages live above this folder.
  turbopack: { root: path.join(process.cwd(), '../..') },
};

export default config;
