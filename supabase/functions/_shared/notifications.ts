const PHONE_PATTERN = /^\+[1-9]\d{6,14}$/;

export function looksLikePhone(contact: string): boolean {
  return PHONE_PATTERN.test(contact);
}

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "NYTE <gifts@nyte.app>",
      to,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend send failed (${res.status}): ${body}`);
  }
}

export async function sendSms(to: string, body: string): Promise<void> {
  const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const fromNumber = Deno.env.get("TWILIO_FROM_NUMBER");
  if (!accountSid || !authToken || !fromNumber) {
    throw new Error("TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER not set");
  }

  const params = new URLSearchParams({ To: to, From: fromNumber, Body: body });

  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    }
  );

  if (!res.ok) {
    const body2 = await res.text();
    throw new Error(`Twilio send failed (${res.status}): ${body2}`);
  }
}

export async function notifyRecipient(gift: {
  id: string;
  recipient_name: string | null;
  recipient_contact: string;
  occasion: string | null;
  balance: number;
  balance_currency: string;
}): Promise<void> {
  const webAppUrl = Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000";
  const claimUrl = `${webAppUrl}/g/${gift.id}`;
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: gift.balance_currency,
  }).format(gift.balance);
  const occasionPart = gift.occasion ? ` for ${gift.occasion}` : "";

  if (looksLikePhone(gift.recipient_contact)) {
    await sendSms(
      gift.recipient_contact,
      `${gift.recipient_name ?? "Hey"} — a night out${occasionPart} (${amount}) is waiting for you on NYTE. Claim it: ${claimUrl}`
    );
    return;
  }

  await sendEmail(
    gift.recipient_contact,
    "A night out is waiting for you",
    `<p>Hi ${gift.recipient_name ?? "there"},</p>
     <p>Someone funded a night out${occasionPart} for you — ${amount} pooled and ready.</p>
     <p><a href="${claimUrl}">Claim it here</a> (you'll just need to verify your phone number).</p>`
  );
}

export async function notifyOrderRecipient(order: {
  id: string;
  recipient_name: string | null;
  recipient_contact: string;
  vendor_name: string;
}): Promise<void> {
  const webAppUrl = Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000";
  const orderUrl = `${webAppUrl}/o/${order.id}`;

  if (looksLikePhone(order.recipient_contact)) {
    await sendSms(
      order.recipient_contact,
      `${order.recipient_name ?? "Hey"} — someone got you something from ${order.vendor_name} on NYTE. View it: ${orderUrl}`
    );
    return;
  }

  await sendEmail(
    order.recipient_contact,
    "Someone sent you a gift",
    `<p>Hi ${order.recipient_name ?? "there"},</p>
     <p>Someone got you something from ${order.vendor_name} — ready for you to pick up.</p>
     <p><a href="${orderUrl}">View your gift</a>.</p>`
  );
}
