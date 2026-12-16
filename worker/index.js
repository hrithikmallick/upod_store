// Serves the built store, and passes /api/* to the API Worker so both share one origin.
export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    return pathname.startsWith('/api/') ? env.API.fetch(request) : env.ASSETS.fetch(request);
  },
};
