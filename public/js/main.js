/*jslint browser, long */
(function () {
    "use strict";

    // Formcarry, форма «Web project».
    var FORM_ENDPOINT = "https://formcarry.com/s/sHYMK6mF52b";

    function byId(id) {
        return document.getElementById(id);
    }

    // ---------- Мобильное меню ----------
    function initMenu() {
        var burger = byId("burger");
        var nav = byId("nav");

        burger.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");
            burger.setAttribute("aria-expanded", String(open));
        });

        nav.addEventListener("click", function (event) {
            if (event.target.tagName === "A") {
                nav.classList.remove("is-open");
                burger.setAttribute("aria-expanded", "false");
            }
        });
    }

    // ---------- FAQ ----------
    function setFaqState(item, open) {
        var answer = item.querySelector(".faq__a");
        item.classList.toggle("faq__item--open", open);
        item.querySelector(".faq__q").setAttribute("aria-expanded", String(open));
        answer.style.maxHeight = open
            ? answer.scrollHeight + "px"
            : "0";
    }

    function initFaq() {
        var list = byId("faq-list");
        var items = list.querySelectorAll(".faq__item");

        items.forEach(function (item) {
            setFaqState(item, item.classList.contains("faq__item--open"));
        });

        list.addEventListener("click", function (event) {
            var question = event.target.closest(".faq__q");
            if (!question) {
                return;
            }
            var current = question.parentNode;
            var wasOpen = current.classList.contains("faq__item--open");
            items.forEach(function (item) {
                setFaqState(item, item === current && !wasOpen);
            });
        });
    }

    // ---------- Слайдер отзывов ----------
    function pad(n) {
        return (n < 10 ? "0" : "") + n;
    }

    function initReviews() {
        var reviews = [
            {
                logo: "img/logo_0.png",
                alt: "CIEL parfum",
                body: byId("review-body").innerHTML,
                author: byId("review-author").innerHTML
            }
        ];
        var index = 0;
        var box = document.querySelector(".review__text");

        byId("rev-total").textContent = pad(reviews.length);

        function show(next) {
            index = (next + reviews.length) % reviews.length;
            box.classList.add("is-fading");
            window.setTimeout(function () {
                var r = reviews[index];
                byId("review-logo").src = r.logo;
                byId("review-logo").alt = r.alt;
                byId("review-body").innerHTML = r.body;
                byId("review-author").innerHTML = r.author;
                byId("rev-cur").textContent = pad(index + 1);
                box.classList.remove("is-fading");
            }, 250);
        }

        byId("rev-prev").addEventListener("click", function () {
            show(index - 1);
        });
        byId("rev-next").addEventListener("click", function () {
            show(index + 1);
        });
    }

    // ---------- Форма ----------
    function initForm() {
        var form = byId("contact-form");
        var button = byId("form-submit");
        var status = byId("form-status");

        function say(text, cls) {
            status.textContent = text;
            status.className = "form__status " + (cls || "");
        }

        function validate() {
            var ok = true;
            ["name", "phone", "email"].forEach(function (name) {
                var field = form.elements[name];
                var bad = !field.value.trim() || !field.checkValidity();
                field.classList.toggle("is-invalid", bad);
                ok = ok && !bad;
            });
            if (!form.elements.agree.checked) {
                ok = false;
            }
            return ok;
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!validate()) {
                say("Заполните имя, телефон, e-mail и подтвердите согласие.", "is-err");
                return;
            }

            button.disabled = true;
            say("Отправка…");

            fetch(FORM_ENDPOINT, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: form.elements.name.value,
                    phone: form.elements.phone.value,
                    email: form.elements.email.value,
                    comment: form.elements.comment.value,
                    _gotcha: form.elements._gotcha.value
                })
            }).then(function (response) {
                return response.json();
            }).then(function (data) {
                if (data.code !== 200) {
                    throw new Error(data.message);
                }
                form.reset();
                say("Спасибо! Заявка отправлена, менеджер свяжется с вами.", "is-ok");
            }).catch(function () {
                say("Не удалось отправить заявку. Попробуйте еще раз.", "is-err");
            }).then(function () {
                button.disabled = false;
            });
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initMenu();
        initFaq();
        initReviews();
        initForm();
    });
}());
