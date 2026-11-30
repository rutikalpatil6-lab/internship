// MOBILE NAVIGATION

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuBtn.addEventListener("click", () => {

    navLinks.classList.toggle("active");

    menuBtn.textContent = navLinks.classList.contains("active")
        ? "✕"
        : "☰";

});


// CLOSE MOBILE MENU AFTER CLICKING LINK

document.querySelectorAll(".nav-links a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("active");
        menuBtn.textContent = "☰";

    });

});


// DARK / LIGHT THEME

const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeToggle.textContent = "☾";
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-theme");

    const isLight = document.body.classList.contains("light-theme");

    themeToggle.textContent = isLight ? "☾" : "☀";

    localStorage.setItem(
        "portfolio-theme",
        isLight ? "light" : "dark"
    );

});


// PROJECT MODAL

const projectButtons = document.querySelectorAll(".project-btn");

const projectModal = document.getElementById("projectModal");

const modalTitle = document.getElementById("modalTitle");

const modalDescription = document.getElementById("modalDescription");

const closeModal = document.getElementById("closeModal");


projectButtons.forEach(button => {

    button.addEventListener("click", () => {

        modalTitle.textContent = button.dataset.title;

        modalDescription.textContent = button.dataset.description;

        projectModal.classList.add("active");

    });

});


closeModal.addEventListener("click", () => {

    projectModal.classList.remove("active");

});


projectModal.addEventListener("click", (event) => {

    if (event.target === projectModal) {
        projectModal.classList.remove("active");
    }

});


document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        projectModal.classList.remove("active");
    }

});


// CONTACT FORM

const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    const email = document.getElementById("email").value.trim();

    const subject = document.getElementById("subject").value.trim();

    const message = document.getElementById("message").value.trim();

    if (!name || !email || !subject || !message) {

        alert("Please fill all fields.");

        return;

    }

    const recipient = "surajrakshe3@gmail.com";

    const mailSubject = encodeURIComponent(subject);

    const mailBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
    );

    window.location.href =
        `mailto:${recipient}?subject=${mailSubject}&body=${mailBody}`;

});