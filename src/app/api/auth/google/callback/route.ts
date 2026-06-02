import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getGmailEnv } from "@/lib/config";
import { encryptSecret } from "@/lib/encryption";
import { exchangeGmailCode, gmailSendScope } from "@/lib/gmail";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

function dashboardRedirect(request: NextRequest, query: string) {
  return NextResponse.redirect(new URL(`/dashboard?${query}`, request.url));
}

function gmailErrorRedirect(request: NextRequest, message: string) {
  return dashboardRedirect(request, `gmail_error=${encodeURIComponent(message)}`);
}

export async function GET(request: NextRequest) {
  const { user } = await requireUser();
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("gmail_oauth_state")?.value;
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  const googleError = request.nextUrl.searchParams.get("error");
  cookieStore.delete("gmail_oauth_state");

  if (googleError || !code || !state || !expectedState || state !== expectedState) {
    console.error("Gmail OAuth callback validation failed.", {
      hasCode: Boolean(code),
      hasExpectedState: Boolean(expectedState),
      hasGoogleError: Boolean(googleError),
      hasState: Boolean(state),
      stateMatches: Boolean(state && expectedState && state === expectedState)
    });
    return gmailErrorRedirect(request, "Gmail connection could not be verified. Please try again.");
  }

  try {
    const { connectedEmail, refreshToken } = await exchangeGmailCode(code);
    const { senderEmail } = getGmailEnv();

    if (connectedEmail !== senderEmail) {
      return dashboardRedirect(
        request,
        "gmail_error=Connect%20the%20approved%20james%40nudge5.net%20Google%20account"
      );
    }

    const admin = createAdminClient();
    const { error } = await admin.from("gmail_connections").upsert({
      user_id: user.id,
      connected_email: connectedEmail,
      encrypted_refresh_token: encryptSecret(refreshToken),
      scopes: [gmailSendScope]
    });

    if (error) {
      throw error;
    }

    return dashboardRedirect(request, "gmail_connected=true");
  } catch (error) {
    console.error("Gmail OAuth callback failed.", error);
    return gmailErrorRedirect(request, "Unable to save the Gmail connection. Please try again.");
  }
}
