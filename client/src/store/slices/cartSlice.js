import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const res = await api.get('/cart');
  return res.data.data;
});

export const addToCart = createAsyncThunk('cart/add', async (item, { dispatch }) => {
  const res = await api.post('/cart/items', item);
  return res.data.data;
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }) => {
  const res = await api.put(`/cart/items/${itemId}`, { quantity });
  return res.data.data;
});

export const removeFromCart = createAsyncThunk('cart/remove', async (itemId) => {
  const res = await api.delete(`/cart/items/${itemId}`);
  return res.data.data;
});

export const clearCart = createAsyncThunk('cart/clear', async () => {
  await api.delete('/cart');
  return { items: [], couponDiscount: 0 };
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    couponCode: null,
    couponDiscount: 0,
    loading: false,
    itemCount: 0,
  },
  reducers: {
    setCart(state, action) {
      state.items = action.payload.items || [];
      state.couponCode = action.payload.couponCode || null;
      state.couponDiscount = action.payload.couponDiscount || 0;
      state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
    },
  },
  extraReducers: (builder) => {
    const updateCart = (state, action) => {
      if (action.payload) {
        state.items = action.payload.items || [];
        state.couponCode = action.payload.couponCode || null;
        state.couponDiscount = action.payload.couponDiscount || 0;
        state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
      }
      state.loading = false;
    };
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; })
      .addCase(fetchCart.fulfilled, updateCart)
      .addCase(addToCart.fulfilled, updateCart)
      .addCase(updateCartItem.fulfilled, updateCart)
      .addCase(removeFromCart.fulfilled, updateCart)
      .addCase(clearCart.fulfilled, (state) => { state.items = []; state.itemCount = 0; state.loading = false; });
  },
});

export const { setCart } = cartSlice.actions;
export default cartSlice.reducer;
