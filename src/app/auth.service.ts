import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient) {}

  // Envia el nombre al servidor .NET
  login(username: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { username }, { withCredentials: true });
  }

  // Valida la sesión preguntándole al servidor
  validarSesionEnBackend(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/validar`, { withCredentials: true });
  }

  // Cierra la sesión en el servidor
  logoutBackend(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/logout`, {}, { withCredentials: true });
  }

  // REQUERIMIENTO DE LA TAREA: Métodos para usar LocalStorage
  guardarUsuarioLocal(username: string): void {
    localStorage.setItem('nombre_usuario', username);
  }

  obtenerUsuarioLocal(): string | null {
    return localStorage.getItem('nombre_usuario');
  }

  eliminarUsuarioLocal(): void {
    localStorage.removeItem('nombre_usuario');
  }
}
