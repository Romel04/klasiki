import { create } from "zustand";

// Whether the cart drawer is open. Lives in a store (not in the header's own
// state) so other components, like the "Go to cart" button, can open it.
interface CartUiState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const useCartUi = create<CartUiState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
