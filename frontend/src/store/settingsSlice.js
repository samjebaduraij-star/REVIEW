import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async () => {
    const res = await fetch('/api/settings');
    if (!res.ok) throw new Error('Failed to fetch settings');
    return await res.json();
  }
);

export const updateSettings = createAsyncThunk(
  'settings/updateSettings',
  async (settingsData) => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsData)
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return await res.json();
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    config: null,
    loading: false,
    theme: 'dark', // 'dark' or 'light'
    error: null
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.config = action.payload;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.config = action.payload;
      });
  }
});

export const { toggleTheme } = settingsSlice.actions;
export default settingsSlice.reducer;
