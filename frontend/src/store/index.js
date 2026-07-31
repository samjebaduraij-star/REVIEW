import { configureStore } from '@reduxjs/toolkit';
import complaintsReducer from './complaintsSlice';
import capaReducer from './capaSlice';
import analyticsReducer from './analyticsSlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    complaints: complaintsReducer,
    capa: capaReducer,
    analytics: analyticsReducer,
    settings: settingsReducer
  }
});
