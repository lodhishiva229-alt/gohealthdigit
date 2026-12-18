
const loginForm = document.getElementById("loginForm");

const mobileInput = document.getElementById("mobile");
const passwordInput = document.getElementById("password");

const mobileError = document.getElementById("mobileError");
const passwordError = document.getElementById("passwordError");

const formMessage = document.getElementById("formMessage");

const signInButton = document.getElementById("signInButton");

const togglePassword = document.getElementById("togglePassword");

const forgotModal = document.getElementById("forgotModal");

const resetMobile = document.getElementById("resetMobile");
const resetError = document.getElementById("resetError");
const resetMessage = document.getElementById("resetMessage");


// MOBILE NUMBER VALIDATION

function cleanDigits(input) {
    input.value = input.value
        .replace(/\D/g, "")
        .slice(0, 10);
}

mobileInput.addEventListener("input", function () {
    cleanDigits(mobileInput);
});

resetMobile.addEventListener("input", function () {
    cleanDigits(resetMobile);
});


// SHOW / HIDE PASSWORD

togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        togglePassword.textContent = "◉";

    } else {

        passwordInput.type = "password";
        togglePassword.textContent = "◎";

    }

});


// LOGIN VALIDATION

function validateLogin() {

    let valid = true;

    mobileError.textContent = "";
    passwordError.textContent = "";
    formMessage.textContent = "";

    const mobile = mobileInput.value.trim();
    const password = passwordInput.value.trim();

    if (!/^[6-9]\d{9}$/.test(mobile)) {

        mobileError.textContent =
            "Enter a valid 10-digit Indian mobile number.";

        valid = false;

    }

    if (password.length < 6) {

        passwordError.textContent =
            "Password must contain at least 6 characters.";

        valid = false;

    }

    return valid;
}


// SIGN IN BUTTON

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!validateLogin()) {
        return;
    }

    signInButton.disabled = true;
    signInButton.textContent = "Please wait...";

    // Demo login only. No real authentication.

    setTimeout(function () {

        signInButton.disabled = false;
        signInButton.textContent = "Sign In";

        formMessage.textContent =
            "Demo UI only. Connect a secure backend to sign in.";

    }, 700);

});


// FORGOT PASSWORD

document.getElementById("forgotButton")
    .addEventListener("click", function () {

        resetMobile.value = mobileInput.value;

        resetError.textContent = "";
        resetMessage.textContent = "";

        forgotModal.showModal();

    });


// CLOSE MODAL

document.getElementById("closeModal")
    .addEventListener("click", function () {

        forgotModal.close();

    });


// RESET PASSWORD FORM

document.getElementById("resetForm")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        resetError.textContent = "";
        resetMessage.textContent = "";

        const mobile = resetMobile.value.trim();

        if (!/^[6-9]\d{9}$/.test(mobile)) {

            resetError.textContent =
                "Enter a valid 10-digit Indian mobile number.";

            return;

        }

        resetMessage.textContent =
            "Demo only. Connect an OTP service to send a real reset code.";

    });


// ESCAPE KEY

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && forgotModal.open) {

        forgotModal.close();

    }

});
