import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface Resume {
  id?: number;
  fileName: string;
  atsScore?: number;
  feedbackJson?: string;
  uploadedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ResumeService {
  private apiUrl = `${environment.apiUrl}/resume`;

  constructor(private http: HttpClient) { }

  uploadResume(file: File) {
    // In a real app with FormData:
    // const formData = new FormData();
    // formData.append('file', file);
    // return this.http.post<Resume>(`${this.apiUrl}/upload`, formData);

    // For our mock backend which expects JSON with base64/name:
    // We'll simulate file reading here for the API contract
    return this.http.post<Resume>(`${this.apiUrl}/upload`, {
      fileName: file.name,
      fileContentBase64: 'dummy_base64_content'
    });
  }

  getMyResumes() {
    return this.http.get<Resume[]>(this.apiUrl);
  }
}
