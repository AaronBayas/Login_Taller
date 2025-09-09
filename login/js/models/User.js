// MODELO - Maneja los datos y la lógica de negocio
class User {
  constructor() {
    this.users = [
      {
        email: "aaronbayas@gmail.com",
        password: this.hashPassword("Aaron123456"),
        name: "Aaron Bayas",
        failedAttempts: 0,
        lockedUntil: null,
      },
    ]
    this.currentUser = null
    this.sessionTimeout = 30 * 60 * 1000 // 30 minutos
    this.maxFailedAttempts = 5
    this.lockoutDuration = 15 * 60 * 1000 // 15 minutos
    this.rateLimitAttempts = new Map()
  }

  hashPassword(password) {
    // Simulación de hash - en producción usar bcrypt o similar
    let hash = 0
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convertir a 32bit integer
    }
    return hash.toString()
  }

  checkRateLimit(ip = "default") {
    const now = Date.now()
    const attempts = this.rateLimitAttempts.get(ip) || []

    // Limpiar intentos antiguos (últimos 15 minutos)
    const recentAttempts = attempts.filter((time) => now - time < 15 * 60 * 1000)

    if (recentAttempts.length >= 10) {
      throw new Error("Demasiados intentos. Intenta nuevamente en 15 minutos.")
    }

    recentAttempts.push(now)
    this.rateLimitAttempts.set(ip, recentAttempts)
  }

  async authenticate(email, password, ip = "default") {
    return new Promise((resolve, reject) => {
      try {
        // Verificar rate limiting
        this.checkRateLimit(ip)

        // Sanitizar email
        email = this.sanitizeInput(email)

        // Buscar usuario
        const user = this.users.find((u) => u.email === email)

        if (!user) {
          this.logSecurityEvent("LOGIN_FAILED", { email, reason: "USER_NOT_FOUND", ip })
          reject(new Error("Usuario incorrecto. Verifica tu correo electrónico."))
          return
        }

        // Verificar si la cuenta está bloqueada
        if (user.lockedUntil && Date.now() < user.lockedUntil) {
          const remainingTime = Math.ceil((user.lockedUntil - Date.now()) / 60000)
          this.logSecurityEvent("LOGIN_BLOCKED", { email, remainingTime, ip })
          reject(new Error(`Cuenta bloqueada. Intenta en ${remainingTime} minutos.`))
          return
        }

        // Simular delay de API con tiempo variable para prevenir timing attacks
        const delay = 1000 + Math.random() * 1000

        setTimeout(() => {
          const hashedPassword = this.hashPassword(password)

          if (hashedPassword === user.password) {
            // Login exitoso - resetear intentos fallidos
            user.failedAttempts = 0
            user.lockedUntil = null

            this.currentUser = {
              ...user,
              loginTime: Date.now(),
              sessionExpires: Date.now() + this.sessionTimeout,
            }
            delete this.currentUser.password
            delete this.currentUser.failedAttempts
            delete this.currentUser.lockedUntil

            this.logSecurityEvent("LOGIN_SUCCESS", { email, ip })
            resolve(this.currentUser)
          } else {
            // Login fallido - incrementar intentos
            user.failedAttempts++

            if (user.failedAttempts >= this.maxFailedAttempts) {
              user.lockedUntil = Date.now() + this.lockoutDuration
              this.logSecurityEvent("ACCOUNT_LOCKED", { email, attempts: user.failedAttempts, ip })
              reject(
                new Error(`Cuenta bloqueada por ${this.maxFailedAttempts} intentos fallidos. Intenta en 15 minutos.`),
              )
            } else {
              const remainingAttempts = this.maxFailedAttempts - user.failedAttempts
              this.logSecurityEvent("LOGIN_FAILED", {
                email,
                attempts: user.failedAttempts,
                remaining: remainingAttempts,
                ip,
              })
              reject(new Error(`Contraseña incorrecta. ${remainingAttempts} intentos restantes.`))
            }
          }
        }, delay)
      } catch (error) {
        reject(error)
      }
    })
  }

  sanitizeInput(input) {
    if (typeof input !== "string") return ""
    return input
      .trim()
      .replace(/[<>"'&]/g, "") // Remover caracteres peligrosos
      .substring(0, 100) // Limitar longitud
  }

  logSecurityEvent(event, data) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      data,
      userAgent: navigator.userAgent || "Unknown",
    }

    // En producción, enviar a servidor de logs
    console.warn("[SECURITY LOG]", logEntry)

    // Almacenar en localStorage para demo (en producción usar servidor)
    const logs = JSON.parse(localStorage.getItem("securityLogs") || "[]")
    logs.push(logEntry)
    // Mantener solo los últimos 100 logs
    if (logs.length > 100) logs.shift()
    localStorage.setItem("securityLogs", JSON.stringify(logs))
  }

  validateEmail(email) {
    if (!email || typeof email !== "string") return false

    // Verificar longitud
    if (email.length > 100 || email.length < 5) return false

    // Regex más estricto para email
    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

    return emailRegex.test(email)
  }

  validatePassword(password) {
    if (!password || typeof password !== "string") return false

    // Verificar longitud mínima
    if (password.length < 8) return false

    // Verificar que contenga al menos una letra y un número
    const hasLetter = /[a-zA-Z]/.test(password)
    const hasNumber = /\d/.test(password)

    return hasLetter && hasNumber
  }

  isSessionValid() {
    if (!this.currentUser) return false

    if (Date.now() > this.currentUser.sessionExpires) {
      this.logSecurityEvent("SESSION_EXPIRED", { email: this.currentUser.email })
      this.logout()
      return false
    }

    return true
  }

  // Cerrar sesión
  logout() {
    if (this.currentUser) {
      this.logSecurityEvent("LOGOUT", { email: this.currentUser.email })
    }
    this.currentUser = null
  }

  isAuthenticated() {
    return this.currentUser !== null && this.isSessionValid()
  }

  // Obtener usuario actual
  getCurrentUser() {
    return this.currentUser
  }

  getSecurityLogs() {
    return JSON.parse(localStorage.getItem("securityLogs") || "[]")
  }
}
