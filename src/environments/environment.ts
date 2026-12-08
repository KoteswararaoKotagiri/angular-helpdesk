// Settings for local development (ng serve). The production build swaps this file for
// environment.prod.ts (see "fileReplacements" in angular.json).
export const environment = {
  production: false,
  // Name shown on the sign-in page, the sidebar and the browser tab.
  appName: 'HelpDesk Pro',
  // Where the API runs: dotnet run --project Helpdesk.API --launch-profile http
  apiUrl: 'http://localhost:5220',
  signalrHubUrl: 'http://localhost:5220/hubs/notifications'
} as const;
