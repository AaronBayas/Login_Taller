document.addEventListener("DOMContentLoaded", () => {
  class User {}

  const userModel = new User()
  const loginView = new LoginView()
  const loginController = new LoginController(userModel, loginView)

  addKeyboardShortcuts()
  addThemeToggle()

  console.log("🚀 Sistema de Login MVC inicializado correctamente")
  console.log("📧 Usuario autorizado:")
  console.log("   - aaronbayas@gmail.com / Aaron123456")
})

// Atajos de teclado
function addKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.activeElement.tagName === "INPUT") {
      const form = document.getElementById("loginForm")
      if (form && form.style.display !== "none") {
        form.dispatchEvent(new Event("submit"))
      }
    }

    if (e.key === "Escape") {
      const emailInput = document.getElementById("email")
      const passwordInput = document.getElementById("password")
      if (emailInput && passwordInput) {
        emailInput.value = ""
        passwordInput.value = ""
        emailInput.focus()
      }
    }
  })
}

// Botón para cambiar tema
function addThemeToggle() {
  const themeToggle = document.createElement("button")
  themeToggle.innerHTML = "🌙"
  themeToggle.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary);
        color: var(--primary-foreground);
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        font-size: 20px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;
        z-index: 1000;
    `

  themeToggle.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark")
    themeToggle.innerHTML = document.documentElement.classList.contains("dark") ? "☀️" : "🌙"
  })

  document.body.appendChild(themeToggle)
}
