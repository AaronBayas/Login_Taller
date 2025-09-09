// VISTA - Maneja la interfaz de usuario y la presentación
class LoginView {
  constructor() {
    this.loginForm = document.getElementById("loginForm")
    this.emailInput = document.getElementById("email")
    this.passwordInput = document.getElementById("password")
    this.loginBtn = document.getElementById("loginBtn")
    this.loginText = document.getElementById("loginText")
    this.loginSpinner = document.getElementById("loginSpinner")
    this.dashboard = document.getElementById("dashboard")
    this.logoutBtn = document.getElementById("logoutBtn")

    // Elementos de error
    this.emailError = document.getElementById("emailError")
    this.passwordError = document.getElementById("passwordError")
    this.generalError = document.getElementById("generalError")
    this.successMessage = document.getElementById("successMessage")
  }

  // Mostrar estado de carga
  showLoading() {
    this.loginBtn.disabled = true
    this.loginText.style.display = "none"
    this.loginSpinner.style.display = "inline-block"
    this.clearMessages()
  }

  // Ocultar estado de carga
  hideLoading() {
    this.loginBtn.disabled = false
    this.loginText.style.display = "inline"
    this.loginSpinner.style.display = "none"
  }

  // Mostrar error en campo específico
  showFieldError(field, message) {
    const errorElement = document.getElementById(`${field}Error`)
    if (errorElement) {
      errorElement.textContent = message
      errorElement.style.display = "block"
    }
  }

  // Mostrar error general
  showGeneralError(message) {
    if (!message.includes("Bienvenido")) {
      alert(`Error: ${message}`)
    }

    this.generalError.textContent = message
    this.generalError.style.display = "block"

    this.loginForm.classList.add("error-state")
    setTimeout(() => {
      this.loginForm.classList.remove("error-state")
    }, 3000)
  }

  // Mostrar mensaje de éxito
  showSuccess(message) {
    if (message.includes("Bienvenido")) {
      alert(`${message}`)
    }

    this.successMessage.textContent = message
    this.successMessage.style.display = "block"
  }

  // Limpiar todos los mensajes
  clearMessages() {
    this.emailError.style.display = "none"
    this.passwordError.style.display = "none"
    this.generalError.style.display = "none"
    this.successMessage.style.display = "none"
  }

  getFormData() {
    return {
      email: this.sanitizeInput(this.emailInput.value),
      password: this.passwordInput.value, // No sanitizar contraseña para preservar caracteres especiales
    }
  }

  // Limpiar formulario
  clearForm() {
    this.emailInput.value = ""
    this.passwordInput.value = ""
    this.clearMessages()
  }

  // Mostrar dashboard
  showDashboard() {
    document.querySelector(".login-container").style.display = "none"
    this.dashboard.style.display = "flex"
  }

  // Mostrar formulario de login
  showLoginForm() {
    document.querySelector(".login-container").style.display = "flex"
    this.dashboard.style.display = "none"
    this.clearForm()
  }

  // Agregar event listeners
  bindLoginSubmit(handler) {
    this.loginForm.addEventListener("submit", (e) => {
      e.preventDefault()
      handler()
    })
  }

  bindLogout(handler) {
    this.logoutBtn.addEventListener("click", handler)
  }

  // Agregar animación de shake para errores
  shakeForm() {
    this.loginForm.style.animation = "shake 0.5s ease-in-out"
    setTimeout(() => {
      this.loginForm.style.animation = ""
    }, 500)
  }

  showSessionExpired() {
    this.showGeneralError("Tu sesión ha expirado. Por favor, inicia sesión nuevamente.")
  }

  sanitizeInput(input) {
    if (typeof input !== "string") return ""
    return input.trim().substring(0, 100)
  }

  focusEmailField() {
    this.emailInput.focus()
    this.emailInput.select()
  }
}

// Agregar estilos de animación shake
const shakeStyle = document.createElement("style")
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`
document.head.appendChild(shakeStyle)
