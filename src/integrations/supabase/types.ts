export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      allowed_email_domains: {
        Row: {
          domain: string
        }
        ComputedFields: never
        Insert: {
          domain: string
        }
        Update: {
          domain?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          aksi: string
          data_sebelum: Json | null
          data_sesudah: Json | null
          guru_id: string
          id: string
          user_id: string | null
          waktu: string
        }
        ComputedFields: never
        Insert: {
          aksi: string
          data_sebelum?: Json | null
          data_sesudah?: Json | null
          guru_id: string
          id?: string
          user_id?: string | null
          waktu?: string
        }
        Update: {
          aksi?: string
          data_sebelum?: Json | null
          data_sesudah?: Json | null
          guru_id?: string
          id?: string
          user_id?: string | null
          waktu?: string
        }
        Relationships: []
      }
      berkas: {
        Row: {
          created_at: string
          diunggah_oleh: string | null
          id: string
          nama: string
          path: string
          tipe: string
          ukuran: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diunggah_oleh?: string | null
          id?: string
          nama: string
          path: string
          tipe?: string
          ukuran?: number
        }
        Update: {
          created_at?: string
          diunggah_oleh?: string | null
          id?: string
          nama?: string
          path?: string
          tipe?: string
          ukuran?: number
        }
        Relationships: []
      }
      certificate_templates: {
        Row: {
          font_size: number
          id: boolean
          name_x: number
          name_y: number
          path: string
          text_color: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          font_size?: number
          id?: boolean
          name_x?: number
          name_y?: number
          path: string
          text_color?: string
          updated_at?: string
        }
        Update: {
          font_size?: number
          id?: boolean
          name_x?: number
          name_y?: number
          path?: string
          text_color?: string
          updated_at?: string
        }
        Relationships: []
      }
      guru: {
        Row: {
          created_at: string
          diubah_oleh: string | null
          email: string
          id: string
          nama: string
          sekolah: string | null
          status_sertifikat: Database["public"]["Enums"]["certificate_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diubah_oleh?: string | null
          email: string
          id?: string
          nama: string
          sekolah?: string | null
          status_sertifikat?: Database["public"]["Enums"]["certificate_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          diubah_oleh?: string | null
          email?: string
          id?: string
          nama?: string
          sekolah?: string | null
          status_sertifikat?: Database["public"]["Enums"]["certificate_status"]
          updated_at?: string
        }
        Relationships: []
      }
      initial_setup: {
        Row: {
          claimed: boolean
          id: boolean
        }
        ComputedFields: never
        Insert: {
          claimed?: boolean
          id?: boolean
        }
        Update: {
          claimed?: boolean
          id?: boolean
        }
        Relationships: []
      }
      pengumuman: {
        Row: {
          created_at: string
          dibuat_oleh: string | null
          id: string
          isi: string
          judul: string
          penting: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dibuat_oleh?: string | null
          id?: string
          isi?: string
          judul: string
          penting?: boolean
        }
        Update: {
          created_at?: string
          dibuat_oleh?: string | null
          id?: string
          isi?: string
          judul?: string
          penting?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          display_name?: string
          id: string
        }
        Update: {
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          active: boolean
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          active?: boolean
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "operator" | "viewer"
      certificate_status: "Berhak" | "Tidak Berhak"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "operator", "viewer"],
      certificate_status: ["Berhak", "Tidak Berhak"],
    },
  },
} as const
