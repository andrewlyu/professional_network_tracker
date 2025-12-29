interface ReminderEmailData {
  userName: string;
  reminderNote: string;
  dueAt: Date;
  contactId: string | null;
}

export function generateReminderEmail(data: ReminderEmailData): {
  subject: string;
  html: string;
} {
  const formattedDate = data.dueAt.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const subject = `Reminder: Follow-up due ${formattedDate}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: #4f46e5;
      color: white;
      padding: 20px;
      border-radius: 8px 8px 0 0;
    }
    .content {
      background-color: #f9fafb;
      padding: 20px;
      border: 1px solid #e5e7eb;
      border-top: none;
      border-radius: 0 0 8px 8px;
    }
    .note-box {
      background-color: white;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      padding: 15px;
      margin: 15px 0;
    }
    .date {
      color: #6b7280;
      font-size: 14px;
    }
    .footer {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 12px;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1 style="margin: 0; font-size: 24px;">📅 Reminder</h1>
  </div>
  <div class="content">
    <p>Hello ${escapeHtml(data.userName)},</p>

    <p>This is a reminder for your scheduled follow-up:</p>

    <div class="note-box">
      <strong>Note:</strong>
      <p style="margin: 10px 0 0 0;">${escapeHtml(data.reminderNote)}</p>
    </div>

    <p class="date">
      <strong>Due:</strong> ${formattedDate}
    </p>

    ${data.contactId ? `<p><small>Contact ID: ${escapeHtml(data.contactId)}</small></p>` : ''}

    <div class="footer">
      <p>This email was sent by Professional Network Tracker.</p>
      <p>Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, html };
}

function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, (char) => htmlEscapes[char]);
}
