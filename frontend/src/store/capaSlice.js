import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchCapas = createAsyncThunk(
  'capa/fetchCapas',
  async () => {
    const res = await fetch('/api/capa');
    if (!res.ok) throw new Error('Failed to fetch CAPAs');
    return await res.json();
  }
);

export const updateCapaStatus = createAsyncThunk(
  'capa/updateStatus',
  async ({ capaId, status }) => {
    const res = await fetch(`/api/capa/${capaId}?status=${encodeURIComponent(status)}`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error('Failed to update CAPA status');
    return await res.json();
  }
);

const capaSlice = createSlice({
  name: 'capa',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCapas.pending, (state) => { state.loading = true; })
      .addCase(fetchCapas.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchCapas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(updateCapaStatus.fulfilled, (state, action) => {
        const idx = state.list.findIndex(c => c.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      });
  }
});

export default capaSlice.reducer;
