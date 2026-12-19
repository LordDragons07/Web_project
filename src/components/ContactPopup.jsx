import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useMatch, useNavigate } from "react-router-dom";
import { animate } from "../animate";
import { resetStatus } from "../store/formSlice";
import ContactForm from "./ContactForm";

const DURATION = 350;

export default function ContactPopup() {
  const open = useMatch("/feedback") !== null;
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const origin = useSelector((state) => state.form.origin);

  const [mounted, setMounted] = useState(open);
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const progress = useRef(0);

  useEffect(() => {
    if (open) {
      setMounted(true);
    }
  }, [open]);

  // Анимация открытия и закрытия на requestAnimationFrame.
  // Окно «вырастает» из точки, где находится нажатая кнопка.
  useLayoutEffect(() => {
    if (!mounted) {
      return undefined;
    }
    const overlay = overlayRef.current;
    const dialog = dialogRef.current;

    if (open && progress.current === 0) {
      const rect = dialog.getBoundingClientRect();
      const x = origin ? origin.x - rect.left : rect.width / 2;
      const y = origin ? origin.y - rect.top : rect.height / 2;
      dialog.style.transformOrigin = x + "px " + y + "px";
    }

    function apply(p) {
      progress.current = p;
      overlay.style.opacity = p;
      dialog.style.opacity = p;
      dialog.style.transform = "scale(" + (0.2 + 0.8 * p) + ")";
    }

    const from = progress.current;
    const to = open ? 1 : 0;
    const cancel = animate(
      DURATION,
      (t) => apply(from + (to - from) * t),
      () => {
        if (!open) {
          setMounted(false);
          dispatch(resetStatus());
        }
      }
    );
    return cancel;
  }, [open, mounted, origin, dispatch]);

  const close = useCallback(() => {
    // Если страница открыта сразу по адресу #/feedback, шагов назад нет.
    if (location.key === "default") {
      navigate("/", { replace: true });
    } else {
      navigate(-1);
    }
  }, [location.key, navigate]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function onKey(event) {
      if (event.key === "Escape") {
        close();
      }
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  if (!mounted) {
    return null;
  }

  return (
    <div className="popup" role="dialog" aria-modal="true" aria-label="Контактная форма">
      <div className="popup__overlay" ref={overlayRef} onClick={close} />
      <div className="popup__dialog" ref={dialogRef}>
        <button type="button" className="popup__close" onClick={close} aria-label="Закрыть">
          &times;
        </button>
        <h2>Оставить заявку на поддержку сайта</h2>
        <ContactForm />
      </div>
    </div>
  );
}
