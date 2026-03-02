//import { useAuth } from "@clerk/clerk-expo";
import { useMemo } from "react";
import { createClerkSupabase, supabase } from "../lib/supabase";

export function useClerkSupabase() {
  const { getToken } = useAuth();

  const client = useMemo(() => {
    return new Proxy(supabase, {
      get: (target, prop) => {
        if (prop === "from" || prop === "rpc" || prop === "functions") {
          return new Proxy((target as any)[prop], {
            apply: async (_t: any, _thisArg: any, args: any[]) => {
              const token = await getToken({ template: "supabase" });
              if (token) {
                const authedClient = createClerkSupabase(token);
                return (authedClient as any)[prop](...args);
              }
              return (target as any)[prop](...args);
            },
          });
        }
        return (target as any)[prop];
      },
    });
  }, [getToken]);

  return client;
}

// Simpler version - direct function
export function useSupabaseClient() {
  const { getToken } = useAuth();

  const getClient = async () => {
    const token = await getToken({ template: "supabase" });
    if (token) return createClerkSupabase(token);
    return supabase;
  };

  return { getClient };
}


