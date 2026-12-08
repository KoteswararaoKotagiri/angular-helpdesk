// The one place in the Angular app for role names. They are exactly what the API sends
// (sign-in reply and token) and match RoleNames in the backend (SystemCodes.cs).
// Everything else - statuses, priorities, categories, departments, colours, upload and
// password rules - is loaded from the API and never written here.
export const Roles = {
  Admin: 'Admin',
  SupportEngineer: 'Support Engineer',
  Employee: 'Employee'
} as const;

// Roles that work on tickets: they can assign, change status, add internal notes and see SLA pages.
export const StaffRoles: string[] = [Roles.Admin, Roles.SupportEngineer];
