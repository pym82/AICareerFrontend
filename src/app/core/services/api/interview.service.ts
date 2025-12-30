import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface Interview {
  id?: number;
  role: string;
  difficulty: string;
  score?: number;
  feedback?: string;
  transcriptJson?: string;
  completedAt?: string;
  videoRecordingUrl?: string;
  detailedReportJson?: string;
  status?: string;
  adminComments?: string;
}

@Injectable({
  providedIn: 'root'
})
export class InterviewService {
  private apiUrl = `${environment.apiUrl}/interview`;

  constructor(private http: HttpClient) { }

  saveInterview(data: Interview) {
    return this.http.post<Interview>(this.apiUrl, data);
  }

  getMyInterviews() {
    return this.http.get<Interview[]>(this.apiUrl);
  }

  getInterviewById(id: number) {
    return this.http.get<Interview>(`${this.apiUrl}/${id}`);
  }

  reviewInterview(id: number, status: string, comments: string) {
    return this.http.post(`${this.apiUrl}/${id}/review`, { status, comments });
  }

  downloadPdf(id: number) {
    return this.http.get(`${this.apiUrl}/${id}/pdf`, { responseType: 'blob' });
  }
}
