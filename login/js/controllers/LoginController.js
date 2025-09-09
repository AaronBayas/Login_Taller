// CONTROLADOR - Maneja la lógica del login
class LoginController {
  constructor(userModel, loginView) {
    this.userModel = userModel
    this.loginView = loginView

    // Vincular eventos
    this.loginView.bindLoginSubmit(this.handleLogin.bind(this))
    this.loginView.bindLogout(this.handleLogout.bind(this))
  }

  handleLogin() {
    const { email, password } = this.loginView.getFormData()

    // Usuario autorizado (hardcodeado)
    const validEmail = "aaronbayas@gmail.com"
    const validPassword = "Aaron123456"

    this.loginView.showLoading()

    // Simulación de petición al servidor
    setTimeout(() => {
      this.loginView.hideLoading()

      if (email === validEmail && password === validPassword) {
        this.loginView.showSuccess("¡Bienvenido, acceso autorizado!")
        this.loginView.showDashboard()
      } else {
        this.loginView.showGeneralError("Credenciales incorrectas")
        this.loginView.shakeForm()
      }
    }, 1000)
  }

  handleLogout() {
    this.loginView.showLoginForm()
  }
}
