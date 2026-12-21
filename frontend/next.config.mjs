const backend = process.env.RAILS_URL || 'http://127.0.0.1:3001';
export default {
  async rewrites() {
    return [
      { source: '/api/:path*', destination: backend + '/api/:path*' },
      { source: '/probe', destination: backend + '/probe' },
      { source: '/status/:code', destination: backend + '/status/:code' }
    ];
  }
};
