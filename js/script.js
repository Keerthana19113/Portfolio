/* Task 2: Light/Dark Theme Toggle & Task 1 Accessible Contact Form Validation */

(function () {
    const THEME_KEY = "portfolio-theme";
    const root = document.documentElement;

    function getSavedTheme() {
        try {
            return localStorage.getItem(THEME_KEY);
        } catch (err) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (err) {
            /* Ignore storage errors in restricted environments */
        }
    }

    function getInitialTheme() {
        const saved = getSavedTheme();
        if (saved === "light" || saved === "dark") {
            return saved;
        }
        if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
            return "dark";
        }
        return "light";
    }

    function applyTheme(theme, button) {
        root.setAttribute("data-theme", theme);
        if (!button) {
            return;
        }
        const isDark = theme === "dark";
        button.innerHTML = isDark
            ? '<span aria-hidden="true">&#9728;&#65039;</span> Light Mode'
            : '<span aria-hidden="true">&#127769;</span> Dark Mode';
        button.setAttribute(
            "aria-label",
            isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
        );
    }

    function initThemeToggle() {
        const nav = document.querySelector("nav");
        const initialTheme = getInitialTheme();

        if (!nav) {
            applyTheme(initialTheme, null);
            return;
        }

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.id = "theme-toggle";
        toggleButton.className = "theme-toggle";

        applyTheme(initialTheme, toggleButton);

        toggleButton.addEventListener("click", function () {
            const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
            const next = current === "dark" ? "light" : "dark";
            applyTheme(next, toggleButton);
            saveTheme(next);
        });

        nav.appendChild(toggleButton);
    }

    function initContactForm() {
        const form = document.getElementById("contact-form");
        const status = document.getElementById("form-status");

        if (!form || !status) {
            return;
        }

        const fields = [
            {
                input: document.getElementById("fullname"),
                error: document.getElementById("fullname-error"),
                emptyMsg: "Please enter your full name."
            },
            {
                input: document.getElementById("email"),
                error: document.getElementById("email-error"),
                emptyMsg: "Please enter your email address.",
                invalidMsg: "Please enter a valid email address (for example, name@example.com)."
            },
            {
                input: document.getElementById("subject"),
                error: document.getElementById("subject-error"),
                emptyMsg: "Please enter a subject."
            },
            {
                input: document.getElementById("message"),
                error: document.getElementById("message-error"),
                emptyMsg: "Please enter your message."
            }
        ];

        // Enable progressive-enhancement accessible validation when JS is active
        form.setAttribute("novalidate", "");

        function validateField(field) {
            const value = field.input.value.trim();
            let message = "";

            if (!value) {
                message = field.emptyMsg;
            } else if (field.input.type === "email" && !field.input.validity.valid) {
                message = field.invalidMsg;
            }

            if (message) {
                field.input.setAttribute("aria-invalid", "true");
                field.error.textContent = message;
                return false;
            }

            field.input.removeAttribute("aria-invalid");
            field.error.textContent = "";
            return true;
        }

        fields.forEach(function (field) {
            field.input.addEventListener("input", function () {
                if (field.input.hasAttribute("aria-invalid")) {
                    validateField(field);
                }
            });
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            let firstInvalid = null;

            fields.forEach(function (field) {
                const isValid = validateField(field);
                if (!isValid && !firstInvalid) {
                    firstInvalid = field.input;
                }
            });

            if (firstInvalid) {
                status.className = "status-error";
                status.textContent = "Please correct the errors highlighted in the form before submitting.";
                firstInvalid.focus();
                return;
            }

            status.className = "status-success";
            status.textContent = "Submitted successfully!";
            form.reset();
            fields.forEach(function (field) {
                field.input.removeAttribute("aria-invalid");
                field.error.textContent = "";
            });
        });
    }

    initThemeToggle();
    initContactForm();
})();
