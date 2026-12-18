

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
        answer.style.maxHeight = open ? answer.scrollHeight + "px" : "0";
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
        var body = byId("review-body");
        var author = byId("review-author");

        var reviews = [
            {
                logo: "img/logo_0.png",
                alt: "CIEL parfum",
                body: body.innerHTML,
                author: author.innerHTML
            },
            {
                logo: "img/logo.png",
                alt: "Personal Writer",
                body: "Порекомендовали эту команду знакомые — остались очень довольны качеством работы и результатом.",
                author: "Отзыв клиента"
            },
            {
                logo: "img/logo_2.png",
                alt: "Serebro.Ag",
                body: "Очень хорошее качество работы, все задачи выполняются быстро и с вниманием к деталям.",
                author: "Отзыв клиента"
            },
            {
                logo: "img/logo-estee.png",
                alt: "Estee",
                body: "Спасибо за профессиональный подход, оперативную помощь и постоянную обратную связь!",
                author: "Отзыв клиента"
            },
            {
                logo: "img/nashagazeta_ch.png",
                alt: "Наша Газета",
                body: "Сотрудничеством довольны: специалисты всегда на связи и готовы помочь с любыми вопросами.",
                author: "Отзыв клиента"
            },
            {
                logo: "img/cableman_ru.png",
                alt: "Кабельщик",
                body: "Все работы выполнены качественно и в оговорённые сроки, обязательно обратимся ещё.",
                author: "Отзыв клиента"
            },
            {
                logo: "img/farbors_ru.jpg",
                alt: "Фарборс",
                body: "Понравилось работать с командой: быстро разобрались в проблеме и предложили хорошее решение.",
                author: "Отзыв клиента"
            },
            {
                logo: "img/lpcma_rus_v4.jpg",
                alt: "Лаборатория физико-химических методов анализа",
                body: "Отличный сервис и внимательное отношение к пожеланиям — результатом полностью довольны!",
                author: "Отзыв клиента"
            }
        ];

        var index = 0;
        var box = document.querySelector(".review__text");
        var logo = byId("review-logo");
        var current = byId("rev-cur");
        var total = byId("rev-total");
        var timer = null;

        total.textContent = pad(reviews.length);

        function show(next) {
            index = (next + reviews.length) % reviews.length;

            box.classList.add("is-fading");

            window.clearTimeout(timer);

            timer = window.setTimeout(function () {
                var review = reviews[index];

                logo.src = review.logo;
                logo.alt = review.alt;
                body.innerHTML = review.body;
                author.innerHTML = review.author;

                current.textContent = pad(index + 1);

                box.classList.remove("is-fading");
            }, 250);
        }

        byId("rev-prev").addEventListener("click", function () {
            show(index - 1);
        });

        byId("rev-next").addEventListener("click", function () {
            show(index + 1);
        });

        show(0);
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
            })
                .then(function (response) {
                    return response.json();
                })
                .then(function (data) {
                    if (data.code !== 200) {
                        throw new Error(data.message);
                    }

                    form.reset();
                    say("Спасибо! Заявка отправлена, менеджер свяжется с вами.", "is-ok");
                })
                .catch(function () {
                    say("Не удалось отправить заявку. Попробуйте еще раз.", "is-err");
                })
                .then(function () {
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
