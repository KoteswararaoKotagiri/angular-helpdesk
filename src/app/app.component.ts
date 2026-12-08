import { DOCUMENT } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly titleService = inject(Title);

  ngOnInit(): void {
    // The browser tab shows the configured app name (environment files).
    this.titleService.setTitle(environment.appName);

    const storedTheme = localStorage.getItem('helpdesk-theme');
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const theme = storedTheme ?? (prefersDark ? 'dark' : 'light');

    this.document.documentElement.setAttribute('data-theme', theme);
  }
}
