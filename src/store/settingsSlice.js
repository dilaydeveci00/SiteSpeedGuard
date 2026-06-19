import { createSlice } from "@reduxjs/toolkit";
import { DEFAULT_REFERENCE_DISTANCE_M } from "../constants/map";

const initialState = {
  language: "tr",
  referenceDistanceMeters: DEFAULT_REFERENCE_DISTANCE_M,
  hasSeenWelcome: false,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setReferenceDistance: (state, action) => {
      state.referenceDistanceMeters = action.payload;
    },
    setHasSeenWelcome: (state, action) => {
      state.hasSeenWelcome = action.payload;
    },
  },
});

export const { setLanguage, setReferenceDistance, setHasSeenWelcome } =
  settingsSlice.actions;
export default settingsSlice.reducer;
