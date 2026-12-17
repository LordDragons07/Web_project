import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ContactPopup from "./components/ContactPopup";
import { setOrigin } from "./store/formSlice";

// Кнопки «Свяжитесь с нами!» находятся в статической разметке страницы.
// Ловим клики на них, запоминаем положение кнопки и меняем URL на /feedback.
export default function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    function onClick(event) {
      const button = event.target.closest(".js-open-form");
      if (!button) {
        return;
      }
      const rect = button.getBoundingClientRect();
      dispatch(setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }));
      navigate("/feedback");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [dispatch, navigate]);

  return <ContactPopup />;
}
