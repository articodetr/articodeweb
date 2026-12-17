import { useCallback, useEffect, useState } from 'react';
import { normalizeList } from '@/data/siteContent';
import { db, describeError } from './db';

export type Orderable = { id: string; sort_order: number; published: boolean };

/** An update or delete that matched no row: deleted meanwhile, or no permission. */
const NOTHING_CHANGED = 'لم يتغيّر شيء: ربما حُذف العنصر أو لا تملك صلاحية تعديله. حدّث الصفحة وحاول مجدداً.';

export type Collection<T extends Orderable> = {
  items: T[];
  loading: boolean;
  /** Why the list could not be loaded, if it could not. */
  error: string | null;
  reload: () => Promise<void>;
  /** Inserts or updates one item. Resolves an error message, or null on success. */
  save: (item: T, isNew: boolean) => Promise<string | null>;
  remove: (id: string) => Promise<string | null>;
  move: (id: string, direction: -1 | 1) => Promise<string | null>;
  setPublished: (id: string, published: boolean) => Promise<string | null>;
};

/** Reads and writes one content table, kept in `sort_order`. */
export function useCollection<T extends Orderable>(
  table: string,
  normalize: (row: unknown) => T | null
): Collection<T> {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const { data, error: loadError } = await db()
      .from(table)
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (loadError) {
      setError(describeError(loadError));
    } else {
      setError(null);
      setItems(normalizeList(data, normalize));
    }
    setLoading(false);
  }, [table, normalize]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const save = useCallback(
    async (item: T, isNew: boolean) => {
      const payload = { ...item } as Record<string, unknown>;
      delete payload.created_at;
      delete payload.updated_at;
      if (isNew) {
        payload.sort_order = items.reduce((max, i) => Math.max(max, i.sort_order), 0) + 1;
      }
      if (isNew) {
        const { error: insertError } = await db().from(table).insert(payload);
        if (insertError) return describeError(insertError);
      } else {
        const { data, error: updateError } = await db().from(table).update(payload).eq('id', item.id).select('id');
        if (updateError) return describeError(updateError);
        if (!data?.length) return NOTHING_CHANGED;
      }
      await reload();
      return null;
    },
    [table, items, reload]
  );

  const remove = useCallback(
    async (id: string) => {
      const { data, error: removeError } = await db().from(table).delete().eq('id', id).select('id');
      if (removeError) return describeError(removeError);
      if (!data?.length) return NOTHING_CHANGED;
      await reload();
      return null;
    },
    [table, reload]
  );

  const move = useCallback(
    async (id: string, direction: -1 | 1) => {
      const from = items.findIndex((i) => i.id === id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= items.length) return null;
      const reordered = [...items];
      [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
      // Renumber 1..n and write only the rows whose position changed.
      const changed = reordered
        .map((item, index) => ({ id: item.id, sort_order: index + 1, before: item.sort_order }))
        .filter((row) => row.sort_order !== row.before);
      setItems(reordered.map((item, index) => ({ ...item, sort_order: index + 1 })));
      const results = await Promise.all(
        changed.map((row) => db().from(table).update({ sort_order: row.sort_order }).eq('id', row.id))
      );
      const failed = results.find((r) => r.error);
      await reload();
      return failed?.error ? describeError(failed.error) : null;
    },
    [table, items, reload]
  );

  const setPublished = useCallback(
    async (id: string, published: boolean) => {
      setItems((current) => current.map((i) => (i.id === id ? { ...i, published } : i)));
      const { data, error: updateError } = await db().from(table).update({ published }).eq('id', id).select('id');
      if (updateError || !data?.length) {
        await reload();
        return updateError ? describeError(updateError) : NOTHING_CHANGED;
      }
      return null;
    },
    [table, reload]
  );

  return { items, loading, error, reload, save, remove, move, setPublished };
}
