import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ChatService } from '../../../core/services/api/chat.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './ai-chat.component.html',
  styles: [`
    .chat-container { padding: 20px; max-width: 800px; margin: 0 auto; height: calc(100vh - 80px); }
    .chat-window { height: 100%; display: flex; flex-direction: column; }
    .messages-area { flex: 1; overflow-y: auto; padding: 20px; background: #f5f5f5; border-radius: 4px; }
    .message { margin-bottom: 15px; display: flex; gap: 10px; }
    .message.user { flex-direction: row-reverse; }
    .bubble {
      padding: 10px 15px;
      border-radius: 15px;
      max-width: 70%;
      word-wrap: break-word;
    }
    .user .bubble { background: #3f51b5; color: white; border-bottom-right-radius: 2px; }
    .bot .bubble { background: white; border: 1px solid #ddd; border-bottom-left-radius: 2px; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; }
    .user .avatar { background: #3f51b5; }
    .bot .avatar { background: #e91e63; }
  `]
})
export class AiChatComponent {
  messages = signal([
    { sender: 'bot', text: 'Hello! I am your AI Career Coach. How can I help you today?', timestamp: new Date() }
  ]);
  messageInput = '';
  selectedAgent = 'Career Coach';
  agents = ['Career Coach', 'Interview Prep', 'Resume Expert'];
  isTyping = false;

  constructor(private route: ActivatedRoute, private chatService: ChatService) {
    // ...
  }

  sendMessage() {
    const text = this.messageInput.trim();
    if (!text) return;

    // Add user message
    this.messages.update(msgs => [...msgs, { sender: 'user', text, timestamp: new Date() }]);
    this.messageInput = '';
    this.isTyping = true;

    // Call API
    this.chatService.sendMessage(text, this.selectedAgent).subscribe({ // Using selectedAgent as the ID for now
      next: (res) => {
        this.isTyping = false;
        this.messages.update(msgs => [...msgs, { sender: 'bot', text: res.response, timestamp: new Date() }]);
      },
      error: (err) => {
        this.isTyping = false;
        console.error('Chat error', err);
        // Optional: Add error message to chat
      }
    });
  }
}
