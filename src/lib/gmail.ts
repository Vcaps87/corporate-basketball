import { google } from "googleapis";
import { getGmailEnv } from "@/lib/config";
import { decryptSecret } from "@/lib/encryption";
import { createAdminClient } from "@/lib/supabase/admin";

export const gmailSendScope = "https://www.googleapis.com/auth/gmail.send";
export const googleIdentityScopes = ["openid", "email"] as const;

type GmailConnection = {
  connected_email: string;
  encrypted_refresh_token: string;
};

function createOAuthClient() {
  const { clientId, clientSecret, redirectUri } = getGmailEnv();

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function createGmailAuthUrl(state: string) {
  return createOAuthClient().generateAuthUrl({
    access_type: "offline",
    include_granted_scopes: false,
    prompt: "consent",
    scope: [...googleIdentityScopes, gmailSendScope],
    state
  });
}

export async function exchangeGmailCode(code: string) {
  const auth = createOAuthClient();
  const { tokens } = await auth.getToken(code);
  const { clientId } = getGmailEnv();

  if (!tokens.refresh_token || !tokens.id_token) {
    throw new Error("Google did not return the required OAuth tokens.");
  }

  const ticket = await auth.verifyIdToken({
    idToken: tokens.id_token,
    audience: clientId
  });
  const connectedEmail = ticket.getPayload()?.email?.toLowerCase();

  if (!connectedEmail) {
    throw new Error("Google did not return an account email.");
  }

  return {
    connectedEmail,
    refreshToken: tokens.refresh_token
  };
}

export async function getGmailConnection(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("gmail_connections")
    .select("connected_email, encrypted_refresh_token")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load Gmail connection: ${error.message}`);
  }

  return data as GmailConnection | null;
}

export async function isGmailConnected(userId: string) {
  const connection = await getGmailConnection(userId);

  return connection?.connected_email.toLowerCase() === getGmailEnv().senderEmail;
}

function encodeHeader(value: string) {
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function createRawEmail({
  body,
  from,
  subject,
  to
}: {
  body: string;
  from: string;
  subject: string;
  to: string;
}) {
  const mime = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 8bit",
    "",
    body
  ].join("\r\n");

  return Buffer.from(mime, "utf8").toString("base64url");
}

export async function sendGmailMessage({
  body,
  subject,
  to,
  userId
}: {
  body: string;
  subject: string;
  to: string;
  userId: string;
}) {
  const connection = await getGmailConnection(userId);
  const { senderEmail } = getGmailEnv();

  if (!connection || connection.connected_email.toLowerCase() !== senderEmail) {
    throw new Error("Gmail is not connected.");
  }

  const auth = createOAuthClient();
  auth.setCredentials({
    refresh_token: decryptSecret(connection.encrypted_refresh_token)
  });

  const gmail = google.gmail({
    version: "v1",
    auth
  });
  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: createRawEmail({
        body,
        from: senderEmail,
        subject,
        to
      })
    }
  });

  if (!response.data.id) {
    throw new Error("Gmail did not return a message id.");
  }

  return response.data.id;
}
