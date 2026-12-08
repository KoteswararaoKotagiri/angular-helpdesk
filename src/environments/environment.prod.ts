// Settings for the production build (ng build). An empty apiUrl means "same web address as the
// Angular app", which is right when the API and the app are served from one site.
// If the API lives somewhere else, put its address here, e.g. 'https://helpdesk-api.example.com'.
export const environment = {
  production: true,
  appName: 'HelpDesk Pro',
  apiUrl: '',
  signalrHubUrl: '/hubs/notifications'
} as const;
