import { MasterApi, MasterList } from '../../../../api/master.api';

// One row of any master list. Every list has an id and a name; the rest differs per list.
export type MasterRow = Record<string, unknown> & {
  id: string;
  name: string;
  // Built-in row (the three roles, the five statuses). Never deletable.
  isSystem?: boolean;
};

export type MasterFieldType = 'text' | 'textarea' | 'number' | 'color' | 'toggle';

// One input on the add / edit form.
export interface MasterField {
  key: string;
  label: string;
  type: MasterFieldType;
  // Value the field starts with when a new row is added.
  initial: string | number | boolean;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  hint?: string;
  // True when the value of a built-in row cannot be changed.
  lockedForSystem?: boolean;
}

// One column of the list.
export interface MasterColumn {
  key: string;
  label: string;
  kind?: 'text' | 'color' | 'yesNo';
}

// Everything the shared master data screen needs to know about one list.
// The rows themselves always come from the API; this only says how to show and edit them.
export interface MasterConfig {
  title: string;
  intro: string;
  // Used in buttons and messages: "Add category", "Delete this category?".
  singular: string;
  list: (api: MasterApi) => MasterList<MasterRow, Record<string, unknown>>;
  columns: MasterColumn[];
  fields: MasterField[];
  // Which usage count the API fills for this list, and its column title.
  countKey: 'userCount' | 'ticketCount';
  countLabel: string;
  // False when built-in rows cannot be edited at all (roles).
  systemRowsEditable: boolean;
}

// The lists on MasterApi are typed per list; the shared screen treats them all as MasterRow.
function asList<TItem, TSave>(list: MasterList<TItem, TSave>): MasterList<MasterRow, Record<string, unknown>> {
  return list as unknown as MasterList<MasterRow, Record<string, unknown>>;
}

const NAME_FIELD: MasterField = { key: 'name', label: 'Name', type: 'text', initial: '', required: true, maxLength: 100 };
const DESCRIPTION_FIELD: MasterField = { key: 'description', label: 'Description', type: 'textarea', initial: '', maxLength: 500 };
const ACTIVE_FIELD: MasterField = { key: 'isActive', label: 'Active', type: 'toggle', initial: true, hint: 'Only active entries can be chosen in dropdowns.' };

// Keyed by the route data value "master" (see admin.routes.ts).
export const MASTER_CONFIGS: Record<string, MasterConfig> = {
  roles: {
    title: 'Roles',
    intro: 'Roles decide what a user may do. The three built-in roles cannot be changed. A role you add has the same access as Employee.',
    singular: 'role',
    list: (api) => asList(api.roles),
    columns: [
      { key: 'name', label: 'Role' },
      { key: 'code', label: 'Code' },
      { key: 'isActive', label: 'Active', kind: 'yesNo' }
    ],
    fields: [NAME_FIELD, ACTIVE_FIELD],
    countKey: 'userCount',
    countLabel: 'Users',
    systemRowsEditable: false
  },
  departments: {
    title: 'Departments',
    intro: 'Departments that users belong to. People choose one when they sign up.',
    singular: 'department',
    list: (api) => asList(api.departments),
    columns: [
      { key: 'name', label: 'Department' },
      { key: 'description', label: 'Description' },
      { key: 'isActive', label: 'Active', kind: 'yesNo' }
    ],
    fields: [NAME_FIELD, DESCRIPTION_FIELD, ACTIVE_FIELD],
    countKey: 'userCount',
    countLabel: 'Users',
    systemRowsEditable: true
  },
  categories: {
    title: 'Ticket categories',
    intro: 'What a ticket is about. Users choose a category when they raise a ticket.',
    singular: 'category',
    list: (api) => asList(api.categories),
    columns: [
      { key: 'name', label: 'Category' },
      { key: 'description', label: 'Description' }
    ],
    fields: [NAME_FIELD, DESCRIPTION_FIELD],
    countKey: 'ticketCount',
    countLabel: 'Tickets',
    systemRowsEditable: true
  },
  priorities: {
    title: 'Ticket priorities',
    intro: 'How urgent a ticket is. The SLA hours set the due date of every new ticket with that priority.',
    singular: 'priority',
    list: (api) => asList(api.priorities),
    columns: [
      { key: 'name', label: 'Priority' },
      { key: 'color', label: 'Colour', kind: 'color' },
      { key: 'slaHours', label: 'SLA hours' },
      { key: 'sortOrder', label: 'Order' }
    ],
    fields: [
      NAME_FIELD,
      { key: 'color', label: 'Colour', type: 'color', initial: '#185fa5', required: true },
      { key: 'slaHours', label: 'SLA hours', type: 'number', initial: 24, required: true, min: 1, max: 8760, hint: 'Hours allowed to resolve a ticket. Applies to tickets raised from now on.' },
      { key: 'sortOrder', label: 'Order', type: 'number', initial: 10, required: true, min: 1, max: 1000, hint: 'Lower numbers come first in lists.' }
    ],
    countKey: 'ticketCount',
    countLabel: 'Tickets',
    systemRowsEditable: true
  },
  statuses: {
    title: 'Ticket statuses',
    intro: 'The steps a ticket goes through. The five built-in statuses can be renamed and recoloured but not deleted. A status you add works like "In Progress".',
    singular: 'status',
    list: (api) => asList(api.statuses),
    columns: [
      { key: 'name', label: 'Status' },
      { key: 'color', label: 'Colour', kind: 'color' },
      { key: 'sequence', label: 'Order' },
      { key: 'isClosed', label: 'Finished', kind: 'yesNo' }
    ],
    fields: [
      NAME_FIELD,
      { key: 'color', label: 'Colour', type: 'color', initial: '#607d8b', required: true },
      { key: 'sequence', label: 'Order', type: 'number', initial: 10, required: true, min: 1, max: 1000, hint: 'Lower numbers come first in lists and filters.' },
      { key: 'isClosed', label: 'Counts as finished', type: 'toggle', initial: false, hint: 'A ticket in a finished status stops its SLA clock.', lockedForSystem: true }
    ],
    countKey: 'ticketCount',
    countLabel: 'Tickets',
    systemRowsEditable: true
  }
};
