"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { StoredLine } from "@/lib/cart";

/**
 * Holds the cart while there is no service to hold it.
 *
 * The specification puts a `cart` table in the data model, so this is
 * temporary: every operation here maps to one call against the cart endpoints
 * and the provider becomes a thin cache. Keeping it behind a context now
 * means the screens do not change when that happens.
 */

const STORAGE_KEY = "hena.bazaar.cart.v1";

interface CartContextValue {
  lines: StoredLine[];
  itemCount: number;
  /** True once the stored cart has been read, so the UI can avoid a flash. */
  ready: boolean;
  add: (listingId: string, quantity?: number) => void;
  setQuantity: (listingId: string, quantity: number) => void;
  remove: (listingId: string) => void;
  clearSeller: (listingIds: string[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function read(): StoredLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Anything could be in storage; keep only what has the right shape.
    return parsed.flatMap((entry) =>
      entry &&
      typeof entry === "object" &&
      typeof (entry as StoredLine).listingId === "string" &&
      Number.isFinite((entry as StoredLine).quantity)
        ? [
            {
              listingId: (entry as StoredLine).listingId,
              quantity: Math.max(1, Math.trunc((entry as StoredLine).quantity)),
            },
          ]
        : [],
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<StoredLine[]>([]);
  const [ready, setReady] = useState(false);

  // Read after mount: the server render has no storage, and reading during
  // render would make the markup disagree with the client.
  useEffect(() => {
    setLines(read());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage can be full or blocked; the cart still works for this visit.
    }
  }, [lines, ready]);

  const add = useCallback((listingId: string, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((l) => l.listingId === listingId);
      if (!existing) return [...current, { listingId, quantity }];
      return current.map((l) =>
        l.listingId === listingId ? { ...l, quantity: l.quantity + quantity } : l,
      );
    });
  }, []);

  const setQuantity = useCallback((listingId: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((l) => l.listingId !== listingId)
        : current.map((l) => (l.listingId === listingId ? { ...l, quantity } : l)),
    );
  }, []);

  const remove = useCallback((listingId: string) => {
    setLines((current) => current.filter((l) => l.listingId !== listingId));
  }, []);

  const clearSeller = useCallback((listingIds: string[]) => {
    const drop = new Set(listingIds);
    setLines((current) => current.filter((l) => !drop.has(l.listingId)));
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount: lines.reduce((n, l) => n + l.quantity, 0),
      ready,
      add,
      setQuantity,
      remove,
      clearSeller,
    }),
    [lines, ready, add, setQuantity, remove, clearSeller],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
