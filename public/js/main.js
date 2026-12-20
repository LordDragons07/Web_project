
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
        alt: "Эмблема отзыва",
        body: body.innerHTML,
        author: author.innerHTML
    },
    {
        logo: "img/logo.png",
        alt: "Эмблема отзыва",
        body: "О гильдии Arcanum нам рассказали знакомые исследователи, которые уже обращались к её мастерам. Сначала мы сомневались, смогут ли они справиться с нашей непростой задачей, но результат превзошёл ожидания. Наставник внимательно выслушал наши пожелания, подробно объяснил каждый этап работы и помог выбрать подходящее решение. Особенно порадовало, что нас регулярно держали в курсе происходящего. Теперь мы знаем, к кому обращаться, если понадобится помощь с новыми открытиями!",
        author: "Представитель исследовательской экспедиции"
    },
    {
        logo: "img/logo_2.png",
        alt: "Эмблема отзыва",
        body: "Обратились в Arcanum с просьбой восстановить старинный артефакт, который долгие годы считался утраченным. Мастера не стали обещать невозможного, а сначала внимательно изучили историю предмета и его особенности. Нам понравился именно такой подход: никакой спешки, необоснованных обещаний и случайных решений. Работа была выполнена аккуратно, а результат оказался даже лучше, чем мы предполагали. Отдельная благодарность за терпение и подробные объяснения!",
        author: "Хранитель частной коллекции"
    },
    {
        logo: "img/logo-estee.png",
        alt: "Эмблема отзыва",
        body: "Для нашего небольшого объединения было важно найти надёжных мастеров, которые смогут сопровождать нас на протяжении длительного времени. В Arcanum нам предложили удобный формат покровительства и закрепили личного наставника. Теперь все вопросы решаются гораздо проще: достаточно отправить послание, описать задачу и дождаться ответа. Особенно ценим внимательное отношение к деталям и готовность объяснять даже самые сложные вещи понятным языком. Сотрудничеством полностью довольны!",
        author: "Представитель торгового союза"
    },
    {
        logo: "img/nashagazeta_ch.png",
        alt: "Эмблема отзыва",
        body: "Наше поручение оказалось значительно сложнее, чем мы представляли изначально. Требовалось изучить несколько древних свитков, сопоставить найденные записи и восстановить последовательность давно забытых событий. Команда Arcanum подошла к делу основательно: каждый этап был согласован заранее, а наставник всегда оставался на связи. В итоге мы получили не просто ответ на свой вопрос, а целое исследование с пояснениями и дополнительными рекомендациями. Благодарим за проделанную работу!",
        author: "Участник исторического общества"
    },
    {
        logo: "img/cableman_ru.png",
        alt: "Эмблема отзыва",
        body: "Хочу отметить, насколько удобно организована работа гильдии. После первого обращения нам помогли разобраться в условиях, определили объём поручения и предложили подходящий уровень покровительства. Не пришлось самостоятельно искать разных специалистов или переживать, что о нашем деле забудут. Все договорённости соблюдались, а возникающие вопросы решались без долгого ожидания. Приятно иметь дело с командой, которая действительно ответственно относится к своим обязанностям!",
        author: "Постоянный заказчик гильдии"
    },
    {
        logo: "img/farbors_ru.jpg",
        alt: "Эмблема отзыва",
        body: "Долго не могли найти мастера, который согласился бы взяться за создание необычного защитного амулета. В Arcanum нашу идею не стали отвергать из-за её сложности. Напротив, специалисты предложили несколько вариантов исполнения, рассказали об особенностях каждого и помогли определиться с окончательным решением. Самое приятное — готовый артефакт полностью соответствовал согласованному замыслу. Спасибо за внимательность, творческий подход и качественную работу!",
        author: "Заказчик защитного артефакта"
    },
    {
        logo: "img/lpcma_rus_v4.jpg",
        alt: "Эмблема отзыва",
        body: "Отдельно хочется поблагодарить наставников Arcanum за работу с начинающими магами. Мы обратились за помощью в обучении нескольких учеников, которым требовалось укрепить базовые знания и освоить новые практики. Программа оказалась хорошо организована: материал объясняли последовательно, сложные темы разбирали подробно, а каждому ученику уделяли достаточно внимания. Ребята стали увереннее применять полученные знания и с большим интересом продолжили обучение. Обязательно продолжим сотрудничество!",
        author: "Наставник младшей гильдии"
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
