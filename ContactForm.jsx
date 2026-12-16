import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setField, submitForm } from "../store/formSlice";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.name.trim()) {
    errors.name = true;
  }
  if (!values.phone.trim()) {
    errors.phone = true;
  }
  if (!EMAIL.test(values.email)) {
    errors.email = true;
  }
  if (!values.agree) {
    errors.agree = true;
  }
  return errors;
}

export default function ContactForm() {
  const dispatch = useDispatch();
  const { values, status } = useSelector((state) => state.form);
  const [errors, setErrors] = useState({});
  const sending = status === "sending";

  function onChange(event) {
    const { name, type, checked, value } = event.target;
    dispatch(setField({ name, value: type === "checkbox" ? checked : value }));
    if (errors[name]) {
      setErrors({ ...errors, [name]: false });
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      dispatch(submitForm(values));
    }
  }

  return (
    <form className="pform" onSubmit={onSubmit} noValidate>
      <input type="text" name="name" placeholder="Ваше имя" aria-label="Ваше имя"
        className={errors.name ? "is-invalid" : ""} value={values.name} onChange={onChange} />
      <input type="tel" name="phone" placeholder="Телефон" aria-label="Телефон"
        className={errors.phone ? "is-invalid" : ""} value={values.phone} onChange={onChange} />
      <input type="email" name="email" placeholder="E-mail" aria-label="E-mail"
        className={errors.email ? "is-invalid" : ""} value={values.email} onChange={onChange} />
      <input type="text" name="_gotcha" value={values._gotcha} onChange={onChange}
        style={{ display: "none" }} tabIndex="-1" autoComplete="off" />
      <textarea name="comment" placeholder="Ваш комментарий" aria-label="Ваш комментарий"
        rows="5" value={values.comment} onChange={onChange} />

      <label className={"pform__agree" + (errors.agree ? " is-invalid" : "")}>
        <input type="checkbox" name="agree" checked={values.agree} onChange={onChange} />
        <span className="pform__box" />
        <span>Отправляя заявку, я даю согласие на <a href="#/feedback">обработку своих персональных данных.</a><em>*</em></span>
      </label>

      <button type="submit" className={"pform__submit" + (sending ? " is-sending" : "")} disabled={sending}>
        {sending ? <span className="spinner" aria-hidden="true" /> : null}
        {sending ? "Отправка…" : "Свяжитесь с нами"}
      </button>

      <p className="pform__status" role="status">
        {status === "success" && <span className="ok">Спасибо! Заявка отправлена, менеджер свяжется с вами.</span>}
        {status === "error" && <span className="err">Не удалось отправить заявку. Пожалуйста, отправьте форму еще раз.</span>}
        {Object.values(errors).some(Boolean) && <span className="err">Заполните имя, телефон, корректный e-mail и подтвердите согласие.</span>}
      </p>
    </form>
  );
}
