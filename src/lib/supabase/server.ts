import { getAuthenticatedUserFromCookies } from '../auth/serverAuth';

export async function createClient() {
  return {
    auth: {
      async getUser() {
        const user = await getAuthenticatedUserFromCookies();
        return { data: { user }, error: null };
      },
      async getSession() {
        const user = await getAuthenticatedUserFromCookies();
        return { data: { session: user ? { user } : null }, error: null };
      },
    },
    from(_table: string) {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        ilike: () => chain,
        upsert: async () => ({ data: null, error: null }),
        then: (resolve: (val: { data: null; error: null }) => void) =>
          Promise.resolve({ data: null, error: null }).then(resolve),
      };
      return chain;
    },
  };
}
