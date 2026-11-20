const owner = [
  { name: "firstname", label: "First name", required: true, max: 120 },
  { name: "lastname", label: "Last name", required: true, max: 120 },
  { name: "email", label: "Email address", type: "email", required: true, max: 254 }
];

export const contactFields = [...owner,
  { name: "phone", label: "Contact number", type: "tel", max: 32, pattern: "[+0-9\\(\\). xX\\-]*" },
  { name: "message", label: "Message", multiline: true, max: 2000 }
];

export const portfolioFields = [
  { name: "title", label: "Title", required: true, max: 120 },
  ...owner,
  { name: "completion", label: "Completion date", type: "date" },
  { name: "description", label: "Description", multiline: true, max: 2000 }
];
