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
          legal_name: string | null;
          website_url: string | null;
          support_phone: string | null;
          addresses: string[];
          bio: string | null;
          logo_url: string | null;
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
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          href: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          href?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Row"]>;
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
      deals: {
        Row: {
          id: string;
          vendor_id: string;
          headline: string;
          whats_included: string[];
          original_price: number;
          promo_price: number;
          inventory_cap: number | null;
          max_per_user: number;
          expires_at: string;
          blackout_dates: string[];
          min_age: number | null;
          booking_requirements: string | null;
          location_restrictions: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["deals"]["Row"]> & {
          vendor_id: string;
          headline: string;
          original_price: number;
          promo_price: number;
          expires_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["deals"]["Row"]>;
        Relationships: [];
      };
      deal_claims: {
        Row: {
          id: string;
          deal_id: string;
          user_id: string;
          code: string;
          request_id: string;
          status: "claimed" | "redeemed";
          claimed_at: string;
          redeemed_at: string | null;
          redeemed_by: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["deal_claims"]["Row"]> & {
          deal_id: string;
          user_id: string;
          request_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["deal_claims"]["Row"]>;
        Relationships: [];
      };
      store_items: {
        Row: {
          id: string;
          vendor_id: string;
          name: string;
          description: string | null;
          price: number;
          active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["store_items"]["Row"]> & {
          vendor_id: string;
          name: string;
          price: number;
        };
        Update: Partial<Database["public"]["Tables"]["store_items"]["Row"]>;
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          store_item_id: string;
          quantity: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["cart_items"]["Row"]> & {
          user_id: string;
          store_item_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["cart_items"]["Row"]>;
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          vendor_id: string;
          buyer_id: string;
          is_gift: boolean;
          recipient_name: string | null;
          recipient_contact: string | null;
          total_amount: number;
          currency: string;
          status: "pending" | "paid" | "preparing" | "ready" | "fulfilled" | "canceled";
          processor_ref: string | null;
          nytecoin_earned: number;
          payout_id: string | null;
          settled_at: string | null;
          created_at: string;
          paid_at: string | null;
          fulfilled_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["orders"]["Row"]> & {
          vendor_id: string;
          buyer_id: string;
          total_amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Row"]>;
        Relationships: [];
      };
      recently_viewed: {
        Row: {
          id: string;
          user_id: string;
          vendor_id: string;
          viewed_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["recently_viewed"]["Row"]> & {
          user_id: string;
          vendor_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["recently_viewed"]["Row"]>;
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          store_item_id: string | null;
          name: string;
          unit_price: number;
          quantity: number;
        };
        Insert: Partial<Database["public"]["Tables"]["order_items"]["Row"]> & {
          order_id: string;
          name: string;
          unit_price: number;
          quantity: number;
        };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Row"]>;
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
      claim_deal: {
        Args: { p_user_id: string; p_deal_id: string; p_request_id: string };
        Returns: Database["public"]["Tables"]["deal_claims"]["Row"];
      };
      redeem_deal_claim: {
        Args: { p_code: string; p_vendor_id: string; p_staff_user_id: string; p_local_date: string };
        Returns: { claim_id: string; redeemed_at: string; already_redeemed: boolean }[];
      };
      list_my_deal_claims: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          code: string;
          status: "claimed" | "redeemed";
          claimed_at: string;
          redeemed_at: string | null;
          headline: string;
          promo_price: number;
          original_price: number;
          expires_at: string;
          blackout_dates: string[];
          vendor_name: string;
        }[];
      };
      list_public_vendors: {
        Args: { p_category: string };
        Returns: {
          id: string;
          name: string;
          category: string | null;
          hours: Json | null;
          photo_urls: string[];
          tier_eligibility: ("silver" | "gold" | "platinum" | "diamond")[];
          created_at: string;
        }[];
      };
      redeem_nytecoin: {
        Args: { p_user_id: string; p_catalog_item_id: string; p_idempotency_key: string };
        Returns: Database["public"]["Tables"]["nytecoin_ledger"]["Row"];
      };
      get_public_vendor: {
        Args: { p_vendor_id: string };
        Returns: {
          id: string;
          name: string;
          category: string | null;
          hours: Json | null;
          photo_urls: string[];
          tier_eligibility: ("silver" | "gold" | "platinum" | "diamond")[];
          created_at: string;
          logo_url: string | null;
        }[];
      };
      search_public_vendors: {
        Args: { p_query: string };
        Returns: {
          id: string;
          name: string;
          category: string | null;
          hours: Json | null;
          photo_urls: string[];
          tier_eligibility: ("silver" | "gold" | "platinum" | "diamond")[];
          created_at: string;
        }[];
      };
      list_locked_vendors: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          name: string;
          category: string | null;
          photo_urls: string[];
          min_tier: string;
        }[];
      };
      get_public_order: {
        Args: { p_order_id: string };
        Returns: {
          id: string;
          vendor_name: string;
          recipient_name: string | null;
          status: "pending" | "paid" | "preparing" | "ready" | "fulfilled" | "canceled";
          total_amount: number;
          currency: string;
          items: { name: string; quantity: number }[] | null;
          created_at: string;
        }[];
      };
      update_profile: {
        Args: { p_display_name: string; p_city: string };
        Returns: undefined;
      };
      mark_notification_read: {
        Args: { p_notification_id: string };
        Returns: undefined;
      };
      mark_all_notifications_read: {
        Args: Record<string, never>;
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
