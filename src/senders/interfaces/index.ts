/**
 * Sender entry — backend `sender_profiles` joined with `identities` row.
 */
export interface Sender {
  sender_profile_id: string;
  /** The actual `from` email address. Use this when calling `rqe.emails.send({ sender })`. */
  email: string;
  /** Display name (`from_name`). May be `null` if never set. */
  sender_name: string | null;
  /** SES verification status from the `identities` row. */
  status: 'verified' | 'pending' | 'failed';
  /** `email` for individual identities, `domain` for full-domain authenticated senders. */
  type: 'email' | 'domain';
  /** Cached app-level flag. Mirrors `status === 'verified'` for individual identities. */
  email_verified: boolean;
  /** True for senders whose parent domain has DKIM/SPF/DMARC validated. */
  domain_authenticated: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Filter for `rqe.senders.list`.
 */
export interface ListSendersFilter {
  /** Only return senders with this verification status. */
  status?: 'verified' | 'pending' | 'failed';
}

export interface ListSendersResponse {
  success: true;
  total: number;
  senders: Sender[];
}

/**
 * Parameters for `rqe.senders.verifyEmail`.
 */
export interface VerifyEmailParams {
  email: string;
}

/**
 * Response from `rqe.senders.verifyEmail`.
 */
export interface VerifyEmailResponse {
  success: true;
  message: string;
  email: string;
  identity_id?: string;
  sender_profile_id?: string;
  verification_status?: 'pending' | 'verified' | 'failed';
  sender?: {
    from_name: string;
    from_email: string;
    email_verified: boolean;
    domain_authenticated: boolean;
  };
}

/**
 * Response from `rqe.senders.status`.
 *
 * Backend returns the SES `VerificationStatus` mapped to one of
 * `Success | Pending | Failed | NotStarted`. We expose it as-is so the SDK
 * caller can match the literal SES enum.
 */
export interface SenderStatusResponse {
  email: string;
  status: 'Success' | 'Pending' | 'Failed' | 'NotStarted';
}
