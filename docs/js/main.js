
/*jslint browser, long */
(function () {
    "use strict";

    // Адрес Formcarry, на который отправляются заполненные пользователем заявки.
    var FORM_ENDPOINT = "https://formcarry.com/s/sHYMK6mF52b";

    // ---------- Вспомогательная функция ----------

    // Находит HTML-элемент по его уникальному идентификатору (id).
    // Позволяет не повторять каждый раз document.getElementById().
    function byId(id) {
        return document.getElementById(id);
    }

    // ---------- Мобильное меню ----------

    // Настраивает работу мобильного меню сайта.
    // Открывает и закрывает меню при нажатии на кнопку-бургер.
    function initMenu() {
        var burger = byId("burger");
        var nav = byId("nav");

        // При нажатии на бургер переключаем класс is-open.
        // Если класс добавлен — меню открывается, если удалён — закрывается.
        burger.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");

            // Обновляем aria-expanded, чтобы сообщить вспомогательным
            // технологиям, открыто меню или закрыто.
            burger.setAttribute("aria-expanded", String(open));
        });

        // Закрываем мобильное меню после перехода по одной из ссылок.
        nav.addEventListener("click", function (event) {
            if (event.target.tagName === "A") {
                nav.classList.remove("is-open");
                burger.setAttribute("aria-expanded", "false");
            }
        });
    }

    // ---------- FAQ (часто задаваемые вопросы) ----------

    // Устанавливает состояние одного вопроса FAQ: открытое или закрытое.
    function setFaqState(item, open) {
        var answer = item.querySelector(".faq__a");

        // Добавляем или удаляем класс, отвечающий за внешний вид открытого вопроса.
        item.classList.toggle("faq__item--open", open);

        // Обновляем состояние кнопки вопроса для доступности.
        item.querySelector(".faq__q").setAttribute("aria-expanded", String(open));

        // Плавно изменяем высоту блока с ответом.
        // При открытии используем реальную высоту содержимого,
        // при закрытии устанавливаем высоту 0.
        answer.style.maxHeight = open
            ? answer.scrollHeight + "px"
            : "0";
    }

    // Настраивает раскрывающийся список часто задаваемых вопросов.
    function initFaq() {
        var list = byId("faq-list");
        var items = list.querySelectorAll(".faq__item");

        // При загрузке страницы устанавливаем правильное состояние
        // всех вопросов с учётом уже имеющихся HTML-классов.
        items.forEach(function (item) {
            setFaqState(item, item.classList.contains("faq__item--open"));
        });

        // Обрабатываем нажатия внутри всего списка вопросов.
        list.addEventListener("click", function (event) {
            // Определяем, было ли нажатие именно на заголовок вопроса.
            var question = event.target.closest(".faq__q");

            // Если нажали не на заголовок вопроса, ничего не делаем.
            if (!question) {
                return;
            }

            var current = question.parentNode;
            var wasOpen = current.classList.contains("faq__item--open");

            // Закрываем все вопросы, кроме выбранного.
            // Если выбранный вопрос уже был открыт, он также закроется.
            items.forEach(function (item) {
                setFaqState(item, item === current && !wasOpen);
            });
        });
    }

    // ---------- Слайдер отзывов ----------

    // Преобразует число в строку из двух символов.
    // Например: 1 превращается в "01", а 12 остаётся "12".
    // Используется для отображения текущего номера и общего количества отзывов.
    function pad(n) {
        return (n < 10 ? "0" : "") + n;
    }

    // Настраивает переключение отзывов в слайдере.
    function initReviews() {
        // Массив содержит данные отзывов:
        // изображение логотипа, альтернативный текст, содержание и автора.
        var reviews = [
            {
                logo: "img/logo_0.png",
                alt: "CIEL parfum",
                body: byId("review-body").innerHTML,
                author: byId("review-author").innerHTML
            }
        ];

        // Индекс текущего отображаемого отзыва.
        var index = 0;

        // Находим блок с текстом отзыва для управления анимацией.
        var box = document.querySelector(".review__text");

        // Показываем общее количество отзывов в формате из двух цифр.
        byId("rev-total").textContent = pad(reviews.length);

        // Отображает отзыв с указанным индексом.
        function show(next) {
            // Вычисляем новый индекс.
            // Остаток от деления позволяет перейти к первому отзыву
            // после последнего и к последнему после первого.
            index = (next + reviews.length) % reviews.length;

            // Запускаем эффект постепенного исчезновения текста.
            box.classList.add("is-fading");

            // Небольшая задержка позволяет завершиться анимации исчезновения.
            window.setTimeout(function () {
                var r = reviews[index];

                // Обновляем изображение, текст и автора отзыва.
                byId("review-logo").src = r.logo;
                byId("review-logo").alt = r.alt;
                byId("review-body").innerHTML = r.body;
                byId("review-author").innerHTML = r.author;

                // Обновляем номер текущего отзыва.
                byId("rev-cur").textContent = pad(index + 1);

                // Убираем класс анимации, чтобы текст снова появился.
                box.classList.remove("is-fading");
            }, 250);
        }

        // Кнопка предыдущего отзыва.
        byId("rev-prev").addEventListener("click", function () {
            show(index - 1);
        });

        // Кнопка следующего отзыва.
        byId("rev-next").addEventListener("click", function () {
            show(index + 1);
        });
    }

    // ---------- Форма обратной связи ----------

    // Настраивает проверку и отправку формы обратной связи.
    function initForm() {
        var form = byId("contact-form");
        var button = byId("form-submit");
        var status = byId("form-status");

        // Выводит сообщение пользователю и устанавливает класс его оформления.
        // Например, is-err используется для ошибки, а is-ok — для успеха.
        function say(text, cls) {
            status.textContent = text;
            status.className = "form__status " + (cls || "");
        }

        // Проверяет правильность заполнения обязательных полей формы.
        function validate() {
            var ok = true;

            // Проверяем имя, телефон и электронную почту.
            ["name", "phone", "email"].forEach(function (name) {
                var field = form.elements[name];

                // Поле считается неправильным, если оно пустое
                // или не соответствует установленным HTML-ограничениям.
                var bad = !field.value.trim() || !field.checkValidity();

                // Добавляем или удаляем класс визуального обозначения ошибки.
                field.classList.toggle("is-invalid", bad);

                // Если хотя бы одно поле заполнено неправильно,
                // итоговая проверка будет возвращать false.
                ok = ok && !bad;
            });

            // Дополнительно проверяем, поставлена ли галочка согласия.
            if (!form.elements.agree.checked) {
                ok = false;
            }

            return ok;
        }

        // Обрабатываем отправку формы.
        form.addEventListener("submit", function (event) {
            // Отменяем стандартную отправку формы,
            // чтобы страница не перезагружалась.
            event.preventDefault();

            // Если проверка не пройдена, показываем сообщение об ошибке
            // и прекращаем выполнение обработчика.
            if (!validate()) {
                say("Заполните имя, телефон, e-mail и подтвердите согласие.", "is-err");
                return;
            }

            // Блокируем кнопку, чтобы пользователь не отправил
            // несколько одинаковых заявок одновременно.
            button.disabled = true;

            // Показываем сообщение о начале отправки.
            say("Отправка…");

            // Отправляем данные на сервер Formcarry с помощью fetch().
            fetch(FORM_ENDPOINT, {
                method: "POST",

                // Указываем, что отправляем и ожидаем данные в формате JSON.
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },

                // Преобразуем значения полей формы в JSON-строку.
                body: JSON.stringify({
                    name: form.elements.name.value,
                    phone: form.elements.phone.value,
                    email: form.elements.email.value,
                    comment: form.elements.comment.value,

                    // Скрытое поле для защиты от автоматического заполнения
                    // формы ботами (honeypot).
                    _gotcha: form.elements._gotcha.value
                })
            }).then(function (response) {
                // Преобразуем полученный ответ сервера из JSON в объект JavaScript.
                return response.json();
            }).then(function (data) {
                // Проверяем код ответа Formcarry.
                // Если код отличается от 200, считаем отправку неуспешной.
                if (data.code !== 200) {
                    throw new Error(data.message);
                }

                // Если отправка прошла успешно, очищаем поля формы
                // и показываем сообщение об успешной отправке.
                form.reset();
                say("Спасибо! Заявка отправлена, менеджер свяжется с вами.", "is-ok");
            }).catch(function () {
                // Обрабатываем ошибки отправки или получения ответа от сервера.
                say("Не удалось отправить заявку. Попробуйте еще раз.", "is-err");
            }).then(function () {
                // В любом случае снова разрешаем нажимать кнопку отправки.
                button.disabled = false;
            });
        });
    }

    // ---------- Запуск всех функций после загрузки HTML ----------

    // Ждём полной загрузки структуры HTML-документа.
    // После этого запускаем настройку всех интерактивных элементов сайта.
    document.addEventListener("DOMContentLoaded", function () {
        initMenu();     // Инициализация мобильного меню.
        initFaq();      // Инициализация блока часто задаваемых вопросов.
        initReviews();  // Инициализация слайдера отзывов.
        initForm();     // Инициализация формы обратной связи.
    });
}());
