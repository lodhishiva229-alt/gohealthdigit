
const loginForm = document.getElementById("loginForm");

const mobile = document.getElementById("mobile");
const password = document.getElementById("password");

const mobileError = document.getElementById("mobileError");
const passwordError = document.getElementById("passwordError");
const loginMessage = document.getElementById("loginMessage");

// MOBILE NUMBER VALIDATION

mobile.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
});

// SHOW / HIDE PASSWORD

document.getElementById("showPassword")
.addEventListener("click", function () {

    if (password.type === "password") {
        password.type = "text";
        this.textContent = "Hide";
    } else {
        password.type = "password";
        this.textContent = "Show";
    }

});

// LOGIN VALIDATION

loginForm.addEventListener("submit", function (e) {

    e.preventDefault();

    mobileError.textContent = "";
    passwordError.textContent = "";
    loginMessage.textContent = "";

    let valid = true;

    if (!/^[6-9]\d{9}$/.test(mobile.value)) {

        mobileError.textContent =
            "Enter valid 10 digit mobile number";

        valid = false;
    }

    if (password.value.length < 6) {

        passwordError.textContent =
            "Password must contain at least 6 characters";

        valid = false;
    }

    if (!valid) return;

    loginMessage.textContent =
        "Login form validated. Backend authentication is required.";

});

// FORGOT PASSWORD

document.getElementById("forgotPassword")
.addEventListener("click", function () {

    loginMessage.textContent =
        "Password reset requires OTP verification through a secure backend.";

});
