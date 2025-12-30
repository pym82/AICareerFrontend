import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InterviewService } from '../../../core/services/api/interview.service';
import { MediaService } from '../../../core/services/media.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-interview-room',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule, RouterModule],
  templateUrl: './interview-room.component.html',
  styles: [`
    .room-container { padding: 20px; height: calc(100vh - 80px); display: flex; flex-direction: column; }
    .main-area { display: flex; flex: 1; gap: 20px; }
    .ai-area { 
      flex: 2; 
      background-color: #222; 
      border-radius: 10px; 
      display: flex; 
      justify-content: center; 
      align-items: center; 
      color: #fff; 
      position: relative;
      overflow: hidden;
    }
    .user-area { 
      flex: 1; 
      display: flex; 
      flex-direction: column; 
      gap: 20px; 
    }
    .user-cam {
      height: 200px;
      background-color: #000;
      border-radius: 10px;
      overflow: hidden;
      border: 2px solid #444;
    }
    .question-card, .controls-card {
      flex: 1;
    }
    video { width: 100%; height: 100%; object-fit: cover; }
    .status-overlay {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(0,0,0,0.5);
      padding: 5px 10px;
      border-radius: 4px;
      color: #fff;
    }
    .ai-avatar {
       width: 200px;
       height: 200px;
       border-radius: 50%;
       background: #444;
       display: flex;
       justify-content: center;
       align-items: center;
       font-size: 5rem;
       transition: transform 0.2s;
    }
    .speaking-anim { animation: pulse 1s infinite alternate; }
    @keyframes pulse { from { transform: scale(1); box-shadow: 0 0 10px #3f51b5; } to { transform: scale(1.1); box-shadow: 0 0 30px #3f51b5; } }
    .listening-indicator { color: #00e676; font-weight: bold; margin-top: 10px; }
    .recording-indicator {
      color: red;
      font-weight: bold;
      animation: blink 1s infinite;
    }
    @keyframes blink { 50% { opacity: 0.5; } }
    .phase-badge { position: absolute; top: 10px; right: 10px; background: #3f51b5; color: white; padding: 5px 10px; border-radius: 15px; font-size: 0.8rem; }
    .timer { font-family: monospace; font-size: 1.2rem; }
  `]
})
export class InterviewRoomComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('userVideo') userVideo!: ElementRef<HTMLVideoElement>;

  role: string = '';
  currentQuestionIndex = 0;
  isRecording = true;
  transcript: any[] = [];
  screenSharing = false;

  // Voice & Conversation State
  isAiSpeaking = false;
  isListening = false;
  recognition: any;
  currentAnswer = '';
  silenceTimer: any;

  // Real Recording State
  mediaRecorder: MediaRecorder | null = null;
  recordedChunks: Blob[] = [];

  // Anti-Cheating State
  tabSwitchCount = 0;
  cheatingDetected = false;

  // Interview Structure
  fullQuestions: any = {
    intro: [],
    technical: [],
    coding: []
  };
  currentPhase = 'Intro'; // Intro, Technical, Coding
  flatQuestionsList: string[] = [];

  // Timer (30 mins total)
  timeLeft = 30 * 60;
  timerInterval: any;



  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.role = params['role'] || 'Software Engineer';
      this.loadQuestions();
    });

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.initSpeechRecognition();
    this.startTimer();
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      if (this.timeLeft > 0) {
        this.timeLeft--;
        this.checkPhase();
      } else {
        this.endInterview();
      }
    }, 1000);
  }

  checkPhase() {
    const minutesLeft = this.timeLeft / 60;
    // 30 mins total. 
    // 0-5 mins elapsed (30-25 left) -> Intro (Already set)
    // 5-20 mins elapsed (25-10 left) -> Technical
    // 20-30 mins elapsed (10-0 left) -> Coding

    let newPhase = this.currentPhase;
    if (minutesLeft <= 10) newPhase = 'Coding';
    else if (minutesLeft <= 25) newPhase = 'Technical';
    else newPhase = 'Intro';

    if (newPhase !== this.currentPhase) {
      this.currentPhase = newPhase;
      this.snackBar.open(`Transitioning to ${newPhase} Phase`, 'OK', { duration: 3000 });
    }
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
      // @ts-ignore
      this.recognition = new window.webkitSpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            this.currentAnswer += event.results[i][0].transcript + ' ';
            this.resetSilenceTimer(); // Reset timer on successful final result
          } else {
            interimTranscript += event.results[i][0].transcript;
            this.resetSilenceTimer(); // Reset timer while speaking
          }
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech error', event.error);
        // Don't stop listing on error, try to recover or ignore
      };

      this.recognition.onend = () => {
        // Auto-restart if we should be listening
        if (this.isListening) {
          this.recognition.start();
        }
      };
    }
  }

  resetSilenceTimer() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    // 3 seconds of silence -> Auto submit
    this.silenceTimer = setTimeout(() => {
      if (this.currentAnswer.trim().length > 5) {
        console.log('Silence detected, completing answer...');
        this.completeAnswer();
      }
    }, 3000);
  }

  handleVisibilityChange = () => {
    if (document.hidden) {
      this.tabSwitchCount++;
      this.snackBar.open(`WARNING: Tab switching detected! (${this.tabSwitchCount})`, 'Close', { duration: 3000, verticalPosition: 'top' });
    }
  }

  loadQuestions() {
    // Mock Data based on user requirement
    this.fullQuestions = {
      intro: [
        "Tell me about yourself and your career background.",
        "What motivated you to apply for this role?",
        "What are your key strengths?"
      ],
      technical: [
        `What are the core principles of ${this.role}?`,
        "Explain a complex technical problem you solved.",
        " How do you handle performance optimization?",
        "What is your experience with cloud architectures?"
      ],
      coding: [
        "How would you reverse a linked list?",
        "Explain the logic to find duplicates in an array efficiently.",
        "Design a scalable system for a URL shortener."
      ]
    };

    // Flatten for verify/mock flow, but we will mostly rely on phase logic logic
    this.flatQuestionsList = [
      ...this.fullQuestions.intro,
      ...this.fullQuestions.technical,
      ...this.fullQuestions.coding
    ];

    setTimeout(() => {
      this.speakQuestion(this.flatQuestionsList[0]);
    }, 1000);
  }

  speakQuestion(text: string) {
    if ('speechSynthesis' in window) {
      // STOP LISTENING TO PREVENT ECHO
      this.isListening = false;
      if (this.recognition) this.recognition.stop();
      if (this.silenceTimer) clearTimeout(this.silenceTimer);

      this.isAiSpeaking = true;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => {
        this.isAiSpeaking = false;
        // START LISTENING AFTER AI STOPS
        this.startListening();
      };
      window.speechSynthesis.speak(utterance);
    }
  }

  speakAcknowledgement() {
    const phrases = ["Okay.", "I see.", "Interesting.", "Good point.", "Understood."];
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    this.speakQuestion(phrase); // This will naturally flow into next question via manual trigger if we split it, 
    // but here we want Acknowledge -> Then Question. 
    // For simplicity in this logic, we will just skip acknowledgement audio for now or append it to next question to avoid state hell.
    // Let's prepend it to the next question for better flow.
    return phrase + " ";
  }

  startListening() {
    if (this.recognition) {
      this.isListening = true;
      this.currentAnswer = '';
      try { this.recognition.start(); } catch (e) { }
    }
  }

  ngAfterViewInit() {
    const stream = this.mediaService.getStream();
    if (stream) {
      this.userVideo.nativeElement.srcObject = stream;
      this.startRecording(stream);
    } else {
      this.router.navigate(['/interview/media-check']);
    }
  }

  startRecording(stream: MediaStream) {
    this.recordedChunks = [];
    try {
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
    } catch (e) {
      this.mediaRecorder = new MediaRecorder(stream);
    }

    if (this.mediaRecorder) {
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };
      this.mediaRecorder.start(1000);
    }
  }

  async toggleScreenShare() {
    if (!this.screenSharing) {
      try {
        const stream = await this.mediaService.getScreenPermission();
        this.screenSharing = true;
        stream.getVideoTracks()[0].onended = () => { this.screenSharing = false; };
      } catch (err) {
        console.error(err);
      }
    } else {
      this.mediaService.stopTracks();
      this.screenSharing = false;
    }
  }

  completeAnswer() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);

    // Save transcript
    this.transcript.push({
      question: this.flatQuestionsList[this.currentQuestionIndex],
      answer: this.currentAnswer,
      timestamp: new Date()
    });

    this.nextQuestion();
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private interviewService: InterviewService,
    private mediaService: MediaService,
    private snackBar: MatSnackBar,
    private http: HttpClient
  ) { }

  nextQuestion() {
    if (this.currentQuestionIndex < this.flatQuestionsList.length - 1) {
      this.currentQuestionIndex++;

      // Determine Acknowledgement
      const ack = this.currentQuestionIndex > 0 ? this.speakAcknowledgement() : "";

      this.speakQuestion(ack + this.flatQuestionsList[this.currentQuestionIndex]);
    } else {
      this.endInterview();
    }
  }

  async endInterview() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    if (this.timerInterval) clearInterval(this.timerInterval);

    window.speechSynthesis.cancel();
    this.mediaRecorder?.stop();
    this.mediaService.stopTracks();
    if (this.recognition) {
      this.recognition.onend = null;
      this.recognition.stop();
    }

    // Upload Video
    const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
    let videoUrl = '';

    try {
      const formData = new FormData();
      formData.append('file', blob, 'interview-recording.webm');

      // Ensure you have an HttpClient imported and injected
      const uploadResponse: any = await firstValueFrom(this.http.post('https://localhost:7082/api/media/upload', formData));
      videoUrl = uploadResponse.url;
      console.log('Video uploaded:', videoUrl);
    } catch (err) {
      console.error('Video upload failed', err);
      // Fallback mock if upload fails
      videoUrl = '/uploads/mock/video.webm';
    }

    let riskPenalty = this.tabSwitchCount * 10;
    const finalScore = Math.max(0, (Math.floor(Math.random() * 40) + 60) - riskPenalty);

    const interviewData = {
      role: this.role,
      difficulty: 'Medium',
      score: finalScore,
      feedback: this.tabSwitchCount > 0 ? 'Suspicious behavior detected.' : 'Good session. Completed in time.',
      transcriptJson: JSON.stringify(this.transcript),
      videoRecordingUrl: videoUrl,
      screenRecordingUrl: this.screenSharing ? '/uploads/mock/screen.webm' : '',
      cheatingRiskScore: Math.min(100, this.tabSwitchCount * 20),
      behavioralScore: 80,
      communicationScore: 75,
      technicalScore: 85,
      detailedReportJson: JSON.stringify({ summary: "Structured Interview Completed." })
    };

    this.interviewService.saveInterview(interviewData).subscribe({
      next: () => {
        this.router.navigate(['/interview/report'], { queryParams: { score: finalScore, risk: this.tabSwitchCount, video: videoUrl } });
      },
      error: (err) => console.error(err)
    });
  }

  ngOnDestroy() {
    this.mediaService.stopTracks();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.mediaRecorder?.stop();
    window.speechSynthesis.cancel();
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.recognition) {
      this.recognition.onend = null;
      this.recognition.stop();
    }
  }
}

