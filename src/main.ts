import { bootstrapApplication } from '@angular/platform-browser';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withFetch, HttpClient } from '@angular/common/http';

// ==========================================
// 1. EL SERVICIO DE AUTENTICACIÓN (LOCALSTORAGE)
// ==========================================
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './main.html',
})
export class AppComponent implements OnInit {
  
  // CORRECCIÓN 1: Dirección IP completa, con la ruta /api/auth y el puerto estándar 5000 de .NET
  private apiUrl = 'http://localhost:5123/api/auth';
  
  usernameInput: string = '';
  usuarioGuardado: string | null = null;
  estadoBackend: string = 'Sin verificar';
  mensajeAlerta: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    // TAREA: Al cargar la página, leemos si ya había alguien en el localStorage
    this.usuarioGuardado = localStorage.getItem('nombre_usuario');
  }

  ejecutarLogin(): void {
    if (!this.usernameInput.trim()) {
      this.mensajeAlerta = 'Por favor, escribe un nombre de usuario válido.';
      return;
    }

    // Guardamos la sesión en el Servidor .NET mediante un método POST
    // Mandamos el objeto { username: ... , password: ... } para que coincida con el Record de .NET
    this.http.post<any>(`${this.apiUrl}/login`, { username: this.usernameInput, password: "12345" }, { withCredentials: true }).subscribe({
      next: (respuesta) => {
        // CORRECCIÓN 2: Cambiado 'respuesta.user' por 'respuesta.username' para coincidir con .NET
        localStorage.setItem('nombre_usuario', respuesta.username);
        this.usuarioGuardado = respuesta.username;
        this.mensajeAlerta = '¡Login exitoso! Guardado en LocalStorage y Servidor.';
        this.usernameInput = '';
      },
      error: () => {
        this.mensajeAlerta = 'Error al intentar conectar con el backend. Revisa que .NET esté encendido.';
      }
    });
  }

  // VALIDACIÓN DE SESIÓN DESDE EL BACKEND (Exigido en la tarea)
  verificarConBackend(): void {
    this.http.get<any>(`${this.apiUrl}/validar`, { withCredentials: true }).subscribe({
      next: (respuesta) => {
        // CORRECCIÓN 3: Cambiado 'respuesta.user' por 'respuesta.usuario' para coincidir con el HttpContext.Session de .NET
        this.estadoBackend = `Activa. Usuario en Servidor: ${respuesta.usuario}`;
      },
      error: () => {
        this.estadoBackend = 'Inactiva (El servidor no te reconoce o la sesión expiró)';
      }
    });
  }

  ejecutarLogout(): void {
    // Limpiamos la sesión del servidor .NET
    this.http.post<any>(`${this.apiUrl}/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {
        // Limpiamos el LocalStorage del navegador
        localStorage.removeItem('nombre_usuario');
        this.usuarioGuardado = null;
        this.estadoBackend = 'Sin verificar';
        this.mensajeAlerta = 'Sesión cerrada por completo.';
      },
      error: () => {
        this.mensajeAlerta = 'Error al cerrar sesión en el servidor, pero limpiando datos locales.';
        localStorage.removeItem('nombre_usuario');
        this.usuarioGuardado = null;
      }
    });
  }
}

// ==========================================
// 2. ARRANQUE DE LA APLICACIÓN GLOBAL
// ==========================================
bootstrapApplication(AppComponent, {
  providers: [
    // Habilita el soporte nativo de red y la transferencia segura de cookies de sesión
    provideHttpClient(withFetch())
  ]
}).catch((err) => console.error(err));