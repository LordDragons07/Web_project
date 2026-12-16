import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { FORM_ENDPOINT, STORAGE_KEY } from "../config";

const empty = { name: "", phone: "", email: "", comment: "", agree: false, _gotcha: "" };

function loadValues() {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch (e) {
    return empty;
  }
}

export const submitForm = createAsyncThunk(
  "form/submit",
  async (values, { rejectWithValue }) => {
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          phone: values.phone,
          email: values.email,
          comment: values.comment,
          _gotcha: values._gotcha
        })
      });
      const data = await response.json();
      if (data.code !== 200) {
        throw new Error(data.message || "HTTP " + response.status);
      }
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

const formSlice = createSlice({
  name: "form",
  initialState: {
    values: loadValues(),
    status: "idle", // idle | sending | success | error
    origin: null // координаты кнопки, с которой открыт попап
  },
  reducers: {
    setField(state, { payload }) {
      state.values[payload.name] = payload.value;
      if (state.status !== "sending") {
        state.status = "idle";
      }
    },
    setOrigin(state, { payload }) {
      state.origin = payload;
    },
    resetStatus(state) {
      state.status = "idle";
    }
  },
  extraReducers(builder) {
    builder
      .addCase(submitForm.pending, (state) => {
        state.status = "sending";
      })
      .addCase(submitForm.fulfilled, (state) => {
        state.status = "success";
        state.values = empty;
      })
      .addCase(submitForm.rejected, (state) => {
        state.status = "error";
      });
  }
});

export const { setField, setOrigin, resetStatus } = formSlice.actions;
export default formSlice.reducer;
