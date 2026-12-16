import { configureStore } from "@reduxjs/toolkit";
import formReducer from "./formSlice";
import { STORAGE_KEY } from "../config";

export const store = configureStore({ reducer: { form: formReducer } });

// Сохраняем введенные значения в LocalStorage
store.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().form.values));
  } catch (e) {
    // хранилище недоступно — работаем без него
  }
});
