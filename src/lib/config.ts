export const appConfig = {
  allowedEmail: process.env.APP_ALLOWED_EMAIL ?? "james@nudge5.net",
  openAiModel: process.env.OPENAI_MODEL ?? "gpt-5.5-pro"
};

export function getSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return {
    supabaseUrl,
    supabaseAnonKey
  };
}

export function getSupabaseAdminEnv() {
  const { supabaseUrl } = getSupabaseEnv();
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseSecretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY.");
  }

  return {
    supabaseUrl,
    supabaseSecretKey
  };
}

export function getOpenAiEnv() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY.");
  }

  return {
    apiKey,
    model: appConfig.openAiModel
  };
}

export function getGmailEnv() {
  const appUrl = process.env.APP_URL;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const tokenEncryptionKey = process.env.GOOGLE_TOKEN_ENCRYPTION_KEY;
  const senderEmail = process.env.GMAIL_SENDER_EMAIL;

  if (
    !appUrl ||
    !clientId ||
    !clientSecret ||
    !redirectUri ||
    !tokenEncryptionKey ||
    !senderEmail
  ) {
    throw new Error("Missing Gmail integration environment variables.");
  }

  return {
    appUrl,
    clientId,
    clientSecret,
    redirectUri,
    senderEmail: senderEmail.toLowerCase(),
    tokenEncryptionKey
  };
}
