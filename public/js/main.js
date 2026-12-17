/*jslint browser, long */
(function () {
    "use strict";

    // Адрес сервиса Formcarry, который принимает заявки с формы «Web project».
    // Сервис сам пересылает данные владельцу сайта (например, на почту).
    var FORM_ENDPOINT = "https://formcarry.com/s/sHYMK6mF52b";

    // Короткая обёртка над document.getElementById, чтобы не писать длинно.
    function byId(id) {
        return document.getElementById(id);
    }

    // ---------- Мобильное меню ----------

    // Включает работу «бургер»-кнопки: по клику меню открывается/закрывается,
    // а после выбора пункта меню автоматически сворачивается.
    function initMenu() {
        var burger = byId("burger");
        var nav = byId("nav");

        // Клик по бургеру: переключаем класс is-open (его стили показывают меню)
        // и обновляем aria-expanded, чтобы состояние понимали скринридеры.
        burger.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");
            burger.setAttribute("aria-expanded", String(open));
        });

        // Делегирование событий: один обработчик на всё меню.
        // Если кликнули по ссылке (якорю), закрываем меню.
        nav.addEventListener("click", function (event) {
            if (event.target.tagName === "A") {
                nav.classList.remove("is-open");
                burger.setAttribute("aria-expanded", "false");
            }
        });
    }

    // ---------- FAQ ----------

    // Открывает или закрывает один элемент FAQ (аккордеона).
    // item — блок вопрос+ответ, open — true (открыть) или false (закрыть).
    function setFaqState(item, open) {
        var answer = item.querySelector(".faq__a");
        // Модификатор класса нужен для стилей (например, поворот стрелки).
        item.classList.toggle("faq__item--open", open);
        // Доступность: сообщаем вспомогательным технологиям о состоянии.
        item.querySelector(".faq__q").setAttribute("aria-expanded", String(open));
        // Плавная анимация: высота ответа задаётся в пикселях по реальному
        // размеру содержимого (scrollHeight); у закрытого — 0.
        answer.style.maxHeight = open
            ? answer.scrollHeight + "px"
            : "0";
    }

    // Инициализация аккордеона: действует правило «открыт только один пункт».
    function initFaq() {
        var list = byId("faq-list");
        var items = list.querySelectorAll(".faq__item");

        // Начальная расстановка: пункты, помеченные в HTML как открытые,
        // получают правильную высоту, остальные сворачиваются.
        items.forEach(function (item) {
            setFaqState(item, item.classList.contains("faq__item--open"));
        });

        // Один обработчик на весь список (делегирование событий).
        list.addEventListener("click", function (event) {
            var question = event.target.closest(".faq__q");
            if (!question) {
                return; // клик был не по заголовку вопроса
            }
            var current = question.parentNode;
            var wasOpen = current.classList.contains("faq__item--open");
            // Проходим по всем пунктам: текущий переключаем (открыт → закрыт и
            // наоборот), все остальные закрываем.
            items.forEach(function (item) {
                setFaqState(item, item === current && !wasOpen);
            });
        });
    }

    // ---------- Слайдер отзывов ----------

    // Добавляет ведущий ноль к числу меньше 10: 1 → "01" (для счётчика слайдов).
    function pad(n) {
        return (n < 10 ? "0" : "") + n;
    }

    // Слайдер отзывов: стрелки «назад/вперёд», счётчик «01 / 05»
    // и плавное затухание текста при смене отзыва.
    function initReviews() {
        // Массив отзывов. Первый отзыв берётся из готовой разметки страницы,
        // остальные можно добавлять сюда же в том же формате.
        var reviews = [
            {
                logo: "img/logo_0.png",
                alt: "CIEL parfum",
                body: byId("review-body").innerHTML,
                author: byId("review-author").innerHTML
            }
        ];
        var index = 0; // номер текущего отзыва
        var box = document.querySelector(".review__text");

        // Выводим общее количество отзывов в счётчике.
        byId("rev-total").textContent = pad(reviews.length);

        // Показывает отзыв с номером next.
        function show(next) {
            // Зацикливание: после последнего идёт первый, перед первым — последний.
            index = (next + reviews.length) % reviews.length;
            // Запускаем CSS-анимацию затухания...
            box.classList.add("is-fading");
            // ...и через 250 мс (пока текст невидим) подменяем содержимое
            // и возвращаем видимость.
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

        // Кнопки листания.
        byId("rev-prev").addEventListener("click", function () {
            show(index - 1);
        });
        byId("rev-next").addEventListener("click", function () {
            show(index + 1);
        });
    }

    // ---------- Форма ----------

    // Форма обратной связи: проверка полей на клиенте и отправка
    // данных в Formcarry без перезагрузки страницы (через fetch).
    function initForm() {
        var form = byId("contact-form");
        var button = byId("form-submit");
        var status = byId("form-status");

        // Выводит сообщение пользователю под формой.
        // cls — необязательный CSS-класс: "is-ok" (успех) или "is-err" (ошибка).
        function say(text, cls) {
            status.textContent = text;
            status.className = "form__status " + (cls || "");
        }

        // Проверяет обязательные поля. Возвращает true, если всё заполнено верно.
        function validate() {
            var ok = true;
            ["name", "phone", "email"].forEach(function (name) {
                var field = form.elements[name];
                // Поле неверное, если оно пустое или не проходит встроенную
                // HTML-проверку (например, формат e-mail).
                var bad = !field.value.trim() || !field.checkValidity();
                // Подсвечиваем некорректные поля (стили для .is-invalid).
                field.classList.toggle("is-invalid", bad);
                ok = ok && !bad;
            });
            // Без согласия на обработку данных отправлять нельзя.
            if (!form.elements.agree.checked) {
                ok = false;
            }
            return ok;
        }

        form.addEventListener("submit", function (event) {
            // Отменяем стандартную отправку формы (с перезагрузкой страницы).
            event.preventDefault();
            if (!validate()) {
                say("Заполните имя, телефон, e-mail и подтвердите согласие.", "is-err");
                return;
            }

            // Блокируем кнопку, чтобы заявку не отправили дважды.
            button.disabled = true;
            say("Отправка…");

            // Отправляем данные на сервер в формате JSON.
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
                    // Скрытое поле-«ловушка» для спам-ботов: люди его не
                    // заполняют, а боты — часто да. Formcarry отсеивает такие заявки.
                    _gotcha: form.elements._gotcha.value
                })
            }).then(function (response) {
                return response.json();
            }).then(function (data) {
                // Formcarry возвращает в теле ответа code: 200 при успехе.
                // Иначе считаем это ошибкой — она попадёт в catch ниже.
                if (data.code !== 200) {
                    throw new Error(data.message);
                }
                form.reset(); // очищаем форму
                say("Спасибо! Заявка отправлена, менеджер свяжется с вами.", "is-ok");
            }).catch(function () {
                // Сюда попадаем при сетевой ошибке или отказе сервиса.
                say("Не удалось отправить заявку. Попробуйте еще раз.", "is-err");
            }).then(function () {
                // Выполняется в любом случае (аналог finally): разблокируем кнопку.
                button.disabled = false;
            });
        });
    }

    // Запускаем все модули, когда HTML-страница полностью загружена
    // и все нужные элементы уже существуют в DOM.
    document.addEventListener("DOMContentLoaded", function () {
        initMenu();
        initFaq();
        initReviews();
        initForm();
    });
}());
