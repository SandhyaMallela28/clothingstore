import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const vendorLogin = createAsyncThunk('auth/vendorLogin', async (creds, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', creds);
    const { accessToken, user } = res.data.data;
    if (!['vendor', 'admin', 'super_admin'].includes(user.role)) {
      return rejectWithValue('Access denied. Vendor account required.');
    }
    localStorage.setItem('vendorToken', accessToken);
    localStorage.setItem('vendorUser', JSON.stringify(user));
    return { accessToken, user };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const fetchVendorProfile = createAsyncThunk('auth/fetchVendorProfile', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/vendors/me');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: JSON.parse(localStorage.getItem('vendorUser') || 'null'),
    vendor: null,
    accessToken: localStorage.getItem('vendorToken') || null,
    isAuthenticated: !!localStorage.getItem('vendorToken'),
    loading: false,
    error: null,
  },
  reducers: {
    vendorLogout(state) {
      state.user = null; state.vendor = null; state.accessToken = null; state.isAuthenticated = false;
      localStorage.removeItem('vendorToken'); localStorage.removeItem('vendorUser');
    },
    setVendor(state, { payload }) { state.vendor = payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(vendorLogin.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(vendorLogin.fulfilled, (state, { payload }) => {
        state.loading = false; state.user = payload.user;
        state.accessToken = payload.accessToken; state.isAuthenticated = true;
      })
      .addCase(vendorLogin.rejected, (state, { payload }) => { state.loading = false; state.error = payload; })
      .addCase(fetchVendorProfile.fulfilled, (state, { payload }) => { state.vendor = payload; });
  },
});

export const { vendorLogout, setVendor } = authSlice.actions;
export default authSlice.reducer;
