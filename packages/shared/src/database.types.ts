// Hand-authored to match supabase/migrations for Phase 0.
// Regenerate against the real local instance once it's running:
//   supabase gen types typescript --local > packages/shared/src/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          phone: string | null;
          email: string | null;
          display_name: string | null;
          kyc_status: "none" | "pending" | "verified" | "rejected";
          current_tier: "silver" | "gold" | "platinum" | "diamond" | null;
          city: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["users"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["users"]["Row"]>;
        Relationships: [];
      };
      user_roles: {
        Row: {
          user_id: string;
          role:
            | "member"
            | "organizer"
            | "contributor"
            | "recipient"
            | "vendor"
            | "vendor_staff"
            | "concierge"
            | "admin";
          granted_at: string;
        };
        Insert: {
          user_id: string;
          role: Database["public"]["Tables"]["user_roles"]["Row"]["role"];
          granted_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_roles"]["Row"]>;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          tier: "silver" | "gold" | "platinum" | "diamond";
          interval: "monthly" | "annual";
          status:
            | "trialing"
            | "active"
            | "past_due"
            | "canceled"
            | "incomplete"
            | "incomplete_expired"
            | "unpaid";
          stripe_customer_id: string;
          stripe_sub_id: string;
          current_period_end: string | null;
          started_at: string;
          canceled_at: string | null;
          cancel_at_period_end: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["subscriptions"]["Row"]> & {
          user_id: string;
          tier: Database["public"]["Tables"]["subscriptions"]["Row"]["tier"];
          interval: Database["public"]["Tables"]["subscriptions"]["Row"]["interval"];
          status: Database["public"]["Tables"]["subscriptions"]["Row"]["status"];
          stripe_customer_id: string;
          stripe_sub_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Row"]>;
        Relationships: [];
      };
      tier_entitlements: {
        Row: {
          tier: "silver" | "gold" | "platinum" | "diamond";
          feature_key: string;
          value: Json;
        };
        Insert: Database["public"]["Tables"]["tier_entitlements"]["Row"];
        Update: Partial<Database["public"]["Tables"]["tier_entitlements"]["Row"]>;
        Relationships: [];
      };
      vendors: {
        Row: {
          id: string;
          owner_id: string | null;
          name: string;
          category: string | null;
          tier_eligibility: ("silver" | "gold" | "platinum" | "diamond")[];
          location: unknown | null;
          hours: Json | null;
          kyb_status: "none" | "pending" | "verified" | "rejected";
          payout_method: string | null;
          stripe_account_id: string | null;
          currency: string;
          photo_urls: string[];
          payout_schedule: "manual" | "daily" | "weekly";
          suspended_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["vendors"]["Row"]> & { name: string };
        Update: Partial<Database["public"]["Tables"]["vendors"]["Row"]>;
        Relationships: [];
      };
      vendor_staff: {
        Row: {
          id: string;
          vendor_id: string;
          user_id: string;
          role: "scan_only";
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["vendor_staff"]["Row"]> & {
          vendor_id: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_staff"]["Row"]>;
        Relationships: [];
      };
      vendor_staff_invites: {
        Row: {
          id: string;
          vendor_id: string;
          phone: string;
          role: "scan_only";
          token: string;
          invited_by: string;
          expires_at: string;
          accepted_at: string | null;
          revoked_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["vendor_staff_invites"]["Row"]> & {
          vendor_id: string;
          phone: string;
          token: string;
          invited_by: string;
          expires_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_staff_invites"]["Row"]>;
        Relationships: [];
      };
      vendor_offers: {
        Row: {
          id: string;
          vendor_id: string;
          type: "pct" | "fixed";
          value: number;
          tier_target: "silver" | "gold" | "platinum" | "diamond" | null;
          active_window: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["vendor_offers"]["Row"]> & {
          vendor_id: string;
          type: Database["public"]["Tables"]["vendor_offers"]["Row"]["type"];
          value: number;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_offers"]["Row"]>;
        Relationships: [];
      };
      vendor_leads: {
        Row: {
          id: string;
          business_name: string;
          contact_name: string | null;
          contact_email: string;
          contact_phone: string | null;
          category: string | null;
          city: string | null;
          notes: string | null;
          status: "new" | "contacted" | "qualified" | "rejected" | "onboarded";
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["vendor_leads"]["Row"]> & {
          business_name: string;
          contact_email: string;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_leads"]["Row"]>;
        Relationships: [];
      };
      regions: {
        Row: {
          id: string;
          name: string;
          slug: string;
          active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["regions"]["Row"]> & {
          name: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["regions"]["Row"]>;
        Relationships: [];
      };
      nytecoin_ledger: {
        Row: {
          id: string;
          user_id: string;
          type: "earn" | "redeem" | "adjust";
          amount: number;
          multiplier: number | null;
          source_ref: string;
          balance_after: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["nytecoin_ledger"]["Row"]> & {
          user_id: string;
          type: Database["public"]["Tables"]["nytecoin_ledger"]["Row"]["type"];
          amount: number;
          source_ref: string;
          balance_after: number;
        };
        Update: Partial<Database["public"]["Tables"]["nytecoin_ledger"]["Row"]>;
        Relationships: [];
      };
      nytecoin_catalog_items: {
        Row: {
          id: string;
          category: string;
          name: string;
          description: string | null;
          cost_coins: number;
          active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["nytecoin_catalog_items"]["Row"]> & {
          category: string;
          name: string;
          cost_coins: number;
        };
        Update: Partial<Database["public"]["Tables"]["nytecoin_catalog_items"]["Row"]>;
        Relationships: [];
      };
      gifts: {
        Row: {
          id: string;
          organizer_id: string;
          recipient_id: string | null;
          recipient_contact: string | null;
          recipient_name: string | null;
          occasion: string | null;
          tier: "silver" | "gold" | "platinum" | "diamond" | null;
          target_amount: number;
          balance: number;
          balance_currency: string;
          status:
            | "draft"
            | "funding"
            | "funded"
            | "locked"
            | "redeemed"
            | "expired"
            | "canceled"
            | "refunded"
            | "active"
            | "declined";
          venue_lock: string | null;
          deadline: string | null;
          deadline_behavior: "activate_partial" | "require_full";
          activated_at: string | null;
          notified_at: string | null;
          message: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["gifts"]["Row"]> & {
          organizer_id: string;
          target_amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["gifts"]["Row"]>;
        Relationships: [];
      };
      contributions: {
        Row: {
          id: string;
          gift_id: string;
          contributor_id: string | null;
          fiat_amount: number;
          source_currency: string;
          source_method: string | null;
          processor_ref: string;
          note: string | null;
          status: "pending" | "succeeded" | "failed" | "refunded";
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["contributions"]["Row"]> & {
          gift_id: string;
          fiat_amount: number;
          processor_ref: string;
        };
        Update: Partial<Database["public"]["Tables"]["contributions"]["Row"]>;
        Relationships: [];
      };
      ledger_entries: {
        Row: {
          id: string;
          gift_id: string;
          type: "contribution" | "redemption" | "refund" | "adjustment" | "settlement";
          amount: number;
          currency: string;
          balance_after: number;
          ref: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["ledger_entries"]["Row"]> & {
          gift_id: string;
          type: Database["public"]["Tables"]["ledger_entries"]["Row"]["type"];
          amount: number;
          balance_after: number;
          ref: string;
        };
        Update: Partial<Database["public"]["Tables"]["ledger_entries"]["Row"]>;
        Relationships: [];
      };
      redemption_tokens: {
        Row: {
          id: string;
          gift_id: string;
          token: string;
          expires_at: string;
          used_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["redemption_tokens"]["Row"]> & {
          gift_id: string;
          token: string;
          expires_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["redemption_tokens"]["Row"]>;
        Relationships: [];
      };
      redemptions: {
        Row: {
          id: string;
          gift_id: string;
          vendor_id: string;
          staff_id: string | null;
          bill_amount: number;
          discount_applied: number;
          drawdown_amount: number;
          idempotency_key: string;
          status: "approved" | "declined" | "reversed";
          payout_id: string | null;
          settled_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["redemptions"]["Row"]> & {
          gift_id: string;
          vendor_id: string;
          bill_amount: number;
          drawdown_amount: number;
          idempotency_key: string;
        };
        Update: Partial<Database["public"]["Tables"]["redemptions"]["Row"]>;
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          user_id: string;
          vendor_id: string;
          type: string;
          scheduled_for: string;
          status: "requested" | "confirmed" | "completed" | "canceled" | "no_show";
          partner_ref: string | null;
          nytecoin_earned: number;
          final_amount: number | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["bookings"]["Row"]> & {
          user_id: string;
          vendor_id: string;
          type: string;
          scheduled_for: string;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Row"]>;
        Relationships: [];
      };
      concierge_requests: {
        Row: {
          id: string;
          user_id: string;
          tier: "silver" | "gold" | "platinum" | "diamond";
          category: string;
          details: string | null;
          agent_id: string | null;
          status: "submitted" | "in_progress" | "fulfilled" | "declined" | "canceled";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["concierge_requests"]["Row"]> & {
          user_id: string;
          tier: Database["public"]["Tables"]["concierge_requests"]["Row"]["tier"];
          category: string;
        };
        Update: Partial<Database["public"]["Tables"]["concierge_requests"]["Row"]>;
        Relationships: [];
      };
      payouts: {
        Row: {
          id: string;
          vendor_id: string;
          amount: number;
          currency: string;
          method: string | null;
          batch_id: string | null;
          processor_ref: string | null;
          status: "pending" | "in_transit" | "paid" | "failed" | "canceled";
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["payouts"]["Row"]> & {
          vendor_id: string;
          amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["payouts"]["Row"]>;
        Relationships: [];
      };
      disputes: {
        Row: {
          id: string;
          redemption_id: string | null;
          raised_by: string;
          reason: string;
          status: "open" | "investigating" | "resolved" | "rejected";
          resolution_note: string | null;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["disputes"]["Row"]> & {
          raised_by: string;
          reason: string;
        };
        Update: Partial<Database["public"]["Tables"]["disputes"]["Row"]>;
        Relationships: [];
      };
      gift_waitlist: {
        Row: {
          id: string;
          email: string;
          phone: string | null;
          referrer: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["gift_waitlist"]["Row"]> & {
          email: string;
        };
        Update: Partial<Database["public"]["Tables"]["gift_waitlist"]["Row"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
  app: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: {
      get_public_gift: {
        Args: { p_gift_id: string };
        Returns: {
          id: string;
          recipient_name: string | null;
          occasion: string | null;
          tier: "silver" | "gold" | "platinum" | "diamond" | null;
          target_amount: number;
          balance: number;
          balance_currency: string;
          status:
            | "draft"
            | "funding"
            | "funded"
            | "locked"
            | "redeemed"
            | "expired"
            | "canceled"
            | "refunded"
            | "active"
            | "declined";
          deadline: string | null;
          message: string | null;
          created_at: string;
          venue_name: string | null;
          is_claimed: boolean;
        }[];
      };
      record_contribution: {
        Args: {
          p_gift_id: string;
          p_contributor_id: string | null;
          p_fiat_amount: number;
          p_source_currency: string;
          p_source_method: string | null;
          p_processor_ref: string;
          p_note: string | null;
        };
        Returns: Database["public"]["Tables"]["contributions"]["Row"];
      };
      record_refund: {
        Args: {
          p_gift_id: string;
          p_contribution_id: string;
          p_processor_ref: string;
        };
        Returns: Database["public"]["Tables"]["ledger_entries"]["Row"];
      };
      get_public_staff_invite: {
        Args: { p_token: string };
        Returns: {
          vendor_name: string;
          role: "scan_only";
          phone_last4: string;
          expires_at: string;
          is_valid: boolean;
        }[];
      };
      redeem: {
        Args: {
          p_gift_id: string;
          p_token: string;
          p_vendor_id: string;
          p_bill_amount: number;
          p_idempotency_key: string;
          p_discount_applied?: number;
        };
        Returns: Database["public"]["Tables"]["redemptions"]["Row"];
      };
      get_active_vendor_offer: {
        Args: { p_vendor_id: string; p_tier: "silver" | "gold" | "platinum" | "diamond" };
        Returns: Database["public"]["Tables"]["vendor_offers"]["Row"];
      };
      create_vendor_payout: {
        Args: { p_vendor_id: string };
        Returns: Database["public"]["Tables"]["payouts"]["Row"] | null;
      };
      accrue_nytecoin: {
        Args: { p_user_id: string; p_base_amount: number; p_source_ref: string };
        Returns: Database["public"]["Tables"]["nytecoin_ledger"]["Row"];
      };
      list_public_vendors: {
        Args: { p_category: string };
        Returns: {
          id: string;
          name: string;
          category: string | null;
          hours: Json | null;
          photo_urls: string[];
        }[];
      };
      redeem_nytecoin: {
        Args: { p_user_id: string; p_catalog_item_id: string; p_idempotency_key: string };
        Returns: Database["public"]["Tables"]["nytecoin_ledger"]["Row"];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
