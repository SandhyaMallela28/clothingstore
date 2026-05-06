import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const res = await api.get('/wishlist');
  return res.data.data;
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId) => {
  const state = window.__wishlistIds?.has(productId);
  if (state) {
    await api.delete(`/wishlist/items/${productId}`);
    return { removed: productId };
  } else {
    const res = await api.post(`/wishlist/items/${productId}`);
    return { added: productId };
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { ids: [], loading: false },
  reducers: {
    addToWishlistLocal(state, action) { if (!state.ids.includes(action.payload)) state.ids.push(action.payload); },
    removeFromWishlistLocal(state, action) { state.ids = state.ids.filter((id) => id !== action.payload); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.ids = (action.payload?.items || []).map((i) => i.product?._id || i.product);
        state.loading = false;
      });
  },
});

export const { addToWishlistLocal, removeFromWishlistLocal } = wishlistSlice.actions;
export default wishlistSlice.reducer;
