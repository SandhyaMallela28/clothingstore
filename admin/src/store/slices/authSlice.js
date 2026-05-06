import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const adminLogin = createAsyncThunk('auth/adminLogin', async (creds, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', creds);
    const { accessToken, user } = res.data.data;
    if (!['admin', 'super_admin', 'support', 'manager'].includes(user.role)) {
      return rejectWithValue('Access denied. Admin only.');
    }
    localStorage.setItem('adminToken', accessToken);
    localStorage.setItem('adminUser', JSON.stringify(user));
    return { accessToken, user };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: JSON.parse(localStorage.getItem('adminUser') || 'null'),
    accessToken: localStorage.getItem('adminToken') || null,
    isAuthenticated: !!localStorage.getItem('adminToken'),
    loading: false,
    error: null,
  },
  reducers: {
    adminLogout(state) {
      state.user = null; state.accessToken = null; state.isAuthenticated = false;
      localStorage.removeItem('adminToken'); localStorage.removeItem('adminUser');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(adminLogin.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(adminLogin.fulfilled, (state, { payload }) => {
        state.loading = false; state.user = payload.user;
        state.accessToken = payload.accessToken; state.isAuthenticated = true;
      })
      .addCase(adminLogin.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });
  },
});

export const { adminLogout } = authSlice.actions;
export default authSlice.reducer;
