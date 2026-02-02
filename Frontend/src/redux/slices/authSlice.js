import { createSlice } from "@reduxjs/toolkit";

const token = localStorage.getItem("token");
const initialState = {
  isAuthenticated: !!token,
  user: null,
  token,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    //Set loading state during api calls (login,register,fetch user)
    setLoading(state, action) {
      state.isLoading = action.payload;
      state.error = null;
    },

    setUser: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;

      if (action.payload.token) {
        localStorage.setItem("token", action.payload.token);
      }
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem("token");
    },
    updateFavourites: (state, action) => {
      if (state.user) {
        state.user.favourites = action.payload;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});
export const {
  setUser,
  setError,
  logout,
  setLoading,
  updateFavourites,
  clearError,
} = authSlice.actions;
export default authSlice.reducer;
