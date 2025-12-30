import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface DashboardStats {
  interviewsCompleted: number;
  resumesAnalyzed: number;
  averageScore: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) { }

  getStats() {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`);
  }
}
