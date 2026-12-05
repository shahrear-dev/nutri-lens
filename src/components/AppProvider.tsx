"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEMO_PRODUCTS } from "@/data/products";
import { DEFAULT_PREFERENCES, type Preferences, type Product } from "@/lib/types";
import { packServings, type BasketItem } from "@/lib/nutrition";

export interface Basket {
  lists: string[];
  items: BasketItem[];
}
const EMPTY_BASKET: Basket = { lists: ["My list"], items: [] };
const sameItem = (a: BasketItem, b: BasketItem) => a.productId === b.productId && a.list === b.list;

type ToastTone = "success" | "info" | "error";
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppState {
  ready: boolean;
  products: Product[];
  submissions: Product[];
  saved: string[];
  recent: string[];
  prefs: Preferences;
  getProduct: (id: string) => Product | undefined;
  findByBarcode: (code: string) => Product | undefined;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  addRecent: (id: string) => void;
  addSubmission: (p: Product) => void;
  removeSubmission: (id: string) => void;
  setPrefs: (p: Preferences) => void;
  basket: Basket;
  addToBasket: (p: Product) => void;
  updateBasketItem: (item: BasketItem, change: Partial<BasketItem>) => void;
  removeBasketItem: (item: BasketItem) => void;
  addList: (name: string) => void;
  removeList: (name: string) => void;
  toasts: ToastItem[];
  toast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<AppState | null>(null);

const KEYS = {
  saved: "nutrilens.saved.v1",
  recent: "nutrilens.recent.v1",
  submissions: "nutrilens.submissions.v1",
  prefs: "nutrilens.prefs.v1",
  basket: "nutrilens.basket.v1",
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [submissions, setSubmissions] = useState<Product[]>([]);
  const [prefs, setPrefsState] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [basket, setBasket] = useState<Basket>(EMPTY_BASKET);
  const toastId = useRef(0);
  const warnedStorage = useRef(false);

  // Load everything once on the client, after hydration.
  useEffect(() => {
    setSaved(readStored<string[]>(KEYS.saved, []));
    setRecent(readStored<string[]>(KEYS.recent, []));
    setSubmissions(readStored<Product[]>(KEYS.submissions, []));
    setPrefsState({ ...DEFAULT_PREFERENCES, ...readStored<Partial<Preferences>>(KEYS.prefs, {}) });
    const stored = readStored<Partial<Basket>>(KEYS.basket, {});
    setBasket({
      lists: stored.lists?.length ? stored.lists : EMPTY_BASKET.lists,
      items: Array.isArray(stored.items) ? stored.items : [],
    });
    setReady(true);
  }, []);

  const toast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const persist = useCallback(
    (key: string, value: unknown) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        if (!warnedStorage.current) {
          warnedStorage.current = true;
          toast("Your browser's storage is full or blocked, so changes may not be kept after you close this tab.", "error");
        }
      }
    },
    [toast],
  );

  useEffect(() => {
    if (ready) persist(KEYS.saved, saved);
  }, [saved, ready, persist]);
  useEffect(() => {
    if (ready) persist(KEYS.recent, recent);
  }, [recent, ready, persist]);
  useEffect(() => {
    if (ready) persist(KEYS.submissions, submissions);
  }, [submissions, ready, persist]);
  useEffect(() => {
    if (ready) persist(KEYS.prefs, prefs);
  }, [prefs, ready, persist]);

  useEffect(() => {
    if (ready) persist(KEYS.basket, basket);
  }, [basket, ready, persist]);

  const addToBasket = useCallback(
    (p: Product) => {
      setBasket((b) => {
        const list = b.items.find((i) => i.productId === p.id)?.list ?? b.lists[0];
        const found = b.items.find((i) => i.productId === p.id && i.list === list);
        const items = found
          ? b.items.map((i) => (i === found ? { ...i, qty: Math.min(99, i.qty + 1) } : i))
          : [...b.items, { productId: p.id, list, qty: 1, unit: packServings(p) === null ? ("serving" as const) : ("pack" as const) }];
        return { ...b, items };
      });
      toast(`Added ${p.name} to your basket`);
    },
    [toast],
  );
  const updateBasketItem = useCallback((item: BasketItem, change: Partial<BasketItem>) => {
    setBasket((b) => {
      const next = { ...item, ...change };
      // moving onto a list that already has this product merges the two entries
      const other = b.items.find((i) => sameItem(i, next) && !sameItem(i, item));
      if (other) {
        return {
          ...b,
          items: b.items
            .filter((i) => !sameItem(i, item))
            .map((i) => (i === other ? { ...i, qty: Math.min(99, i.qty + next.qty) } : i)),
        };
      }
      return { ...b, items: b.items.map((i) => (sameItem(i, item) ? next : i)) };
    });
  }, []);
  const removeBasketItem = useCallback(
    (item: BasketItem) => setBasket((b) => ({ ...b, items: b.items.filter((i) => !sameItem(i, item)) })),
    [],
  );
  // a newly created list goes first, so the next "Add to basket" lands in it
  const addList = useCallback(
    (name: string) => setBasket((b) => (b.lists.includes(name) ? b : { ...b, lists: [name, ...b.lists] })),
    [],
  );
  const removeList = useCallback(
    (name: string) =>
      setBasket((b) =>
        b.lists.length < 2 ? b : { lists: b.lists.filter((l) => l !== name), items: b.items.filter((i) => i.list !== name) },
      ),
    [],
  );

  const products = useMemo(() => [...submissions, ...DEMO_PRODUCTS], [submissions]);

  const getProduct = useCallback((id: string) => products.find((p) => p.id === id), [products]);
  const findByBarcode = useCallback(
    (code: string) => products.find((p) => p.barcode !== null && p.barcode === code.trim()),
    [products],
  );
  const isSaved = useCallback((id: string) => saved.includes(id), [saved]);

  const toggleSaved = useCallback(
    (id: string) => {
      setSaved((s) => {
        const has = s.includes(id);
        // toast outside of the state updater's pure work
        window.setTimeout(() => toast(has ? "Removed from saved products" : "Saved. Find it under Saved.", "info"), 0);
        return has ? s.filter((x) => x !== id) : [id, ...s];
      });
    },
    [toast],
  );

  const addRecent = useCallback((id: string) => {
    setRecent((r) => (r[0] === id ? r : [id, ...r.filter((x) => x !== id)].slice(0, 12)));
  }, []);

  const addSubmission = useCallback((p: Product) => setSubmissions((s) => [p, ...s]), []);
  const removeSubmission = useCallback((id: string) => {
    setSubmissions((s) => s.filter((p) => p.id !== id));
    setSaved((s) => s.filter((x) => x !== id));
    setRecent((r) => r.filter((x) => x !== id));
    setBasket((b) => ({ ...b, items: b.items.filter((i) => i.productId !== id) }));
  }, []);

  const setPrefs = useCallback((p: Preferences) => setPrefsState(p), []);

  const value: AppState = {
    ready,
    products,
    submissions,
    saved,
    recent,
    prefs,
    getProduct,
    findByBarcode,
    isSaved,
    toggleSaved,
    addRecent,
    addSubmission,
    removeSubmission,
    setPrefs,
    basket,
    addToBasket,
    updateBasketItem,
    removeBasketItem,
    addList,
    removeList,
    toasts,
    toast,
    dismissToast,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
