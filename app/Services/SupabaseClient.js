/**
 * SupabaseClient (Zero-dependency PostgREST fetch client)
 * Uses Supabase Publishable Key only (OWASP: never place service_role key in browser).
 */

export const SUPABASE_CONFIG = {
  url: 'https://syqcoredykygqnhaiaic.supabase.co',
  publishableKey: 'sb_publishable_sJksHaaFDeyZRjadR2XNPQ_tedKeRdn'
};

export class SupabaseClient {
  static isEnabled() {
    // Skip remote calls in headless Node unit tests; run in browser only
    return (
      typeof window !== 'undefined' &&
      typeof fetch === 'function' &&
      Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.publishableKey)
    );
  }

  static headers(extra = {}) {
    return {
      apikey: SUPABASE_CONFIG.publishableKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.publishableKey}`,
      'Content-Type': 'application/json',
      ...extra
    };
  }

  static async request(table, { method = 'GET', query = '', body = null, prefer = '' } = {}) {
    if (!this.isEnabled()) return null;
    const url = `${SUPABASE_CONFIG.url}/rest/v1/${table}${query ? `?${query}` : ''}`;
    const headers = this.headers(prefer ? { Prefer: prefer } : {});
    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase ${method} ${table} (${res.status}): ${errText}`);
    }
    if (res.status === 204) return [];
    const text = await res.text();
    return text ? JSON.parse(text) : [];
  }

  static select(table, query = 'select=*') {
    return this.request(table, { method: 'GET', query });
  }

  static insert(table, rows) {
    return this.request(table, {
      method: 'POST',
      body: rows,
      prefer: 'return=minimal'
    });
  }

  static upsert(table, rows) {
    return this.request(table, {
      method: 'POST',
      body: rows,
      prefer: 'resolution=merge-duplicates,return=minimal'
    });
  }

  static patch(table, filterQuery, patchObj) {
    return this.request(table, {
      method: 'PATCH',
      query: filterQuery,
      body: patchObj,
      prefer: 'return=minimal'
    });
  }
}
