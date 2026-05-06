import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: localStorage.getItem('theme') || 'light',
    sidebarOpen: false,
    cartOpen: false,
    searchOpen: false,
    mobileMenuOpen: false,
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
      document.documentElement.classList.toggle('dark', state.theme === 'dark');
    },
    setTheme(state, action) {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
      document.documentElement.classList.toggle('dark', action.payload === 'dark');
    },
    toggleCart(state) { state.cartOpen = !state.cartOpen; },
    toggleSearch(state) { state.searchOpen = !state.searchOpen; },
    toggleMobileMenu(state) { state.mobileMenuOpen = !state.mobileMenuOpen; },
    closeMobileMenu(state) { state.mobileMenuOpen = false; },
  },
});

export const { toggleTheme, setTheme, toggleCart, toggleSearch, toggleMobileMenu, closeMobileMenu } = uiSlice.actions;
export default uiSlice.reducer;
