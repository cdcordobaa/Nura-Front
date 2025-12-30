import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { z } from 'zod';
import { cartService } from '@/services/cartService';
import type { CartItem } from '@/models/cart';
import type { Database } from '@/types/database';

type CartItemType = Database["public"]["Enums"]["cart_item_type"];

/**
 * Queued operation for offline sync.
 */
interface QueuedOperation {
  id: string;
  type: 'set_quantity';
  shortId: string;
  itemType: CartItemType;
  itemId: string;
  quantity: number;
  retries: number;
  timestamp: number;
}

interface CartStoreState {
  // Cart state
  shortId: string | null;
  localItems: CartItem[]; // Local state before sync
  syncing: boolean;
  syncError: string | null;
  isOnline: boolean;
  
  // Offline queue
  queue: QueuedOperation[];
  
  // Actions
  initializeCart: () => Promise<void>;
  addItem: (itemType: CartItemType, itemId: string, quantity?: number) => Promise<void>;
  removeItem: (itemType: CartItemType, itemId: string) => Promise<void>;
  updateQuantity: (itemType: CartItemType, itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  
  // Sync actions
  syncQueue: () => Promise<void>;
  setOnlineStatus: (isOnline: boolean) => void;
  
  // Computed
  getItemCount: () => number;
}

const STORAGE_KEY = 'nura-cart-store';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

const cartItemTypeSchema = z.enum(['product', 'bundle']);

const persistedCartStateSchema = z.object({
  shortId: z.string().min(1).nullable(),
  localItems: z.array(
    z.object({
      itemType: cartItemTypeSchema,
      itemId: z.string().min(1),
      quantity: z.number().int().min(0).max(99),
    })
  ),
  queue: z.array(
    z.object({
      id: z.string().min(1),
      type: z.literal('set_quantity'),
      shortId: z.string(),
      itemType: cartItemTypeSchema,
      itemId: z.string().min(1),
      quantity: z.number().int().min(0).max(99),
      retries: z.number().int().min(0),
      timestamp: z.number(),
    })
  ),
});

/**
 * Generate unique operation ID.
 */
function generateOpId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Retry with exponential backoff.
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number,
  delay: number = RETRY_DELAY_MS
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) {
      throw error;
    }
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      shortId: null,
      localItems: [],
      syncing: false,
      syncError: null,
      isOnline: navigator.onLine,
      queue: [],

      /**
       * Initialize cart: create if needed, sync queue.
       */
      initializeCart: async () => {
        const state = get();
        
        // If cart exists, sync queue
        if (state.shortId) {
          await state.syncQueue();
          return;
        }

        // Create new cart
        try {
          set({ syncing: true, syncError: null });
          const result = await cartService.createCart(72);
          set({ 
            shortId: result.short_id,
            syncing: false,
          });
        } catch (error) {
          set({ 
            syncing: false,
            syncError: error instanceof Error ? error.message : String(error),
          });
        }
      },

      /**
       * Add item to cart (optimistic update + sync).
       */
      addItem: async (itemType, itemId, quantity = 1) => {
        const state = get();
        
        // Optimistic local update
        const existingIndex = state.localItems.findIndex(
          item => item.itemType === itemType && item.itemId === itemId
        );
        
        let newItems: CartItem[];
        let finalQuantity: number;
        
        if (existingIndex >= 0) {
          const existingItem = state.localItems[existingIndex];
          if (!existingItem) {
            // Should not happen, but handle gracefully
            newItems = [...state.localItems, { itemType, itemId, quantity }];
            finalQuantity = quantity;
          } else {
            newItems = [...state.localItems];
            finalQuantity = Math.min(99, existingItem.quantity + quantity);
            newItems[existingIndex] = {
              ...existingItem,
              quantity: finalQuantity,
            };
          }
        } else {
          newItems = [...state.localItems, { itemType, itemId, quantity }];
          finalQuantity = quantity;
        }
        
        set({ localItems: newItems });

        // Sync to Supabase
        if (!state.shortId) {
          await state.initializeCart();
        }

        const currentShortId = get().shortId;
        if (!currentShortId) {
          // Queue if cart not ready
          const op: QueuedOperation = {
            id: generateOpId(),
            type: 'set_quantity',
            shortId: '', // Will be set when cart is created
            itemType,
            itemId,
            quantity: finalQuantity,
            retries: 0,
            timestamp: Date.now(),
          };
          set({ queue: [...state.queue, op] });
          return;
        }

        try {
          await cartService.setCartItemQuantity(
            currentShortId,
            itemType,
            itemId,
            finalQuantity
          );
        } catch (error) {
          // Queue operation if sync fails
          const op: QueuedOperation = {
            id: generateOpId(),
            type: 'set_quantity',
            shortId: currentShortId,
            itemType,
            itemId,
            quantity: finalQuantity,
            retries: 0,
            timestamp: Date.now(),
          };
          set({ 
            queue: [...state.queue, op],
            syncError: error instanceof Error ? error.message : String(error),
          });
        }
      },

      /**
       * Remove item from cart.
       */
      removeItem: async (itemType, itemId) => {
        await get().updateQuantity(itemType, itemId, 0);
      },

      /**
       * Update item quantity.
       */
      updateQuantity: async (itemType, itemId, quantity) => {
        const state = get();
        
        // Optimistic local update
        const newItems = quantity <= 0
          ? state.localItems.filter(
              item => !(item.itemType === itemType && item.itemId === itemId)
            )
          : state.localItems.map(item =>
              item.itemType === itemType && item.itemId === itemId
                ? { ...item, quantity: Math.min(99, quantity) }
                : item
            );
        
        set({ localItems: newItems });

        // Sync to Supabase
        const currentShortId = state.shortId;
        if (!currentShortId) {
          // Queue if cart not ready
          const op: QueuedOperation = {
            id: generateOpId(),
            type: 'set_quantity',
            shortId: '',
            itemType,
            itemId,
            quantity,
            retries: 0,
            timestamp: Date.now(),
          };
          set({ queue: [...state.queue, op] });
          return;
        }

        try {
          await cartService.setCartItemQuantity(
            currentShortId,
            itemType,
            itemId,
            quantity
          );
        } catch (error) {
          // Queue operation if sync fails
          const op: QueuedOperation = {
            id: generateOpId(),
            type: 'set_quantity',
            shortId: currentShortId,
            itemType,
            itemId,
            quantity,
            retries: 0,
            timestamp: Date.now(),
          };
          set({ 
            queue: [...state.queue, op],
            syncError: error instanceof Error ? error.message : String(error),
          });
        }
      },

      /**
       * Clear cart.
       */
      clearCart: async () => {
        const state = get();
        const currentShortId = state.shortId;
        
        // Clear local state
        set({ localItems: [], queue: [] });

        // Clear on server by setting all items to 0
        if (currentShortId) {
          // Remove all items individually
          for (const item of state.localItems) {
            try {
              await cartService.setCartItemQuantity(
                currentShortId,
                item.itemType,
                item.itemId,
                0
              );
            } catch (error) {
              // Ignore errors when clearing
            }
          }
        }
      },

      /**
       * Sync queued operations.
       */
      syncQueue: async () => {
        const state = get();
        
        if (state.queue.length === 0 || !state.isOnline) {
          return;
        }

        if (!state.shortId) {
          // Try to initialize cart first
          await state.initializeCart();
          const updatedState = get();
          if (!updatedState.shortId) {
            return; // Still no cart, can't sync
          }
        }

        set({ syncing: true, syncError: null });

        const currentShortId = get().shortId!;
        const operations = [...state.queue];
        const successfulOps: string[] = [];
        const failedOps: QueuedOperation[] = [];

        for (const op of operations) {
          // Update shortId if it was empty
          const opShortId = op.shortId || currentShortId;
          
          try {
            await retryWithBackoff(
              () => cartService.setCartItemQuantity(
                opShortId,
                op.itemType,
                op.itemId,
                op.quantity
              ),
              MAX_RETRIES - op.retries
            );
            successfulOps.push(op.id);
          } catch (error) {
            if (op.retries < MAX_RETRIES) {
              failedOps.push({ ...op, retries: op.retries + 1 });
            }
            // Drop operation if max retries exceeded
          }
        }

        // Remove successful operations from queue
        const remainingQueue = get().queue.filter(
          op => !successfulOps.includes(op.id)
        );

        set({
          queue: [...remainingQueue, ...failedOps],
          syncing: false,
        });
      },

      /**
       * Set online status and trigger sync if coming online.
       */
      setOnlineStatus: (isOnline: boolean) => {
        set({ isOnline });
        if (isOnline) {
          // Trigger sync when coming online
          get().syncQueue();
        }
      },

      /**
       * Get total item count.
       */
      getItemCount: () => {
        return get().localItems.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        shortId: state.shortId,
        localItems: state.localItems,
        queue: state.queue,
      }),
      merge: (persistedState, currentState) => {
        const parsed = persistedCartStateSchema.safeParse(persistedState);
        if (!parsed.success) {
          return currentState;
        }
        return { ...currentState, ...parsed.data };
      },
    }
  )
);

// Listen to online/offline events
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    useCartStore.getState().setOnlineStatus(true);
  });
  
  window.addEventListener('offline', () => {
    useCartStore.getState().setOnlineStatus(false);
  });
}
