import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchComplaints = createAsyncThunk(
  'complaints/fetchComplaints',
  async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.risk) params.append('risk', filters.risk);
    if (filters.status) params.append('status', filters.status);

    const res = await fetch(`/api/complaints?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch complaints');
    return await res.json();
  }
);

export const fetchComplaintDetail = createAsyncThunk(
  'complaints/fetchComplaintDetail',
  async (id) => {
    const res = await fetch(`/api/complaints/${id}`);
    if (!res.ok) throw new Error('Failed to fetch complaint detail');
    return await res.json();
  }
);

export const extractFromChat = createAsyncThunk(
  'complaints/extractFromChat',
  async (chatMessage) => {
    const res = await fetch('/api/complaints/extract-from-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_message: chatMessage }),
    });
    if (!res.ok) throw new Error('Failed to extract complaint from chat');
    return await res.json();
  }
);

export const checkDraftComplaint = createAsyncThunk(
  'complaints/checkDraft',
  async (draftData) => {
    const res = await fetch('/api/complaints/draft-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draftData),
    });
    if (!res.ok) throw new Error('Failed to analyze draft complaint');
    return await res.json();
  }
);

export const createComplaint = createAsyncThunk(
  'complaints/createComplaint',
  async (complaintData) => {
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(complaintData),
    });
    if (!res.ok) throw new Error('Failed to submit complaint');
    return await res.json();
  }
);

export const runInvestigation = createAsyncThunk(
  'complaints/runInvestigation',
  async (id) => {
    const res = await fetch(`/api/complaints/${id}/investigate`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to execute investigation agent');
    return await res.json();
  }
);

export const generateCapa = createAsyncThunk(
  'complaints/generateCapa',
  async (id) => {
    const res = await fetch(`/api/complaints/${id}/generate-capa`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to generate CAPA recommendation');
    return await res.json();
  }
);

const complaintsSlice = createSlice({
  name: 'complaints',
  initialState: {
    list: [],
    activeComplaint: null,
    draftCheck: null,
    loading: false,
    draftLoading: false,
    chatExtracting: false,
    agentRunning: false,
    error: null,
    filters: {
      search: '',
      category: '',
      risk: '',
      status: ''
    }
  },
  reducers: {
    setFilter: (state, action) => {
      state.filters[action.payload.key] = action.payload.value;
    },
    clearDraftCheck: (state) => {
      state.draftCheck = null;
    },
    setActiveComplaint: (state, action) => {
      state.activeComplaint = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComplaints.pending, (state) => { state.loading = true; })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchComplaintDetail.pending, (state) => { state.loading = true; })
      .addCase(fetchComplaintDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.activeComplaint = action.payload;
      })
      .addCase(extractFromChat.pending, (state) => { state.chatExtracting = true; })
      .addCase(extractFromChat.fulfilled, (state) => { state.chatExtracting = false; })
      .addCase(extractFromChat.rejected, (state) => { state.chatExtracting = false; })
      .addCase(checkDraftComplaint.pending, (state) => { state.draftLoading = true; })
      .addCase(checkDraftComplaint.fulfilled, (state, action) => {
        state.draftLoading = false;
        state.draftCheck = action.payload;
      })
      .addCase(checkDraftComplaint.rejected, (state) => { state.draftLoading = false; })
      .addCase(createComplaint.pending, (state) => { state.loading = true; })
      .addCase(createComplaint.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
        state.activeComplaint = action.payload;
      })
      .addCase(runInvestigation.pending, (state) => { state.agentRunning = true; })
      .addCase(runInvestigation.fulfilled, (state, action) => {
        state.agentRunning = false;
        state.activeComplaint = action.payload;
      })
      .addCase(runInvestigation.rejected, (state) => { state.agentRunning = false; })
      .addCase(generateCapa.pending, (state) => { state.agentRunning = true; })
      .addCase(generateCapa.fulfilled, (state, action) => {
        state.agentRunning = false;
        if (state.activeComplaint) {
          if (!state.activeComplaint.capas) state.activeComplaint.capas = [];
          state.activeComplaint.capas.push(action.payload);
          state.activeComplaint.status = "CAPA Pending";
        }
      })
      .addCase(generateCapa.rejected, (state) => { state.agentRunning = false; });
  }
});

export const { setFilter, clearDraftCheck, setActiveComplaint } = complaintsSlice.actions;
export default complaintsSlice.reducer;
