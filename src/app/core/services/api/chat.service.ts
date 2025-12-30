import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = `${environment.apiUrl}/chat`;

  constructor(private http: HttpClient) { }

  sendMessage(message: string, agentId: string) {
    return this.http.post<{ response: string }>(this.apiUrl, { message, agentId });
  }
}
