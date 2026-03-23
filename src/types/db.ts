export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      clinics: {
        Row: {
          id: string;
          name: string;
          slug: string;
          phone: string | null;
          address: string | null;
          timezone: string;
          avg_consult_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          phone?: string | null;
          address?: string | null;
          timezone?: string;
          avg_consult_minutes?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["clinics"]["Insert"]>;
      };
      users: {
        Row: {
          id: string;
          clinic_id: string | null;
          full_name: string | null;
          phone: string | null;
          role: "admin" | "receptionist" | "doctor";
          created_at: string;
        };
        Insert: {
          id: string;
          clinic_id?: string | null;
          full_name?: string | null;
          phone?: string | null;
          role: "admin" | "receptionist" | "doctor";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      patients: {
        Row: {
          id: string;
          clinic_id: string;
          full_name: string;
          phone: string;
          gender: "male" | "female" | "other" | null;
          dob: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          clinic_id: string;
          full_name: string;
          phone: string;
          gender?: "male" | "female" | "other" | null;
          dob?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["patients"]["Insert"]>;
      };
      appointments: {
        Row: {
          id: string;
          clinic_id: string;
          patient_id: string;
          appointment_date: string;
          slot_time: string | null;
          status: "booked" | "arrived" | "completed" | "cancelled" | "no_show";
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          clinic_id: string;
          patient_id: string;
          appointment_date: string;
          slot_time?: string | null;
          status?: "booked" | "arrived" | "completed" | "cancelled" | "no_show";
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["appointments"]["Insert"]>;
      };
      queue_entries: {
        Row: {
          id: string;
          clinic_id: string;
          patient_id: string;
          appointment_id: string | null;
          queue_date: string;
          token_prefix: string;
          token_number: number;
          token_display: string;
          source: "walk_in" | "appointment";
          status:
            | "waiting"
            | "called"
            | "in_consultation"
            | "hold"
            | "completed"
            | "cancelled"
            | "skipped";
          priority: number;
          estimated_wait_minutes: number;
          checked_in_at: string;
          called_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          clinic_id: string;
          patient_id: string;
          appointment_id?: string | null;
          queue_date?: string;
          token_prefix?: string;
          token_number: number;
          token_display: string;
          source: "walk_in" | "appointment";
          status?: "waiting" | "called" | "in_consultation" | "hold" | "completed" | "cancelled" | "skipped";
          priority?: number;
          estimated_wait_minutes?: number;
          checked_in_at?: string;
          called_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["queue_entries"]["Insert"]>;
      };
      payments: {
        Row: {
          id: string;
          clinic_id: string;
          patient_id: string;
          queue_entry_id: string | null;
          amount: number;
          mode: "cash" | "upi" | "card" | "online";
          status: "paid" | "pending" | "failed";
          razorpay_payment_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          clinic_id: string;
          patient_id: string;
          queue_entry_id?: string | null;
          amount: number;
          mode: "cash" | "upi" | "card" | "online";
          status?: "paid" | "pending" | "failed";
          razorpay_payment_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          clinic_id: string;
          patient_id: string | null;
          queue_entry_id: string | null;
          type: string;
          channel: "whatsapp" | "sms";
          payload: Json | null;
          status: "pending" | "sent" | "failed";
          attempts: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          clinic_id: string;
          patient_id?: string | null;
          queue_entry_id?: string | null;
          type: string;
          channel: "whatsapp" | "sms";
          payload?: Json | null;
          status?: "pending" | "sent" | "failed";
          attempts?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
    };
  };
}

// Convenience row types
export type Clinic = Database["public"]["Tables"]["clinics"]["Row"];
export type UserProfile = Database["public"]["Tables"]["users"]["Row"];
export type Patient = Database["public"]["Tables"]["patients"]["Row"];
export type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
export type QueueEntry = Database["public"]["Tables"]["queue_entries"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
