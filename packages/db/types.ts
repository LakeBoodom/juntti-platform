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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      _a2_kysymysvaihto_backup_2026_09_16: {
        Row: {
          answers: Json | null
          explanation: string | null
          id: string | null
          question_text: string | null
          slug: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          slug?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          slug?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _audit_backup_20261219: {
        Row: {
          answers: Json | null
          backed_up_at: string | null
          explanation: string | null
          id: string | null
          question_text: string | null
          quiz_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          quiz_id?: string | null
        }
        Update: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          quiz_id?: string | null
        }
        Relationships: []
      }
      _audit_backup_20261226: {
        Row: {
          answers: Json | null
          backed_up_at: string | null
          explanation: string | null
          id: string | null
          question_text: string | null
          quiz_id: string | null
          quiz_title: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          quiz_id?: string | null
          quiz_title?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          quiz_id?: string | null
          quiz_title?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _audit_backup_20261226_b: {
        Row: {
          answers: Json | null
          backed_up_at: string | null
          explanation: string | null
          id: string | null
          question_text: string | null
          quiz_id: string | null
          quiz_title: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          quiz_id?: string | null
          quiz_title?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
          quiz_id?: string | null
          quiz_title?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _audit_vko49_q_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _audit_vko49_quiz_backup_20261206: {
        Row: {
          backed_up_at: string | null
          id: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _avoimet_vko49_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _bieber_yhdistys_q_backup_20261219: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _bieber_yhdistys_quiz_backup_20261219: {
        Row: {
          backed_up_at: string | null
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _cheek_vainelamaa_backup_2026_09_24: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _derby_satakunta_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _derby_satakunta_quiz_backup_20261001: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _difficulty_backup_20260918: {
        Row: {
          correct_option: string | null
          difficulty: string | null
          id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          correct_option?: string | null
          difficulty?: string | null
          id?: string | null
          type?: string | null
        }
        Update: {
          correct_option?: string | null
          difficulty?: string | null
          id?: string | null
          type?: string | null
        }
        Relationships: []
      }
      _difficulty_backup_20260918b: {
        Row: {
          correct_option: string | null
          difficulty: string | null
          id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          correct_option?: string | null
          difficulty?: string | null
          id?: string | null
          type?: string | null
        }
        Update: {
          correct_option?: string | null
          difficulty?: string | null
          id?: string | null
          type?: string | null
        }
        Relationships: []
      }
      _e1_cel_backup_20260927: {
        Row: {
          bio_short: string | null
          birth_date: string | null
          created_at: string | null
          death_date: string | null
          id: string | null
          ig_tilit: string[] | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          platform: string | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          trivia_quiz_id: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _e1_q_backup_20260927: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _e1_quiz_backup_20260927: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _e2_cel_backup_20260927: {
        Row: {
          bio_short: string | null
          birth_date: string | null
          created_at: string | null
          death_date: string | null
          id: string | null
          ig_tilit: string[] | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          platform: string | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          trivia_quiz_id: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _e2_q_backup_20260927: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _e2_quiz_backup_20260927: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _e3_cel_backup_20260927: {
        Row: {
          bio_short: string | null
          birth_date: string | null
          created_at: string | null
          death_date: string | null
          id: string | null
          ig_tilit: string[] | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          platform: string | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          trivia_quiz_id: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _e3_q_backup_20260927: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _e3_quiz_backup_20260927: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _el_q_backup_20260926: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _el_quiz_backup_20260926: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _euroviisu_luonnokset_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _ev_q_backup_20261128: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _ev_quiz_backup_20261128: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _ev_zero_q_backup_20261128: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _ev_zero_quiz_backup_20261128: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_esc_20261127: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_kunnat_20261126: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_kuolleet_ika_20261220: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_maat_20261126: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_niemi_20261220: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_nostalgia_20261206: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_species_20261206: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_speed_20261210: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attr_backup_urheilu_20261122: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_attributes_backup_20261120: {
        Row: {
          as_of: string | null
          attr_key: string | null
          display_value: string | null
          entity_id: string | null
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string | null
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Update: {
          as_of?: string | null
          attr_key?: string | null
          display_value?: string | null
          entity_id?: string | null
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string | null
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string | null
        }
        Relationships: []
      }
      _fact_backup_20260917: {
        Row: {
          fact: string | null
          id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          fact?: string | null
          id?: string | null
          updated_at?: string | null
        }
        Update: {
          fact?: string | null
          id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _fact_ent_backup_esc_20261127: {
        Row: {
          archive_url: string | null
          celebrity_id: string | null
          created_at: string | null
          domain: string | null
          group_key: string | null
          id: string | null
          image_credit: string | null
          image_url: string | null
          kind: string | null
          lat: number | null
          lon: number | null
          name: string | null
          name_partitive: string | null
          official_url: string | null
          prominence: number | null
          role_label: string | null
          show_role: boolean | null
          status: string | null
          tags: string[] | null
          updated_at: string | null
          wiki_url: string | null
          wikidata_id: string | null
        }
        ComputedFields: never
        Insert: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string | null
          image_credit?: string | null
          image_url?: string | null
          kind?: string | null
          lat?: number | null
          lon?: number | null
          name?: string | null
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Update: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string | null
          image_credit?: string | null
          image_url?: string | null
          kind?: string | null
          lat?: number | null
          lon?: number | null
          name?: string | null
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Relationships: []
      }
      _fact_ent_backup_kunnat_20261126: {
        Row: {
          archive_url: string | null
          celebrity_id: string | null
          created_at: string | null
          domain: string | null
          group_key: string | null
          id: string | null
          image_credit: string | null
          image_url: string | null
          kind: string | null
          lat: number | null
          lon: number | null
          name: string | null
          name_partitive: string | null
          official_url: string | null
          prominence: number | null
          role_label: string | null
          show_role: boolean | null
          status: string | null
          tags: string[] | null
          updated_at: string | null
          wiki_url: string | null
          wikidata_id: string | null
        }
        ComputedFields: never
        Insert: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string | null
          image_credit?: string | null
          image_url?: string | null
          kind?: string | null
          lat?: number | null
          lon?: number | null
          name?: string | null
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Update: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string | null
          image_credit?: string | null
          image_url?: string | null
          kind?: string | null
          lat?: number | null
          lon?: number | null
          name?: string | null
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Relationships: []
      }
      _fact_ent_backup_nostalgia_20261206: {
        Row: {
          archive_url: string | null
          celebrity_id: string | null
          created_at: string | null
          domain: string | null
          group_key: string | null
          id: string | null
          image_credit: string | null
          image_url: string | null
          kind: string | null
          lat: number | null
          lon: number | null
          name: string | null
          name_partitive: string | null
          official_url: string | null
          prominence: number | null
          role_label: string | null
          show_role: boolean | null
          status: string | null
          tags: string[] | null
          updated_at: string | null
          wiki_url: string | null
          wikidata_id: string | null
        }
        ComputedFields: never
        Insert: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string | null
          image_credit?: string | null
          image_url?: string | null
          kind?: string | null
          lat?: number | null
          lon?: number | null
          name?: string | null
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Update: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string | null
          image_credit?: string | null
          image_url?: string | null
          kind?: string | null
          lat?: number | null
          lon?: number | null
          name?: string | null
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Relationships: []
      }
      _fact_joulu_20261213: {
        Row: {
          entity_id: string | null
          uusi: boolean | null
        }
        ComputedFields: never
        Insert: {
          entity_id?: string | null
          uusi?: boolean | null
        }
        Update: {
          entity_id?: string | null
          uusi?: boolean | null
        }
        Relationships: []
      }
      _fact_joulu_attr_20261213: {
        Row: {
          attr_key: string | null
          entity_id: string | null
        }
        ComputedFields: never
        Insert: {
          attr_key?: string | null
          entity_id?: string | null
        }
        Update: {
          attr_key?: string | null
          entity_id?: string | null
        }
        Relationships: []
      }
      _fact_kumpi_nostalgia_20261210: {
        Row: {
          entity_id: string | null
        }
        ComputedFields: never
        Insert: {
          entity_id?: string | null
        }
        Update: {
          entity_id?: string | null
        }
        Relationships: []
      }
      _fani_q_backup_20261106: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _fani2_q_backup_20261107: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _faq_page_content_backup_2026_09_16: {
        Row: {
          learn: Json | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          learn?: Json | null
          slug?: string | null
        }
        Update: {
          learn?: Json | null
          slug?: string | null
        }
        Relationships: []
      }
      _fix_q_backup_20260925: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _fix_quiz_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _funktio_oikeudet_backup_20261203: {
        Row: {
          acl: unknown[] | null
          funktio: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          funktio?: string | null
        }
        Update: {
          acl?: unknown[] | null
          funktio?: string | null
        }
        Relationships: []
      }
      _henk_q_backup_20260919: {
        Row: {
          answers: Json | null
          backed_up_at: string | null
          explanation: string | null
          id: string | null
          question_text: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
        }
        Update: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
        }
        Relationships: []
      }
      _henk_q5_backup2_20260919: {
        Row: {
          answers: Json | null
          backed_up_at: string | null
          explanation: string | null
          id: string | null
          question_text: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
        }
        Update: {
          answers?: Json | null
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          question_text?: string | null
        }
        Relationships: []
      }
      _henk_z_backup_20260919: {
        Row: {
          backed_up_at: string | null
          description: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          description?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          backed_up_at?: string | null
          description?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _henkilo_jan_backup_20260921: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _henkilo_jan_backup_20260921_v2: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _henkilo_jan_kielihuolto_backup_20260921: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _henkilo_jan_q_backup_20260921: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _henkilo_jan_q_backup_20260921_v2: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _historia_q_backup_20260924: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _historia_quiz_backup_20260924: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hj_cel_backup_20260927: {
        Row: {
          bio_short: string | null
          birth_date: string | null
          created_at: string | null
          death_date: string | null
          id: string | null
          ig_tilit: string[] | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          platform: string | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          trivia_quiz_id: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _hj_q_backup_20260927: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _hj_quiz_backup_20260927: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hk_cel_backup_20260924: {
        Row: {
          bio_short: string | null
          birth_date: string | null
          created_at: string | null
          death_date: string | null
          id: string | null
          ig_tilit: string[] | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          platform: string | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          trivia_quiz_id: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_short?: string | null
          birth_date?: string | null
          created_at?: string | null
          death_date?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          platform?: string | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _hk_q_backup_20260924: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _hk_quiz_backup_20260924: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hlo10_e1_q_backup_20261113: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e1_quiz_backup_20261113: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hlo10_e1v_q_backup_20261114: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e2_celeb_backup_20261113: {
        Row: {
          bio_intro: string | null
          bio_short: string | null
          birth_date: string | null
          birth_place: string | null
          created_at: string | null
          death_date: string | null
          death_place: string | null
          facts: Json | null
          facts_reviewed_at: string | null
          id: string | null
          ig_tilit: string[] | null
          image_credit: string | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_license: string | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          nickname: string | null
          nimi_elatiivi: string | null
          paivan_sankari: boolean | null
          platform: string | null
          politiikka_roolit: string[] | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          suomalainen: boolean | null
          tiesitko: string | null
          trivia_quiz_id: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_intro?: string | null
          bio_short?: string | null
          birth_date?: string | null
          birth_place?: string | null
          created_at?: string | null
          death_date?: string | null
          death_place?: string | null
          facts?: Json | null
          facts_reviewed_at?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_credit?: string | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_license?: string | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          nickname?: string | null
          nimi_elatiivi?: string | null
          paivan_sankari?: boolean | null
          platform?: string | null
          politiikka_roolit?: string[] | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          suomalainen?: boolean | null
          tiesitko?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_intro?: string | null
          bio_short?: string | null
          birth_date?: string | null
          birth_place?: string | null
          created_at?: string | null
          death_date?: string | null
          death_place?: string | null
          facts?: Json | null
          facts_reviewed_at?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_credit?: string | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_license?: string | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          nickname?: string | null
          nimi_elatiivi?: string | null
          paivan_sankari?: boolean | null
          platform?: string | null
          politiikka_roolit?: string[] | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          suomalainen?: boolean | null
          tiesitko?: string | null
          trivia_quiz_id?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _hlo10_e2_q_backup_20261113: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e2_quiz_backup_20261113: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hlo10_e3_q_backup_20261115: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e3_quiz_backup_20261115: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hlo10_e4_q_backup_20261122: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e4_quiz_backup_20261122: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hlo10_e5_q_backup_20261122: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e5_quiz_backup_20261122: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hlo10_e6_q_backup_20261123: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hlo10_e6_quiz_backup_20261123: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hp_korjaus_q_20261212: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _hp_korjaus_quiz_20261212: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _hw_q_backup_20260929: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _jarjestys_q_backup_20261103: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _jarjestys_uusi_20261103: {
        Row: {
          id: string | null
          nw: number | null
          sid: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          nw?: number | null
          sid?: string | null
          slug?: string | null
        }
        Update: {
          id?: string | null
          nw?: number | null
          sid?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _jk_q_backup_20260925: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _jk_quiz_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _joulu_audit_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _jp_plays_backup_20260926: {
        Row: {
          feedback: number | null
          id: string | null
          platform: string | null
          played_at: string | null
          quiz_id: string | null
          score: number | null
          session_id: string | null
          shared: boolean | null
          total: number | null
        }
        ComputedFields: never
        Insert: {
          feedback?: number | null
          id?: string | null
          platform?: string | null
          played_at?: string | null
          quiz_id?: string | null
          score?: number | null
          session_id?: string | null
          shared?: boolean | null
          total?: number | null
        }
        Update: {
          feedback?: number | null
          id?: string | null
          platform?: string | null
          played_at?: string | null
          quiz_id?: string | null
          score?: number | null
          session_id?: string | null
          shared?: boolean | null
          total?: number | null
        }
        Relationships: []
      }
      _jp_q_backup_20260925: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _jp_q_backup_20260926: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _jp_quiz_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _jp_quiz_backup_20260926: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _jp3_q_backup_20260927: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _jp3_quiz_backup_20260927: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _juhlat_collection_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          id?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _ka_q_backup_20260926: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _ka_quiz_backup_20260926: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kat3_q_backup_20261025: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _kat3_quiz_backup_20261025: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kat4_q_backup_20261025: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _kat4_quiz_backup_20261025: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kaupluonnos_q_backup_20261031: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _kaupluonnos_quiz_backup_20261031: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kaupungit_q_backup_20260923: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _kaupungit_quiz_backup_20260923: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kh_elokuvat_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_historia_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_jaakiekko_q_backup_20260929: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_jalkapallo_q_backup_20260930: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_juhlat_q_backup_20260929: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_juhlat_quiz_backup_20260929: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kh_juntti_q_backup_20261003: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_kaupungit_q_backup_20260929: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_kulttuuri_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_luonto_q_backup_20260929: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_matkakohteet_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_musiikki_q_backup_20260930: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_raikkonen_q_backup_20261002: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_tiede_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_tunnetut_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_tv_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kh_urheilu_q_backup_20261001: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _kieli_vko49_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _kookoo_q_backup_20261020: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _kookoo_quiz_backup_20261020: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _krista_tags_backup_20260919: {
        Row: {
          backed_up_at: string | null
          id: string | null
          slug: string | null
          tags: string[] | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          slug?: string | null
          tags?: string[] | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          slug?: string | null
          tags?: string[] | null
        }
        Relationships: []
      }
      _ku_q_backup_20260924: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _ku_quiz_backup_20260924: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _kult_vuodet_backup_20261014: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _kumpi_visakysymykset_backup_20261120: {
        Row: {
          created_at: string | null
          huomio: string | null
          id: string | null
          kysymys: string | null
          oikea: string | null
          oikea_fakta: string | null
          question_id: string | null
          status: string | null
          teemat: string[] | null
          vaara: string | null
          vaara_fakta: string | null
          vaikeus: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          huomio?: string | null
          id?: string | null
          kysymys?: string | null
          oikea?: string | null
          oikea_fakta?: string | null
          question_id?: string | null
          status?: string | null
          teemat?: string[] | null
          vaara?: string | null
          vaara_fakta?: string | null
          vaikeus?: string | null
        }
        Update: {
          created_at?: string | null
          huomio?: string | null
          id?: string | null
          kysymys?: string | null
          oikea?: string | null
          oikea_fakta?: string | null
          question_id?: string | null
          status?: string | null
          teemat?: string[] | null
          vaara?: string | null
          vaara_fakta?: string | null
          vaikeus?: string | null
        }
        Relationships: []
      }
      _kumpi_visakysymykset_backup_20261122: {
        Row: {
          created_at: string | null
          huomio: string | null
          id: string | null
          kysymys: string | null
          oikea: string | null
          oikea_fakta: string | null
          question_id: string | null
          status: string | null
          teemat: string[] | null
          vaara: string | null
          vaara_fakta: string | null
          vaikeus: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          huomio?: string | null
          id?: string | null
          kysymys?: string | null
          oikea?: string | null
          oikea_fakta?: string | null
          question_id?: string | null
          status?: string | null
          teemat?: string[] | null
          vaara?: string | null
          vaara_fakta?: string | null
          vaikeus?: string | null
        }
        Update: {
          created_at?: string | null
          huomio?: string | null
          id?: string | null
          kysymys?: string | null
          oikea?: string | null
          oikea_fakta?: string | null
          question_id?: string | null
          status?: string | null
          teemat?: string[] | null
          vaara?: string | null
          vaara_fakta?: string | null
          vaikeus?: string | null
        }
        Relationships: []
      }
      _leipoo_backup_20260919: {
        Row: {
          answers: Json | null
          explanation: string | null
          f1: string | null
          f2: string | null
          kind: string | null
          ref: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          explanation?: string | null
          f1?: string | null
          f2?: string | null
          kind?: string | null
          ref?: string | null
        }
        Update: {
          answers?: Json | null
          explanation?: string | null
          f1?: string | null
          f2?: string | null
          kind?: string | null
          ref?: string | null
        }
        Relationships: []
      }
      _lu_q_backup_20260926: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _lu_quiz_backup_20260926: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _lucia_korjaus_q_20261213: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _luonto_era1_backup_20261023: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _luonto_era2_backup_20261023: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _luonto_era3_backup_20261023: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _luonto_learn_backup_20260924: {
        Row: {
          id: string | null
          learn: Json | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          learn?: Json | null
          title?: string | null
        }
        Update: {
          id?: string | null
          learn?: Json | null
          title?: string | null
        }
        Relationships: []
      }
      _luonto_mk_sp_backup_20261023: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _luonto_q_backup_20260923: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _luonto_quiz_backup_20260923: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _maantieto2_q_backup_20261027: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _maantieto2_quiz_backup_20261027: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _majakat_q_backup_20261020: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _majakat_quiz_backup_20261020: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _masked_backup_20260919: {
        Row: {
          answers: Json | null
          explanation: string | null
          f1: string | null
          f2: string | null
          kind: string | null
          ref: string | null
          so: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          explanation?: string | null
          f1?: string | null
          f2?: string | null
          kind?: string | null
          ref?: string | null
          so?: number | null
        }
        Update: {
          answers?: Json | null
          explanation?: string | null
          f1?: string | null
          f2?: string | null
          kind?: string | null
          ref?: string | null
          so?: number | null
        }
        Relationships: []
      }
      _mt_q_backup_20260924: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _mt_quiz_backup_20260924: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _mu1_q_backup_20260925: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _mu1_quiz_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _mu2_q_backup_20260925: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _mu2_quiz_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _myrsky_q_backup_20261026: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _myrsky_quiz_backup_20261026: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _niskanen_sotku_backup_20261115: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _nostalgia_kuvat_20261209: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _nostalgia_kuvat_20261210: {
        Row: {
          display_title: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          id: string | null
          korttinimi: string | null
          otettu: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          id?: string | null
          korttinimi?: string | null
          otettu?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          id?: string | null
          korttinimi?: string | null
          otettu?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _nostalgia_luonnokset_backup_20261207: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _nostalgia_tag_20261209: {
        Row: {
          id: string | null
          section_tags: string[] | null
          slug: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          section_tags?: string[] | null
          slug?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string | null
          section_tags?: string[] | null
          slug?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _numero_vinouma_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          newv: number | null
          oldv: number | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          newv?: number | null
          oldv?: number | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          newv?: number | null
          oldv?: number | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _nylonbeat_backup_20260919: {
        Row: {
          answers: Json | null
          explanation: string | null
          f1: string | null
          f2: string | null
          kind: string | null
          ref: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          explanation?: string | null
          f1?: string | null
          f2?: string | null
          kind?: string | null
          ref?: string | null
        }
        Update: {
          answers?: Json | null
          explanation?: string | null
          f1?: string | null
          f2?: string | null
          kind?: string | null
          ref?: string | null
        }
        Relationships: []
      }
      _oikeudet_backup_20261202: {
        Row: {
          acl: unknown[] | null
          laji: string | null
          nimi: string | null
          sarake: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          laji?: string | null
          nimi?: string | null
          sarake?: string | null
        }
        Update: {
          acl?: unknown[] | null
          laji?: string | null
          nimi?: string | null
          sarake?: string | null
        }
        Relationships: []
      }
      _oprah_korjaus_q_20261211: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _oprah_korjaus_quiz_20261211: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _otsikko_a3_muutlajit_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_b_kaupungit_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_b_megat_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_c1_luonto_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_c2_kulttuuri_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_c3_elokuvat_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_c4_historia_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_d_henkilot_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _otsikko_e_maantieto_backup_2026_09_16: {
        Row: {
          display_title: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          display_title?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _oulu_visa_q_backup_20261004: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _oulu_visa_quiz_backup_20261004: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _paakaupunkiseutu_tag_backup_20261031: {
        Row: {
          id: string | null
          section_tags: string[] | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          section_tags?: string[] | null
          slug?: string | null
        }
        Update: {
          id?: string | null
          section_tags?: string[] | null
          slug?: string | null
        }
        Relationships: []
      }
      _paikka_sulkeet_backup_20261206: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _pallo_q_backup_20261101: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _pallo_quiz_backup_20261101: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _pol_visat_q_backup_20261006: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _pol_visat_quiz_backup_20261006: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _pos_backup_20260924: {
        Row: {
          answers: Json | null
          category: string | null
          id: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          category?: string | null
          id?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          category?: string | null
          id?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _qa_korjaus_20261207: {
        Row: {
          id: string | null
          mo: number | null
          nm: string | null
          old: string | null
          setmo: boolean | null
          tun: number | null
          yr: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          mo?: number | null
          nm?: string | null
          old?: string | null
          setmo?: boolean | null
          tun?: number | null
          yr?: number | null
        }
        Update: {
          id?: string | null
          mo?: number | null
          nm?: string | null
          old?: string | null
          setmo?: boolean | null
          tun?: number | null
          yr?: number | null
        }
        Relationships: []
      }
      _qa_poisto_20261207: {
        Row: {
          id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
        }
        Update: {
          id?: string | null
        }
        Relationships: []
      }
      _qa_poisto_nimet_20261207: {
        Row: {
          id: string | null
          name: string | null
          yr: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          name?: string | null
          yr?: number | null
        }
        Update: {
          id?: string | null
          name?: string | null
          yr?: number | null
        }
        Relationships: []
      }
      _questions_backup_20261217: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261217_k2: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261217_k3: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
          visa_description: string | null
          visa_title: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_description?: string | null
          visa_title?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_description?: string | null
          visa_title?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261217_k4: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
          visa_description: string | null
          visa_slug: string | null
          visa_title: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_description?: string | null
          visa_slug?: string | null
          visa_title?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_description?: string | null
          visa_slug?: string | null
          visa_title?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261217_k5: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
          visa_description: string | null
          visa_slug: string | null
          visa_teaser: string | null
          visa_title: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_description?: string | null
          visa_slug?: string | null
          visa_teaser?: string | null
          visa_title?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_description?: string | null
          visa_slug?: string | null
          visa_teaser?: string | null
          visa_title?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261218_k5: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
          visa_slug: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_slug?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_slug?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261218_k6: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
          visa_slug: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_slug?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
          visa_slug?: string | null
        }
        Relationships: []
      }
      _questions_backup_20261225_vaikeusaudit: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          varmuuskopioitu: string | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          varmuuskopioitu?: string | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          varmuuskopioitu?: string | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _rinne_korjaus_celeb_20261211: {
        Row: {
          bio_intro: string | null
          bio_short: string | null
          birth_date: string | null
          birth_place: string | null
          created_at: string | null
          death_date: string | null
          death_place: string | null
          facts: Json | null
          facts_reviewed_at: string | null
          id: string | null
          ig_tilit: string[] | null
          image_credit: string | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_license: string | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string | null
          nickname: string | null
          nimi_elatiivi: string | null
          paivan_sankari: boolean | null
          platform: string | null
          politiikka_roolit: string[] | null
          priority: number | null
          role: string | null
          ryhma: string | null
          site_id: string | null
          slug: string | null
          suomalainen: boolean | null
          tiesitko: string | null
          trivia_quiz_id: string | null
          updated_at: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_intro?: string | null
          bio_short?: string | null
          birth_date?: string | null
          birth_place?: string | null
          created_at?: string | null
          death_date?: string | null
          death_place?: string | null
          facts?: Json | null
          facts_reviewed_at?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_credit?: string | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_license?: string | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          nickname?: string | null
          nimi_elatiivi?: string | null
          paivan_sankari?: boolean | null
          platform?: string | null
          politiikka_roolit?: string[] | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          suomalainen?: boolean | null
          tiesitko?: string | null
          trivia_quiz_id?: string | null
          updated_at?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_intro?: string | null
          bio_short?: string | null
          birth_date?: string | null
          birth_place?: string | null
          created_at?: string | null
          death_date?: string | null
          death_place?: string | null
          facts?: Json | null
          facts_reviewed_at?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_credit?: string | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_license?: string | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string | null
          nickname?: string | null
          nimi_elatiivi?: string | null
          paivan_sankari?: boolean | null
          platform?: string | null
          politiikka_roolit?: string[] | null
          priority?: number | null
          role?: string | null
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          suomalainen?: boolean | null
          tiesitko?: string | null
          trivia_quiz_id?: string | null
          updated_at?: string | null
          wikipedia_url?: string | null
        }
        Relationships: []
      }
      _rinne_korjaus_q_20261211: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _rinne_korjaus_quiz_20261211: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _rovaniemi_paavisa_backup_20261110: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _rovaniemi_paavisa_quiz_backup_20261110: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _selko_yleistieto_q_backup_20261029: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _seura_q_backup_20261103: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _seura_quiz_backup_20261103: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _stage_0004_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_0509_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_1014_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_1519_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_1729_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_1994_20261207: {
        Row: {
          cat: string | null
          fame: number | null
          m: number | null
          name: string | null
          origin: string | null
          src: string | null
        }
        ComputedFields: never
        Insert: {
          cat?: string | null
          fame?: number | null
          m?: number | null
          name?: string | null
          origin?: string | null
          src?: string | null
        }
        Update: {
          cat?: string | null
          fame?: number | null
          m?: number | null
          name?: string | null
          origin?: string | null
          src?: string | null
        }
        Relationships: []
      }
      _stage_2026_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_3044_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_4554_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_5564_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_6574_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_7584_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_8589_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_9093_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_9599_20261207: {
        Row: {
          area: string | null
          cat: string | null
          m: number | null
          name: string | null
          src: string | null
          t: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Update: {
          area?: string | null
          cat?: string | null
          m?: number | null
          name?: string | null
          src?: string | null
          t?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_animals_20261206: {
        Row: {
          fame: number | null
          grp: string | null
          name: string | null
          sn: string | null
          spd: number | null
          w: number | null
          wr: string | null
        }
        ComputedFields: never
        Insert: {
          fame?: number | null
          grp?: string | null
          name?: string | null
          sn?: string | null
          spd?: number | null
          w?: number | null
          wr?: string | null
        }
        Update: {
          fame?: number | null
          grp?: string | null
          name?: string | null
          sn?: string | null
          spd?: number | null
          w?: number | null
          wr?: string | null
        }
        Relationships: []
      }
      _stage_art_20261123: {
        Row: {
          fin: number | null
          founded: number | null
          nimi: string | null
          qid: string | null
          sales: number | null
          solo: number | null
        }
        ComputedFields: never
        Insert: {
          fin?: number | null
          founded?: number | null
          nimi?: string | null
          qid?: string | null
          sales?: number | null
          solo?: number | null
        }
        Update: {
          fin?: number | null
          founded?: number | null
          nimi?: string | null
          qid?: string | null
          sales?: number | null
          solo?: number | null
        }
        Relationships: []
      }
      _stage_band_nostalgia_20261206: {
        Row: {
          d: number | null
          f: number | null
          fame: number | null
          name: string | null
        }
        ComputedFields: never
        Insert: {
          d?: number | null
          f?: number | null
          fame?: number | null
          name?: string | null
        }
        Update: {
          d?: number | null
          f?: number | null
          fame?: number | null
          name?: string | null
        }
        Relationships: []
      }
      _stage_books_20261206: {
        Row: {
          author: string | null
          fame: number | null
          name: string | null
          origin: string | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          fame?: number | null
          name?: string | null
          origin?: string | null
          y?: number | null
        }
        Update: {
          author?: string | null
          fame?: number | null
          name?: string | null
          origin?: string | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_company_20261206: {
        Row: {
          country: string | null
          fame: number | null
          name: string | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          fame?: number | null
          name?: string | null
          y?: number | null
        }
        Update: {
          country?: string | null
          fame?: number | null
          name?: string | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_esc_20261123: {
        Row: {
          artisti: string | null
          kappale: string | null
          nimi: string | null
          place: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          artisti?: string | null
          kappale?: string | null
          nimi?: string | null
          place?: number | null
          y?: number | null
        }
        Update: {
          artisti?: string | null
          kappale?: string | null
          nimi?: string | null
          place?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_esc_contest_20261127: {
        Row: {
          city: string | null
          country: string | null
          fame: number | null
          n: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          fame?: number | null
          n?: number | null
          y?: number | null
        }
        Update: {
          city?: string | null
          country?: string | null
          fame?: number | null
          n?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_esc_fi_20261127: {
        Row: {
          k: string | null
          n: number | null
          s: string | null
          t: string | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          k?: string | null
          n?: number | null
          s?: string | null
          t?: string | null
          y?: number | null
        }
        Update: {
          k?: string | null
          n?: number | null
          s?: string | null
          t?: string | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_esc_fi_last_20261127: {
        Row: {
          y: number | null
        }
        ComputedFields: never
        Insert: {
          y?: number | null
        }
        Update: {
          y?: number | null
        }
        Relationships: []
      }
      _stage_esc_win_20261127: {
        Row: {
          country: string | null
          fame: number | null
          name: string | null
          pts: number | null
          song: string | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          fame?: number | null
          name?: string | null
          pts?: number | null
          song?: string | null
          y?: number | null
        }
        Update: {
          country?: string | null
          fame?: number | null
          name?: string | null
          pts?: number | null
          song?: string | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_film_20261123: {
        Row: {
          box: number | null
          fin: number | null
          fiw: string | null
          nimi: string | null
          osc: number | null
          qid: string | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          box?: number | null
          fin?: number | null
          fiw?: string | null
          nimi?: string | null
          osc?: number | null
          qid?: string | null
          y?: number | null
        }
        Update: {
          box?: number | null
          fin?: number | null
          fiw?: string | null
          nimi?: string | null
          osc?: number | null
          qid?: string | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_invention_20261206: {
        Row: {
          fame: number | null
          inventor: string | null
          name: string | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          fame?: number | null
          inventor?: string | null
          name?: string | null
          y?: number | null
        }
        Update: {
          fame?: number | null
          inventor?: string | null
          name?: string | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_kumpi_nostalgia_20261210: {
        Row: {
          hakusana: string | null
          kanava: string | null
          kind: string | null
          name: string | null
          pois: string | null
          src: string | null
          tag1: string | null
          tag2: string | null
          tun: number | null
          yr: number | null
        }
        ComputedFields: never
        Insert: {
          hakusana?: string | null
          kanava?: string | null
          kind?: string | null
          name?: string | null
          pois?: string | null
          src?: string | null
          tag1?: string | null
          tag2?: string | null
          tun?: number | null
          yr?: number | null
        }
        Update: {
          hakusana?: string | null
          kanava?: string | null
          kind?: string | null
          name?: string | null
          pois?: string | null
          src?: string | null
          tag1?: string | null
          tag2?: string | null
          tun?: number | null
          yr?: number | null
        }
        Relationships: []
      }
      _stage_kunnat_20261126: {
        Row: {
          koodi: string | null
          maakunta: string | null
          mk: string | null
          nimi: string | null
          vaesto: number | null
        }
        ComputedFields: never
        Insert: {
          koodi?: string | null
          maakunta?: string | null
          mk?: string | null
          nimi?: string | null
          vaesto?: number | null
        }
        Update: {
          koodi?: string | null
          maakunta?: string | null
          mk?: string | null
          nimi?: string | null
          vaesto?: number | null
        }
        Relationships: []
      }
      _stage_maat_20261126: {
        Row: {
          area: number | null
          cap: string | null
          cont: string | null
          cur: string | null
          dr: string | null
          eu: number | null
          gdp: number | null
          hp: string | null
          hpe: number | null
          iso: string | null
          le: number | null
          nato: number | null
          nimi: string | null
          pop: number | null
          qid: string | null
        }
        ComputedFields: never
        Insert: {
          area?: number | null
          cap?: string | null
          cont?: string | null
          cur?: string | null
          dr?: string | null
          eu?: number | null
          gdp?: number | null
          hp?: string | null
          hpe?: number | null
          iso?: string | null
          le?: number | null
          nato?: number | null
          nimi?: string | null
          pop?: number | null
          qid?: string | null
        }
        Update: {
          area?: number | null
          cap?: string | null
          cont?: string | null
          cur?: string | null
          dr?: string | null
          eu?: number | null
          gdp?: number | null
          hp?: string | null
          hpe?: number | null
          iso?: string | null
          le?: number | null
          nato?: number | null
          nimi?: string | null
          pop?: number | null
          qid?: string | null
        }
        Relationships: []
      }
      _stage_ohuet_20261207: {
        Row: {
          kat: string | null
          mo: number | null
          name: string | null
          scope: string | null
          src: string | null
          tun: number | null
          yr: number | null
        }
        ComputedFields: never
        Insert: {
          kat?: string | null
          mo?: number | null
          name?: string | null
          scope?: string | null
          src?: string | null
          tun?: number | null
          yr?: number | null
        }
        Update: {
          kat?: string | null
          mo?: number | null
          name?: string | null
          scope?: string | null
          src?: string | null
          tun?: number | null
          yr?: number | null
        }
        Relationships: []
      }
      _stage_qa_taydennys_20261207: {
        Row: {
          kat: string | null
          mo: number | null
          name: string | null
          scope: string | null
          tun: number | null
          yr: number | null
        }
        ComputedFields: never
        Insert: {
          kat?: string | null
          mo?: number | null
          name?: string | null
          scope?: string | null
          tun?: number | null
          yr?: number | null
        }
        Update: {
          kat?: string | null
          mo?: number | null
          name?: string | null
          scope?: string | null
          tun?: number | null
          yr?: number | null
        }
        Relationships: []
      }
      _stage_seurat_20261123: {
        Row: {
          laji: string | null
          latest: number | null
          nimi: string | null
          titles: number | null
        }
        ComputedFields: never
        Insert: {
          laji?: string | null
          latest?: number | null
          nimi?: string | null
          titles?: number | null
        }
        Update: {
          laji?: string | null
          latest?: number | null
          nimi?: string | null
          titles?: number | null
        }
        Relationships: []
      }
      _stage_song_20261123: {
        Row: {
          art: string | null
          n: number | null
          scope: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          art?: string | null
          n?: number | null
          scope?: string | null
          title?: string | null
        }
        Update: {
          art?: string | null
          n?: number | null
          scope?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _stage_tarina_20261206: {
        Row: {
          k: string | null
          kind: string | null
          name: string | null
          sc: string | null
          t: string | null
        }
        ComputedFields: never
        Insert: {
          k?: string | null
          kind?: string | null
          name?: string | null
          sc?: string | null
          t?: string | null
        }
        Update: {
          k?: string | null
          kind?: string | null
          name?: string | null
          sc?: string | null
          t?: string | null
        }
        Relationships: []
      }
      _stage_tv_20261123: {
        Row: {
          nimi: string | null
          qid: string | null
          seasons: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          nimi?: string | null
          qid?: string | null
          seasons?: number | null
          y?: number | null
        }
        Update: {
          nimi?: string | null
          qid?: string | null
          seasons?: number | null
          y?: number | null
        }
        Relationships: []
      }
      _stage_tv_nostalgia_20261206: {
        Row: {
          ch: string | null
          e: number | null
          ep: number | null
          fame: number | null
          name: string | null
          nost: boolean | null
          s: number | null
        }
        ComputedFields: never
        Insert: {
          ch?: string | null
          e?: number | null
          ep?: number | null
          fame?: number | null
          name?: string | null
          nost?: boolean | null
          s?: number | null
        }
        Update: {
          ch?: string | null
          e?: number | null
          ep?: number | null
          fame?: number | null
          name?: string | null
          nost?: boolean | null
          s?: number | null
        }
        Relationships: []
      }
      _stage_u2: {
        Row: {
          birth: string | null
          bp: string | null
          death: string | null
          fi: string | null
          g: string | null
          games: number | null
          laji: string | null
          nimi: string | null
          ob: number | null
          og: number | null
          oid: string | null
          os: number | null
          qid: string | null
          src: string | null
          wch: string | null
        }
        ComputedFields: never
        Insert: {
          birth?: string | null
          bp?: string | null
          death?: string | null
          fi?: string | null
          g?: string | null
          games?: number | null
          laji?: string | null
          nimi?: string | null
          ob?: number | null
          og?: number | null
          oid?: string | null
          os?: number | null
          qid?: string | null
          src?: string | null
          wch?: string | null
        }
        Update: {
          birth?: string | null
          bp?: string | null
          death?: string | null
          fi?: string | null
          g?: string | null
          games?: number | null
          laji?: string | null
          nimi?: string | null
          ob?: number | null
          og?: number | null
          oid?: string | null
          os?: number | null
          qid?: string | null
          src?: string | null
          wch?: string | null
        }
        Relationships: []
      }
      _stage_u3: {
        Row: {
          birth: string | null
          bp: string | null
          death: string | null
          eid: string | null
          fi: string | null
          g: string | null
          games: number | null
          laji: string | null
          nimi: string | null
          ob: number | null
          og: number | null
          oid: string | null
          os: number | null
          qid: string | null
          rooli: string | null
          src: string | null
          wch: string | null
        }
        ComputedFields: never
        Insert: {
          birth?: string | null
          bp?: string | null
          death?: string | null
          eid?: string | null
          fi?: string | null
          g?: string | null
          games?: number | null
          laji?: string | null
          nimi?: string | null
          ob?: number | null
          og?: number | null
          oid?: string | null
          os?: number | null
          qid?: string | null
          rooli?: string | null
          src?: string | null
          wch?: string | null
        }
        Update: {
          birth?: string | null
          bp?: string | null
          death?: string | null
          eid?: string | null
          fi?: string | null
          g?: string | null
          games?: number | null
          laji?: string | null
          nimi?: string | null
          ob?: number | null
          og?: number | null
          oid?: string | null
          os?: number | null
          qid?: string | null
          rooli?: string | null
          src?: string | null
          wch?: string | null
        }
        Relationships: []
      }
      _stage_urheilu_20261122: {
        Row: {
          raw: string | null
        }
        ComputedFields: never
        Insert: {
          raw?: string | null
        }
        Update: {
          raw?: string | null
        }
        Relationships: []
      }
      _taso_backup_20261107: {
        Row: {
          backup_at: string | null
          id: string | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          backup_at?: string | null
          id?: string | null
          taso?: number | null
        }
        Update: {
          backup_at?: string | null
          id?: string | null
          taso?: number | null
        }
        Relationships: []
      }
      _ti_q_backup_20260926: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
        }
        Relationships: []
      }
      _ti_quiz_backup_20260926: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _tiede_otsikot_backup_20260919: {
        Row: {
          backed_up_at: string | null
          emoji_hint: string | null
          id: string | null
          slug: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          emoji_hint?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Update: {
          backed_up_at?: string | null
          emoji_hint?: string | null
          id?: string | null
          slug?: string | null
          title?: string | null
        }
        Relationships: []
      }
      _tiede_teknologia_image_url_backup_20260919: {
        Row: {
          backed_up_at: string | null
          id: string | null
          image_url: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          image_url?: string | null
          slug?: string | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          image_url?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _ttk_backup_20260919: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _ttk_quiz_backup_20260919: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _turku_kaarina_backup_20261111: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _tv_q_backup_20260924: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _tv_quiz_backup_20260924: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _ur_q_backup_20260925: {
        Row: {
          answers: Json | null
          created_at: string | null
          explanation: string | null
          id: string | null
          image_url: string | null
          question_text: string | null
          quiz_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          explanation?: string | null
          id?: string | null
          image_url?: string | null
          question_text?: string | null
          quiz_id?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      _ur_quiz_backup_20260925: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          learn: Json | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          learn?: Json | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _urheilu_1511_q_backup: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _urheilu_1511_quiz_backup: {
        Row: {
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _vaikeus_backup_20261219: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _vaikeus_kalenteri_backup_20261219: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _vaikeus_luonto_backup_20261219: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      _vanhat_korjaukset_backup_20261109: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      aanivisa_viikot: {
        Row: {
          aani_idt: string[]
          created_at: string
          id: string
          iso_viikko: number
          iso_vuosi: number
          ryhma: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          aani_idt: string[]
          created_at?: string
          id?: string
          iso_viikko: number
          iso_vuosi: number
          ryhma: string
          site_id: string
        }
        Update: {
          aani_idt?: string[]
          created_at?: string
          id?: string
          iso_viikko?: number
          iso_vuosi?: number
          ryhma?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aanivisa_viikot_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      aanivisat: {
        Row: {
          aani_havainto_url: string | null
          aani_lahde_url: string
          aani_lisenssi: string
          aani_maa: string | null
          aani_tekija: string
          aaniryhma: string | null
          aanityyppi: string | null
          active: boolean
          alt_answers: string[]
          audio_url: string
          created_at: string
          distractor_pool: NonNullable<Json>
          fakta: string | null
          id: string
          jakso_s: number
          kesto_s: number | null
          kuva_lahde_url: string | null
          kuva_lisenssi: string | null
          kuva_tekija: string | null
          kuva_url: string | null
          laji: string
          ryhma: string
          similarity_group: string | null
          site_id: string
          sono_ticks: NonNullable<Json>
          sono_url: string
          tauko_s: number
          tieteellinen: string | null
          tunniste: string
          updated_at: string
          vaikeus: string
        }
        ComputedFields: never
        Insert: {
          aani_havainto_url?: string | null
          aani_lahde_url: string
          aani_lisenssi: string
          aani_maa?: string | null
          aani_tekija: string
          aaniryhma?: string | null
          aanityyppi?: string | null
          active?: boolean
          alt_answers?: string[]
          audio_url: string
          created_at?: string
          distractor_pool?: NonNullable<Json>
          fakta?: string | null
          id?: string
          jakso_s: number
          kesto_s?: number | null
          kuva_lahde_url?: string | null
          kuva_lisenssi?: string | null
          kuva_tekija?: string | null
          kuva_url?: string | null
          laji: string
          ryhma: string
          similarity_group?: string | null
          site_id: string
          sono_ticks?: NonNullable<Json>
          sono_url: string
          tauko_s?: number
          tieteellinen?: string | null
          tunniste: string
          updated_at?: string
          vaikeus: string
        }
        Update: {
          aani_havainto_url?: string | null
          aani_lahde_url?: string
          aani_lisenssi?: string
          aani_maa?: string | null
          aani_tekija?: string
          aaniryhma?: string | null
          aanityyppi?: string | null
          active?: boolean
          alt_answers?: string[]
          audio_url?: string
          created_at?: string
          distractor_pool?: NonNullable<Json>
          fakta?: string | null
          id?: string
          jakso_s?: number
          kesto_s?: number | null
          kuva_lahde_url?: string | null
          kuva_lisenssi?: string | null
          kuva_tekija?: string | null
          kuva_url?: string | null
          laji?: string
          ryhma?: string
          similarity_group?: string | null
          site_id?: string
          sono_ticks?: NonNullable<Json>
          sono_url?: string
          tauko_s?: number
          tieteellinen?: string | null
          tunniste?: string
          updated_at?: string
          vaikeus?: string
        }
        Relationships: [
          {
            foreignKeyName: "aanivisat_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      alypelit_tapahtumat: {
        Row: {
          aihe: string | null
          created_at: string
          haaste_paiva: string | null
          id: number
          kanava: string | null
          kesto_s: number | null
          kokoelma: string | null
          kuva: string | null
          lahde: string | null
          max: number | null
          nappi: string | null
          passi: number | null
          peli: string | null
          pisteet: number | null
          tapahtuma: string
          taso: string | null
          tehtava: string | null
          testi: boolean
          tulos_mukana: boolean | null
          versio: number | null
          vierailu_id: string | null
          vihjeet: number | null
          yritys_id: string | null
        }
        ComputedFields: never
        Insert: {
          aihe?: string | null
          created_at?: string
          haaste_paiva?: string | null
          id?: never
          kanava?: string | null
          kesto_s?: number | null
          kokoelma?: string | null
          kuva?: string | null
          lahde?: string | null
          max?: number | null
          nappi?: string | null
          passi?: number | null
          peli?: string | null
          pisteet?: number | null
          tapahtuma: string
          taso?: string | null
          tehtava?: string | null
          testi?: boolean
          tulos_mukana?: boolean | null
          versio?: number | null
          vierailu_id?: string | null
          vihjeet?: number | null
          yritys_id?: string | null
        }
        Update: {
          aihe?: string | null
          created_at?: string
          haaste_paiva?: string | null
          id?: never
          kanava?: string | null
          kesto_s?: number | null
          kokoelma?: string | null
          kuva?: string | null
          lahde?: string | null
          max?: number | null
          nappi?: string | null
          passi?: number | null
          peli?: string | null
          pisteet?: number | null
          tapahtuma?: string
          taso?: string | null
          tehtava?: string | null
          testi?: boolean
          tulos_mukana?: boolean | null
          versio?: number | null
          vierailu_id?: string | null
          vihjeet?: number | null
          yritys_id?: string | null
        }
        Relationships: []
      }
      areyoou_daily_picks: {
        Row: {
          auto: boolean
          created_at: string
          day: string
          edition: string
          test_id: string
        }
        ComputedFields: never
        Insert: {
          auto?: boolean
          created_at?: string
          day: string
          edition: string
          test_id: string
        }
        Update: {
          auto?: boolean
          created_at?: string
          day?: string
          edition?: string
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_daily_picks_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "areyoou_editions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "areyoou_daily_picks_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "areyoou_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_dimensions: {
        Row: {
          id: string
          key: string
          label: string
          sort: number
          test_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          label: string
          sort?: number
          test_id: string
        }
        Update: {
          id?: string
          key?: string
          label?: string
          sort?: number
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_dimensions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "areyoou_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_editions: {
        Row: {
          active: boolean
          code: string
          locale: string
          name: string
          path: string
          sort: number
          timezone: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          locale: string
          name: string
          path: string
          sort?: number
          timezone: string
        }
        Update: {
          active?: boolean
          code?: string
          locale?: string
          name?: string
          path?: string
          sort?: number
          timezone?: string
        }
        Relationships: []
      }
      areyoou_options: {
        Row: {
          effects: NonNullable<Json>
          id: string
          label: string
          media: Json | null
          position: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          effects?: NonNullable<Json>
          id?: string
          label: string
          media?: Json | null
          position: number
          question_id: string
        }
        Update: {
          effects?: NonNullable<Json>
          id?: string
          label?: string
          media?: Json | null
          position?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "areyoou_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_profile_stats_daily: {
        Row: {
          count: number
          day: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day: string
          profile_id: string
        }
        Update: {
          count?: number
          day?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_profile_stats_daily_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "areyoou_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_profiles: {
        Row: {
          card_line: string | null
          description_md: string
          expression: string
          headline: string
          id: string
          look: Json | null
          name: string
          share_line: string | null
          slug: string
          sort: number
          target_vector: NonNullable<Json>
          test_id: string
        }
        ComputedFields: never
        Insert: {
          card_line?: string | null
          description_md: string
          expression?: string
          headline: string
          id?: string
          look?: Json | null
          name: string
          share_line?: string | null
          slug: string
          sort?: number
          target_vector: NonNullable<Json>
          test_id: string
        }
        Update: {
          card_line?: string | null
          description_md?: string
          expression?: string
          headline?: string
          id?: string
          look?: Json | null
          name?: string
          share_line?: string | null
          slug?: string
          sort?: number
          target_vector?: NonNullable<Json>
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_profiles_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "areyoou_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_questions: {
        Row: {
          config: NonNullable<Json>
          id: string
          media: Json | null
          position: number
          prompt: string
          test_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          id?: string
          media?: Json | null
          position: number
          prompt: string
          test_id: string
          type: string
        }
        Update: {
          config?: NonNullable<Json>
          id?: string
          media?: Json | null
          position?: number
          prompt?: string
          test_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "areyoou_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_server_keys: {
        Row: {
          created_at: string
          key_hash: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key_hash: string
          note?: string | null
        }
        Update: {
          created_at?: string
          key_hash?: string
          note?: string | null
        }
        Relationships: []
      }
      areyoou_stats_daily: {
        Row: {
          completes: number
          copies: number
          day: string
          retakes: number
          shares_fb: number
          shares_sms: number
          shares_wa: number
          starts: number
          test_id: string
        }
        ComputedFields: never
        Insert: {
          completes?: number
          copies?: number
          day: string
          retakes?: number
          shares_fb?: number
          shares_sms?: number
          shares_wa?: number
          starts?: number
          test_id: string
        }
        Update: {
          completes?: number
          copies?: number
          day?: string
          retakes?: number
          shares_fb?: number
          shares_sms?: number
          shares_wa?: number
          starts?: number
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_stats_daily_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "areyoou_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_tests: {
        Row: {
          created_at: string
          created_by: string
          cta_label: string | null
          edition: string
          est_minutes: number
          hero_alt: string | null
          hero_bubble: string | null
          hero_image: string | null
          hero_line: string | null
          hero_scene: Json | null
          id: string
          intro_md: string
          meta_description: string
          pair_key: string | null
          percent_dimension: string | null
          percent_labels: Json | null
          publish_at: string | null
          result_mode: string
          season_end_md: string | null
          season_start_md: string | null
          slug: string
          source_ootko_slug: string | null
          status: string
          theme_id: string
          tier: string
          title_display: string
          title_seo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          cta_label?: string | null
          edition: string
          est_minutes?: number
          hero_alt?: string | null
          hero_bubble?: string | null
          hero_image?: string | null
          hero_line?: string | null
          hero_scene?: Json | null
          id?: string
          intro_md?: string
          meta_description: string
          pair_key?: string | null
          percent_dimension?: string | null
          percent_labels?: Json | null
          publish_at?: string | null
          result_mode?: string
          season_end_md?: string | null
          season_start_md?: string | null
          slug: string
          source_ootko_slug?: string | null
          status?: string
          theme_id: string
          tier?: string
          title_display: string
          title_seo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          cta_label?: string | null
          edition?: string
          est_minutes?: number
          hero_alt?: string | null
          hero_bubble?: string | null
          hero_image?: string | null
          hero_line?: string | null
          hero_scene?: Json | null
          id?: string
          intro_md?: string
          meta_description?: string
          pair_key?: string | null
          percent_dimension?: string | null
          percent_labels?: Json | null
          publish_at?: string | null
          result_mode?: string
          season_end_md?: string | null
          season_start_md?: string | null
          slug?: string
          source_ootko_slug?: string | null
          status?: string
          theme_id?: string
          tier?: string
          title_display?: string
          title_seo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_tests_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "areyoou_editions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "areyoou_tests_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "areyoou_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      areyoou_themes: {
        Row: {
          accessory: string | null
          backdrop: string | null
          color_ground: string
          color_on_secondary: string
          color_primary: string
          color_secondary: string
          created_at: string
          cta_label: string
          edition: string
          id: string
          in_nav: boolean
          name: string
          season_dates: NonNullable<Json>
          season_end_md: string | null
          season_start_md: string | null
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          accessory?: string | null
          backdrop?: string | null
          color_ground: string
          color_on_secondary: string
          color_primary: string
          color_secondary: string
          created_at?: string
          cta_label?: string
          edition: string
          id?: string
          in_nav?: boolean
          name: string
          season_dates?: NonNullable<Json>
          season_end_md?: string | null
          season_start_md?: string | null
          slug: string
          sort?: number
        }
        Update: {
          accessory?: string | null
          backdrop?: string | null
          color_ground?: string
          color_on_secondary?: string
          color_primary?: string
          color_secondary?: string
          created_at?: string
          cta_label?: string
          edition?: string
          id?: string
          in_nav?: boolean
          name?: string
          season_dates?: NonNullable<Json>
          season_end_md?: string | null
          season_start_md?: string | null
          slug?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "areyoou_themes_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "areyoou_editions"
            referencedColumns: ["code"]
          },
        ]
      }
      celebrities: {
        Row: {
          bio_intro: string | null
          bio_short: string | null
          birth_date: string
          birth_place: string | null
          created_at: string | null
          death_date: string | null
          death_place: string | null
          facts: Json | null
          facts_reviewed_at: string | null
          id: string
          ig_tilit: string[]
          image_credit: string | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_license: string | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string
          nickname: string | null
          nimi_elatiivi: string | null
          paivan_sankari: boolean
          platform: string | null
          politiikka_roolit: string[] | null
          priority: number | null
          role: string
          ryhma: string | null
          site_id: string | null
          slug: string | null
          suomalainen: boolean | null
          tiesitko: string | null
          trivia_quiz_id: string | null
          updated_at: string | null
          wikipedia_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio_intro?: string | null
          bio_short?: string | null
          birth_date: string
          birth_place?: string | null
          created_at?: string | null
          death_date?: string | null
          death_place?: string | null
          facts?: Json | null
          facts_reviewed_at?: string | null
          id?: string
          ig_tilit?: string[]
          image_credit?: string | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_license?: string | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name: string
          nickname?: string | null
          nimi_elatiivi?: string | null
          paivan_sankari?: boolean
          platform?: string | null
          politiikka_roolit?: string[] | null
          priority?: number | null
          role: string
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          suomalainen?: boolean | null
          tiesitko?: string | null
          trivia_quiz_id?: string | null
          updated_at?: string | null
          wikipedia_url?: string | null
        }
        Update: {
          bio_intro?: string | null
          bio_short?: string | null
          birth_date?: string
          birth_place?: string | null
          created_at?: string | null
          death_date?: string | null
          death_place?: string | null
          facts?: Json | null
          facts_reviewed_at?: string | null
          id?: string
          ig_tilit?: string[]
          image_credit?: string | null
          image_focal_x?: number | null
          image_focal_y?: number | null
          image_license?: string | null
          image_url?: string | null
          intro_text?: string | null
          is_hero?: boolean | null
          laji?: string | null
          name?: string
          nickname?: string | null
          nimi_elatiivi?: string | null
          paivan_sankari?: boolean
          platform?: string | null
          politiikka_roolit?: string[] | null
          priority?: number | null
          role?: string
          ryhma?: string | null
          site_id?: string | null
          slug?: string | null
          suomalainen?: boolean | null
          tiesitko?: string | null
          trivia_quiz_id?: string | null
          updated_at?: string | null
          wikipedia_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "celebrities_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "celebrities_trivia_quiz_id_fkey"
            columns: ["trivia_quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "celebrities_trivia_quiz_id_fkey"
            columns: ["trivia_quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      celebrity_related_quizzes: {
        Row: {
          celebrity_id: string
          created_at: string
          quiz_id: string
          reason: string
          score: number
        }
        ComputedFields: never
        Insert: {
          celebrity_id: string
          created_at?: string
          quiz_id: string
          reason?: string
          score: number
        }
        Update: {
          celebrity_id?: string
          created_at?: string
          quiz_id?: string
          reason?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "celebrity_related_quizzes_celebrity_id_fkey"
            columns: ["celebrity_id"]
            isOneToOne: false
            referencedRelation: "celebrities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "celebrity_related_quizzes_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "celebrity_related_quizzes_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      celebrity_votes: {
        Row: {
          celebrity_id: string
          created_at: string | null
          id: string
          question_type: string
          session_id: string
          vote: string
          vote_date: string
        }
        ComputedFields: never
        Insert: {
          celebrity_id: string
          created_at?: string | null
          id?: string
          question_type: string
          session_id: string
          vote: string
          vote_date?: string
        }
        Update: {
          celebrity_id?: string
          created_at?: string | null
          id?: string
          question_type?: string
          session_id?: string
          vote?: string
          vote_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "celebrity_votes_celebrity_id_fkey"
            columns: ["celebrity_id"]
            isOneToOne: false
            referencedRelation: "celebrities"
            referencedColumns: ["id"]
          },
        ]
      }
      countdown_quizzes: {
        Row: {
          countdown_id: string
          created_at: string
          id: string
          quiz_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          countdown_id: string
          created_at?: string
          id?: string
          quiz_id: string
          sort_order?: number
        }
        Update: {
          countdown_id?: string
          created_at?: string
          id?: string
          quiz_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "countdown_quizzes_countdown_id_fkey"
            columns: ["countdown_id"]
            isOneToOne: false
            referencedRelation: "countdowns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "countdown_quizzes_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "countdown_quizzes_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      countdowns: {
        Row: {
          day: number
          emoji: string | null
          ends_on: string | null
          id: string
          image_url: string | null
          month: number
          name: string
          object_type: string
          platform: string | null
          site_id: string | null
          slug: string
          starts_on: string | null
          tag: string | null
          trivia_quiz_id: string | null
        }
        ComputedFields: never
        Insert: {
          day: number
          emoji?: string | null
          ends_on?: string | null
          id?: string
          image_url?: string | null
          month: number
          name: string
          object_type: string
          platform?: string | null
          site_id?: string | null
          slug: string
          starts_on?: string | null
          tag?: string | null
          trivia_quiz_id?: string | null
        }
        Update: {
          day?: number
          emoji?: string | null
          ends_on?: string | null
          id?: string
          image_url?: string | null
          month?: number
          name?: string
          object_type?: string
          platform?: string | null
          site_id?: string | null
          slug?: string
          starts_on?: string | null
          tag?: string | null
          trivia_quiz_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "countdowns_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "countdowns_trivia_quiz_id_fkey"
            columns: ["trivia_quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "countdowns_trivia_quiz_id_fkey"
            columns: ["trivia_quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_schedule: {
        Row: {
          date: string
          id: string
          platform: string
          quiz_id: string | null
        }
        ComputedFields: never
        Insert: {
          date: string
          id?: string
          platform: string
          quiz_id?: string | null
        }
        Update: {
          date?: string
          id?: string
          platform?: string
          quiz_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_schedule_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_schedule_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_decks: {
        Row: {
          category: string
          created_at: string
          deck_date: string | null
          id: string
          site_id: string
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          deck_date?: string | null
          id?: string
          site_id: string
          slug: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          deck_date?: string | null
          id?: string
          site_id?: string
          slug?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_decks_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_knockout_battles: {
        Row: {
          battle_index: number
          created_at: string
          id: string
          knockout_session_id: string
          option_a_id: string
          option_b_id: string
          round: number
          winner_option_id: string
        }
        ComputedFields: never
        Insert: {
          battle_index: number
          created_at?: string
          id?: string
          knockout_session_id: string
          option_a_id: string
          option_b_id: string
          round: number
          winner_option_id: string
        }
        Update: {
          battle_index?: number
          created_at?: string
          id?: string
          knockout_session_id?: string
          option_a_id?: string
          option_b_id?: string
          round?: number
          winner_option_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_knockout_battles_knockout_session_id_fkey"
            columns: ["knockout_session_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_option_a_id_fkey"
            columns: ["option_a_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_option_stats"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_option_a_id_fkey"
            columns: ["option_a_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_option_b_id_fkey"
            columns: ["option_b_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_option_stats"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_option_b_id_fkey"
            columns: ["option_b_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_winner_option_id_fkey"
            columns: ["winner_option_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_option_stats"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_winner_option_id_fkey"
            columns: ["winner_option_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_options"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_knockout_options: {
        Row: {
          accent_color: string
          bg_color: string
          created_at: string
          id: string
          image_url: string | null
          knockout_id: string
          label: string
          label_genitive: string | null
          letter: string
          position: number
        }
        ComputedFields: never
        Insert: {
          accent_color: string
          bg_color: string
          created_at?: string
          id?: string
          image_url?: string | null
          knockout_id: string
          label: string
          label_genitive?: string | null
          letter: string
          position: number
        }
        Update: {
          accent_color?: string
          bg_color?: string
          created_at?: string
          id?: string
          image_url?: string | null
          knockout_id?: string
          label?: string
          label_genitive?: string | null
          letter?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_knockout_options_knockout_id_fkey"
            columns: ["knockout_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockouts"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_knockout_sessions: {
        Row: {
          completed_at: string
          id: string
          knockout_id: string
          seed: string
          session_id: string
          winner_option_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          knockout_id: string
          seed: string
          session_id: string
          winner_option_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          knockout_id?: string
          seed?: string
          session_id?: string
          winner_option_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_knockout_sessions_knockout_id_fkey"
            columns: ["knockout_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diggaa_knockout_sessions_winner_option_id_fkey"
            columns: ["winner_option_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_option_stats"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "diggaa_knockout_sessions_winner_option_id_fkey"
            columns: ["winner_option_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_options"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_knockouts: {
        Row: {
          category: string
          created_at: string
          id: string
          knockout_date: string | null
          question: string
          site_id: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          knockout_date?: string | null
          question: string
          site_id: string
          slug: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          knockout_date?: string | null
          question?: string
          site_id?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_knockouts_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_polls: {
        Row: {
          category: string
          closes_at: string | null
          created_at: string
          id: string
          option_a: string
          option_b: string
          poll_date: string | null
          question: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          closes_at?: string | null
          created_at?: string
          id?: string
          option_a: string
          option_b: string
          poll_date?: string | null
          question: string
          site_id: string
        }
        Update: {
          category?: string
          closes_at?: string | null
          created_at?: string
          id?: string
          option_a?: string
          option_b?: string
          poll_date?: string | null
          question?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_polls_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_publications: {
        Row: {
          closes_at: string
          content_id: string
          content_type: string
          created_at: string
          duration_preset: string
          featured: boolean
          id: string
          opens_at: string
          site_id: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          closes_at: string
          content_id: string
          content_type: string
          created_at?: string
          duration_preset?: string
          featured?: boolean
          id?: string
          opens_at: string
          site_id: string
          status?: string
          title: string
        }
        Update: {
          closes_at?: string
          content_id?: string
          content_type?: string
          created_at?: string
          duration_preset?: string
          featured?: boolean
          id?: string
          opens_at?: string
          site_id?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_publications_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_swipe_cards: {
        Row: {
          card_type: string
          created_at: string
          deck_id: string
          emblem: string | null
          id: string
          image_url: string | null
          kicker: string | null
          position: number
          subtitle: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          card_type?: string
          created_at?: string
          deck_id: string
          emblem?: string | null
          id?: string
          image_url?: string | null
          kicker?: string | null
          position: number
          subtitle?: string | null
          title: string
        }
        Update: {
          card_type?: string
          created_at?: string
          deck_id?: string
          emblem?: string | null
          id?: string
          image_url?: string | null
          kicker?: string | null
          position?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_swipe_cards_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "diggaa_decks"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_swipe_votes: {
        Row: {
          card_id: string
          choice: string
          id: string
          session_id: string
          voted_at: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          choice: string
          id?: string
          session_id: string
          voted_at?: string
        }
        Update: {
          card_id?: string
          choice?: string
          id?: string
          session_id?: string
          voted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_swipe_votes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "diggaa_swipe_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_votes: {
        Row: {
          choice: string
          id: string
          poll_id: string
          session_id: string
          voted_at: string
        }
        ComputedFields: never
        Insert: {
          choice: string
          id?: string
          poll_id: string
          session_id: string
          voted_at?: string
        }
        Update: {
          choice?: string
          id?: string
          poll_id?: string
          session_id?: string
          voted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diggaa_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "diggaa_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      duel_pair_blocks: {
        Row: {
          attr_key: string
          created_at: string | null
          entity_a: string
          entity_b: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          created_at?: string | null
          entity_a: string
          entity_b: string
          reason?: string | null
        }
        Update: {
          attr_key?: string
          created_at?: string | null
          entity_a?: string
          entity_b?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duel_pair_blocks_entity_a_fkey"
            columns: ["entity_a"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_blocks_entity_a_fkey"
            columns: ["entity_a"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_blocks_entity_a_fkey"
            columns: ["entity_a"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_blocks_entity_b_fkey"
            columns: ["entity_b"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_blocks_entity_b_fkey"
            columns: ["entity_b"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_blocks_entity_b_fkey"
            columns: ["entity_b"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      duel_pair_stats: {
        Row: {
          attr_key: string
          correct: number
          entity_a: string
          entity_b: string
          shown: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          correct?: number
          entity_a: string
          entity_b: string
          shown?: number
          updated_at?: string | null
        }
        Update: {
          attr_key?: string
          correct?: number
          entity_a?: string
          entity_b?: string
          shown?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duel_pair_stats_entity_a_fkey"
            columns: ["entity_a"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_stats_entity_a_fkey"
            columns: ["entity_a"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_stats_entity_a_fkey"
            columns: ["entity_a"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_stats_entity_b_fkey"
            columns: ["entity_b"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_stats_entity_b_fkey"
            columns: ["entity_b"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_pair_stats_entity_b_fkey"
            columns: ["entity_b"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_fact_lies: {
        Row: {
          created_at: string | null
          entity_id: string
          id: string
          lie_kind: string
          source: string | null
          status: string
          text: string
          truth: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          entity_id: string
          id?: string
          lie_kind: string
          source?: string | null
          status?: string
          text: string
          truth: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string | null
          entity_id?: string
          id?: string
          lie_kind?: string
          source?: string | null
          status?: string
          text?: string
          truth?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entity_fact_lies_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_fact_lies_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_fact_lies_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_facts: {
        Row: {
          clue_level: number | null
          created_at: string
          entity_id: string
          fact_type: string
          id: string
          next_review_at: string | null
          notability: number
          source: string
          status: string
          text: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          clue_level?: number | null
          created_at?: string
          entity_id: string
          fact_type: string
          id?: string
          next_review_at?: string | null
          notability?: number
          source: string
          status?: string
          text: string
          verified_at: string
        }
        Update: {
          clue_level?: number | null
          created_at?: string
          entity_id?: string
          fact_type?: string
          id?: string
          next_review_at?: string | null
          notability?: number
          source?: string
          status?: string
          text?: string
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "entity_facts_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_facts_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_facts_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_timeline: {
        Row: {
          created_at: string
          detail: string | null
          entity_id: string
          entry_type: string
          id: string
          linked_entity: string | null
          metric: string | null
          next_review_at: string | null
          notability: number
          num_value: number | null
          season: string | null
          source: string
          value_text: string | null
          verified_at: string
          volatility: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          entity_id: string
          entry_type: string
          id?: string
          linked_entity?: string | null
          metric?: string | null
          next_review_at?: string | null
          notability?: number
          num_value?: number | null
          season?: string | null
          source: string
          value_text?: string | null
          verified_at: string
          volatility?: string
          year: number
        }
        Update: {
          created_at?: string
          detail?: string | null
          entity_id?: string
          entry_type?: string
          id?: string
          linked_entity?: string | null
          metric?: string | null
          next_review_at?: string | null
          notability?: number
          num_value?: number | null
          season?: string | null
          source?: string
          value_text?: string | null
          verified_at?: string
          volatility?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "entity_timeline_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_timeline_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_timeline_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_timeline_linked_entity_fkey"
            columns: ["linked_entity"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_timeline_linked_entity_fkey"
            columns: ["linked_entity"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_timeline_linked_entity_fkey"
            columns: ["linked_entity"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      etusivu_koukut: {
        Row: {
          alkaa: string | null
          created_at: string
          kuva: string | null
          kuva_pos: string | null
          paattyy: string | null
          question_id: string
          teema: string | null
        }
        ComputedFields: never
        Insert: {
          alkaa?: string | null
          created_at?: string
          kuva?: string | null
          kuva_pos?: string | null
          paattyy?: string | null
          question_id: string
          teema?: string | null
        }
        Update: {
          alkaa?: string | null
          created_at?: string
          kuva?: string | null
          kuva_pos?: string | null
          paattyy?: string | null
          question_id?: string
          teema?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "etusivu_koukut_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      etusivu_promot: {
        Row: {
          aktiivinen: boolean
          alku: string | null
          created_at: string
          cta: string | null
          href: string
          id: string
          kicker: string | null
          kuva: string | null
          loppu: string | null
          otsikko: string
          paikka: string
          paino: number
        }
        ComputedFields: never
        Insert: {
          aktiivinen?: boolean
          alku?: string | null
          created_at?: string
          cta?: string | null
          href: string
          id?: string
          kicker?: string | null
          kuva?: string | null
          loppu?: string | null
          otsikko: string
          paikka: string
          paino?: number
        }
        Update: {
          aktiivinen?: boolean
          alku?: string | null
          created_at?: string
          cta?: string | null
          href?: string
          id?: string
          kicker?: string | null
          kuva?: string | null
          loppu?: string | null
          otsikko?: string
          paikka?: string
          paino?: number
        }
        Relationships: []
      }
      fact_attribute_defs: {
        Row: {
          attr_key: string
          compare_mode: string
          easy_gap: number | null
          enabled: boolean
          fact_template: string | null
          flag_difficulty: string
          gap_divisor: number
          gap_mode: string
          jarjesta_title: string | null
          kind: string
          kinds: string[] | null
          kumpi_kysymys: string | null
          kumpi_kysymys_kaanteinen: string | null
          max_domain_distance: number
          max_gap: number | null
          mid_gap: number | null
          min_gap: number | null
          question_text: string
          rank_label: string | null
          rank_label_rev: string | null
          subject_label: string
          theme: string
          unit_label: string | null
          winner: string
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          compare_mode?: string
          easy_gap?: number | null
          enabled?: boolean
          fact_template?: string | null
          flag_difficulty?: string
          gap_divisor?: number
          gap_mode?: string
          jarjesta_title?: string | null
          kind: string
          kinds?: string[] | null
          kumpi_kysymys?: string | null
          kumpi_kysymys_kaanteinen?: string | null
          max_domain_distance?: number
          max_gap?: number | null
          mid_gap?: number | null
          min_gap?: number | null
          question_text: string
          rank_label?: string | null
          rank_label_rev?: string | null
          subject_label?: string
          theme?: string
          unit_label?: string | null
          winner: string
        }
        Update: {
          attr_key?: string
          compare_mode?: string
          easy_gap?: number | null
          enabled?: boolean
          fact_template?: string | null
          flag_difficulty?: string
          gap_divisor?: number
          gap_mode?: string
          jarjesta_title?: string | null
          kind?: string
          kinds?: string[] | null
          kumpi_kysymys?: string | null
          kumpi_kysymys_kaanteinen?: string | null
          max_domain_distance?: number
          max_gap?: number | null
          mid_gap?: number | null
          min_gap?: number | null
          question_text?: string
          rank_label?: string | null
          rank_label_rev?: string | null
          subject_label?: string
          theme?: string
          unit_label?: string | null
          winner?: string
        }
        Relationships: []
      }
      fact_attribute_defs_backup_20261215_kumpi: {
        Row: {
          attr_key: string | null
          compare_mode: string | null
          easy_gap: number | null
          enabled: boolean | null
          fact_template: string | null
          flag_difficulty: string | null
          gap_divisor: number | null
          gap_mode: string | null
          jarjesta_title: string | null
          kind: string | null
          kinds: string[] | null
          kumpi_kysymys: string | null
          kumpi_kysymys_kaanteinen: string | null
          max_domain_distance: number | null
          max_gap: number | null
          mid_gap: number | null
          min_gap: number | null
          question_text: string | null
          rank_label: string | null
          rank_label_rev: string | null
          subject_label: string | null
          theme: string | null
          unit_label: string | null
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          attr_key?: string | null
          compare_mode?: string | null
          easy_gap?: number | null
          enabled?: boolean | null
          fact_template?: string | null
          flag_difficulty?: string | null
          gap_divisor?: number | null
          gap_mode?: string | null
          jarjesta_title?: string | null
          kind?: string | null
          kinds?: string[] | null
          kumpi_kysymys?: string | null
          kumpi_kysymys_kaanteinen?: string | null
          max_domain_distance?: number | null
          max_gap?: number | null
          mid_gap?: number | null
          min_gap?: number | null
          question_text?: string | null
          rank_label?: string | null
          rank_label_rev?: string | null
          subject_label?: string | null
          theme?: string | null
          unit_label?: string | null
          winner?: string | null
        }
        Update: {
          attr_key?: string | null
          compare_mode?: string | null
          easy_gap?: number | null
          enabled?: boolean | null
          fact_template?: string | null
          flag_difficulty?: string | null
          gap_divisor?: number | null
          gap_mode?: string | null
          jarjesta_title?: string | null
          kind?: string | null
          kinds?: string[] | null
          kumpi_kysymys?: string | null
          kumpi_kysymys_kaanteinen?: string | null
          max_domain_distance?: number | null
          max_gap?: number | null
          mid_gap?: number | null
          min_gap?: number | null
          question_text?: string | null
          rank_label?: string | null
          rank_label_rev?: string | null
          subject_label?: string | null
          theme?: string | null
          unit_label?: string | null
          winner?: string | null
        }
        Relationships: []
      }
      fact_attributes: {
        Row: {
          as_of: string | null
          attr_key: string
          display_value: string | null
          entity_id: string
          metric: string | null
          next_review_at: string | null
          num_value: number | null
          scope: string
          source: string | null
          text_value: string | null
          verified_at: string | null
          volatility: string
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attr_key: string
          display_value?: string | null
          entity_id: string
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string
        }
        Update: {
          as_of?: string | null
          attr_key?: string
          display_value?: string | null
          entity_id?: string
          metric?: string | null
          next_review_at?: string | null
          num_value?: number | null
          scope?: string
          source?: string | null
          text_value?: string | null
          verified_at?: string | null
          volatility?: string
        }
        Relationships: [
          {
            foreignKeyName: "duel_attributes_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_attributes_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_attributes_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      fact_entities: {
        Row: {
          archive_url: string | null
          celebrity_id: string | null
          created_at: string | null
          domain: string | null
          group_key: string | null
          id: string
          image_credit: string | null
          image_url: string | null
          kind: string
          lat: number | null
          lon: number | null
          name: string
          name_partitive: string | null
          official_url: string | null
          prominence: number | null
          role_label: string | null
          show_role: boolean
          status: string
          tags: string[]
          updated_at: string | null
          wiki_url: string | null
          wikidata_id: string | null
        }
        ComputedFields: never
        Insert: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string
          image_credit?: string | null
          image_url?: string | null
          kind: string
          lat?: number | null
          lon?: number | null
          name: string
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean
          status?: string
          tags?: string[]
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Update: {
          archive_url?: string | null
          celebrity_id?: string | null
          created_at?: string | null
          domain?: string | null
          group_key?: string | null
          id?: string
          image_credit?: string | null
          image_url?: string | null
          kind?: string
          lat?: number | null
          lon?: number | null
          name?: string
          name_partitive?: string | null
          official_url?: string | null
          prominence?: number | null
          role_label?: string | null
          show_role?: boolean
          status?: string
          tags?: string[]
          updated_at?: string | null
          wiki_url?: string | null
          wikidata_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duel_entities_celebrity_id_fkey"
            columns: ["celebrity_id"]
            isOneToOne: false
            referencedRelation: "celebrities"
            referencedColumns: ["id"]
          },
        ]
      }
      fact_relationships: {
        Row: {
          created_at: string | null
          detail: string | null
          from_entity: string
          id: string
          ordinal: number | null
          rel_type: string
          season_from: string | null
          season_to: string | null
          source: string | null
          to_entity: string
          verified_at: string | null
          volatility: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          detail?: string | null
          from_entity: string
          id?: string
          ordinal?: number | null
          rel_type: string
          season_from?: string | null
          season_to?: string | null
          source?: string | null
          to_entity: string
          verified_at?: string | null
          volatility?: string
        }
        Update: {
          created_at?: string | null
          detail?: string | null
          from_entity?: string
          id?: string
          ordinal?: number | null
          rel_type?: string
          season_from?: string | null
          season_to?: string | null
          source?: string | null
          to_entity?: string
          verified_at?: string | null
          volatility?: string
        }
        Relationships: [
          {
            foreignKeyName: "fact_relationships_from_entity_fkey"
            columns: ["from_entity"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fact_relationships_from_entity_fkey"
            columns: ["from_entity"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fact_relationships_from_entity_fkey"
            columns: ["from_entity"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fact_relationships_to_entity_fkey"
            columns: ["to_entity"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fact_relationships_to_entity_fkey"
            columns: ["to_entity"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fact_relationships_to_entity_fkey"
            columns: ["to_entity"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
        ]
      }
      genres: {
        Row: {
          collection: string
          genre_key: string
          label: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          collection: string
          genre_key: string
          label: string
          sort_order?: number | null
        }
        Update: {
          collection?: string
          genre_key?: string
          label?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      ig_ajastin: {
        Row: {
          avain: string
          id: number
        }
        ComputedFields: never
        Insert: {
          avain?: string
          id?: number
        }
        Update: {
          avain?: string
          id?: number
        }
        Relationships: []
      }
      ig_asetukset: {
        Row: {
          automaattinen: boolean
          omat_klo: string
          site_id: string
          synttarit_klo: string
          synttarit_paalla: boolean
          updated_at: string
          visa_klo: string
          visa_paalla: boolean
        }
        ComputedFields: never
        Insert: {
          automaattinen?: boolean
          omat_klo?: string
          site_id: string
          synttarit_klo?: string
          synttarit_paalla?: boolean
          updated_at?: string
          visa_klo?: string
          visa_paalla?: boolean
        }
        Update: {
          automaattinen?: boolean
          omat_klo?: string
          site_id?: string
          synttarit_klo?: string
          synttarit_paalla?: boolean
          updated_at?: string
          visa_klo?: string
          visa_paalla?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "ig_asetukset_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      ig_julkaisut: {
        Row: {
          celebrity_id: string | null
          created_at: string
          id: string
          ig_media_id: string | null
          ig_permalink: string | null
          ig_tilastot: Json | null
          julkaistu_at: string | null
          kampanja: string | null
          kentat: NonNullable<Json>
          kokoelma: string | null
          kuva_urls: string[] | null
          kuvateksti: string | null
          muoto: string
          on_kuva: boolean
          paiva: string
          pohja: string
          pohja_valittu_kasin: boolean
          pohja_vari: string | null
          quiz_id: string | null
          site_id: string
          slotti: string
          tila: string
          tilastot_at: string | null
          updated_at: string
          virhe: string | null
        }
        ComputedFields: never
        Insert: {
          celebrity_id?: string | null
          created_at?: string
          id?: string
          ig_media_id?: string | null
          ig_permalink?: string | null
          ig_tilastot?: Json | null
          julkaistu_at?: string | null
          kampanja?: string | null
          kentat?: NonNullable<Json>
          kokoelma?: string | null
          kuva_urls?: string[] | null
          kuvateksti?: string | null
          muoto?: string
          on_kuva?: boolean
          paiva: string
          pohja: string
          pohja_valittu_kasin?: boolean
          pohja_vari?: string | null
          quiz_id?: string | null
          site_id: string
          slotti: string
          tila?: string
          tilastot_at?: string | null
          updated_at?: string
          virhe?: string | null
        }
        Update: {
          celebrity_id?: string | null
          created_at?: string
          id?: string
          ig_media_id?: string | null
          ig_permalink?: string | null
          ig_tilastot?: Json | null
          julkaistu_at?: string | null
          kampanja?: string | null
          kentat?: NonNullable<Json>
          kokoelma?: string | null
          kuva_urls?: string[] | null
          kuvateksti?: string | null
          muoto?: string
          on_kuva?: boolean
          paiva?: string
          pohja?: string
          pohja_valittu_kasin?: boolean
          pohja_vari?: string | null
          quiz_id?: string | null
          site_id?: string
          slotti?: string
          tila?: string
          tilastot_at?: string | null
          updated_at?: string
          virhe?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ig_julkaisut_celebrity_id_fkey"
            columns: ["celebrity_id"]
            isOneToOne: false
            referencedRelation: "celebrities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ig_julkaisut_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ig_julkaisut_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ig_julkaisut_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      ig_juontajakuvat: {
        Row: {
          aktiivinen: boolean
          asento: string
          created_at: string
          id: string
          korkeus: number | null
          kuka: string
          kuvaus: string | null
          leveys: number | null
          tausta: string
          url: string
        }
        ComputedFields: never
        Insert: {
          aktiivinen?: boolean
          asento: string
          created_at?: string
          id?: string
          korkeus?: number | null
          kuka: string
          kuvaus?: string | null
          leveys?: number | null
          tausta?: string
          url: string
        }
        Update: {
          aktiivinen?: boolean
          asento?: string
          created_at?: string
          id?: string
          korkeus?: number | null
          kuka?: string
          kuvaus?: string | null
          leveys?: number | null
          tausta?: string
          url?: string
        }
        Relationships: []
      }
      ig_mittaus: {
        Row: {
          julkaisu: string
          maara: number
          paiva: string
          tapahtuma: string
        }
        ComputedFields: never
        Insert: {
          julkaisu: string
          maara?: number
          paiva: string
          tapahtuma: string
        }
        Update: {
          julkaisu?: string
          maara?: number
          paiva?: string
          tapahtuma?: string
        }
        Relationships: []
      }
      ig_yhteys: {
        Row: {
          access_token: string
          ig_user_id: string
          kayttajanimi: string | null
          oikeudet: string | null
          paivitetty_at: string
          site_id: string
          token_vanhenee: string
          yhdistetty_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          ig_user_id: string
          kayttajanimi?: string | null
          oikeudet?: string | null
          paivitetty_at?: string
          site_id: string
          token_vanhenee: string
          yhdistetty_at?: string
        }
        Update: {
          access_token?: string
          ig_user_id?: string
          kayttajanimi?: string | null
          oikeudet?: string | null
          paivitetty_at?: string
          site_id?: string
          token_vanhenee?: string
          yhdistetty_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ig_yhteys_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      indexnow_ajot: {
        Row: {
          aika: string
          alkuajo: boolean
          http_status: number | null
          id: number
          osoitteita: number
          virheteksti: string | null
        }
        ComputedFields: never
        Insert: {
          aika?: string
          alkuajo?: boolean
          http_status?: number | null
          id?: number
          osoitteita?: number
          virheteksti?: string | null
        }
        Update: {
          aika?: string
          alkuajo?: boolean
          http_status?: number | null
          id?: number
          osoitteita?: number
          virheteksti?: string | null
        }
        Relationships: []
      }
      jako_tapahtumat: {
        Row: {
          created_at: string
          id: number
          jako_id: string
          kanava: string | null
          polku: string
          session_id: string | null
          tapahtuma: string
          variantti: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          jako_id: string
          kanava?: string | null
          polku: string
          session_id?: string | null
          tapahtuma: string
          variantti?: string | null
        }
        Update: {
          created_at?: string
          id?: never
          jako_id?: string
          kanava?: string | null
          polku?: string
          session_id?: string | null
          tapahtuma?: string
          variantti?: string | null
        }
        Relationships: []
      }
      junankuljettaja_pelit: {
        Row: {
          asemat: string[]
          entry: string | null
          id: string
          landing_path: string | null
          oikein: number
          paivan_reitti: boolean
          played_at: string
          referrer_host: string | null
          session_id: string | null
          siemen: string
          taso: string | null
          yritys: number
        }
        ComputedFields: never
        Insert: {
          asemat: string[]
          entry?: string | null
          id?: string
          landing_path?: string | null
          oikein: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen: string
          taso?: string | null
          yritys: number
        }
        Update: {
          asemat?: string[]
          entry?: string | null
          id?: string
          landing_path?: string | null
          oikein?: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen?: string
          taso?: string | null
          yritys?: number
        }
        Relationships: []
      }
      kahvitauko_ajot: {
        Row: {
          aineisto: string
          alkoi: string
          hakuja: number
          hinta_usd: number | null
          hintatieto_pvm: string | null
          id: string
          kesto_ms: number | null
          kutsuja: number
          malli: string | null
          paattyi: string | null
          pvm: string
          syote_tokenit: number
          tiedot: NonNullable<Json>
          tila: string
          tuotos_tokenit: number
          tyyppi: string
          virhe: string | null
        }
        ComputedFields: never
        Insert: {
          aineisto?: string
          alkoi?: string
          hakuja?: number
          hinta_usd?: number | null
          hintatieto_pvm?: string | null
          id?: string
          kesto_ms?: number | null
          kutsuja?: number
          malli?: string | null
          paattyi?: string | null
          pvm: string
          syote_tokenit?: number
          tiedot?: NonNullable<Json>
          tila?: string
          tuotos_tokenit?: number
          tyyppi: string
          virhe?: string | null
        }
        Update: {
          aineisto?: string
          alkoi?: string
          hakuja?: number
          hinta_usd?: number | null
          hintatieto_pvm?: string | null
          id?: string
          kesto_ms?: number | null
          kutsuja?: number
          malli?: string | null
          paattyi?: string | null
          pvm?: string
          syote_tokenit?: number
          tiedot?: NonNullable<Json>
          tila?: string
          tuotos_tokenit?: number
          tyyppi?: string
          virhe?: string | null
        }
        Relationships: []
      }
      kahvitauko_ehdotukset: {
        Row: {
          ajo_id: string | null
          created_at: string
          hylkays: string | null
          id: string
          kansi_muutos: Json | null
          lahteet: NonNullable<Json>
          nro: number
          pisteet: number | null
          pvm: string
          riippumattomia: number
          sisalto: NonNullable<Json>
          tarkistukset: NonNullable<Json>
          tila: string
          vieja: string | null
          viety_at: string | null
          yhdistelma: string | null
        }
        ComputedFields: never
        Insert: {
          ajo_id?: string | null
          created_at?: string
          hylkays?: string | null
          id?: string
          kansi_muutos?: Json | null
          lahteet?: NonNullable<Json>
          nro: number
          pisteet?: number | null
          pvm: string
          riippumattomia?: number
          sisalto: NonNullable<Json>
          tarkistukset?: NonNullable<Json>
          tila?: string
          vieja?: string | null
          viety_at?: string | null
          yhdistelma?: string | null
        }
        Update: {
          ajo_id?: string | null
          created_at?: string
          hylkays?: string | null
          id?: string
          kansi_muutos?: Json | null
          lahteet?: NonNullable<Json>
          nro?: number
          pisteet?: number | null
          pvm?: string
          riippumattomia?: number
          sisalto?: NonNullable<Json>
          tarkistukset?: NonNullable<Json>
          tila?: string
          vieja?: string | null
          viety_at?: string | null
          yhdistelma?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kahvitauko_ehdotukset_ajo_id_fkey"
            columns: ["ajo_id"]
            isOneToOne: false
            referencedRelation: "kahvitauko_ajot"
            referencedColumns: ["id"]
          },
        ]
      }
      kahvitauko_kytkimet: {
        Row: {
          avain: string
          muutettu_at: string
          muuttaja: string | null
          paalla: boolean
        }
        ComputedFields: never
        Insert: {
          avain: string
          muutettu_at?: string
          muuttaja?: string | null
          paalla?: boolean
        }
        Update: {
          avain?: string
          muutettu_at?: string
          muuttaja?: string | null
          paalla?: boolean
        }
        Relationships: []
      }
      kahvitauko_tapahtumat: {
        Row: {
          at: string
          id: number
          kuitattu_at: string | null
          pvm: string
          tyyppi: string
          viesti: string | null
        }
        ComputedFields: never
        Insert: {
          at?: string
          id?: never
          kuitattu_at?: string | null
          pvm: string
          tyyppi: string
          viesti?: string | null
        }
        Update: {
          at?: string
          id?: never
          kuitattu_at?: string | null
          pvm?: string
          tyyppi?: string
          viesti?: string | null
        }
        Relationships: []
      }
      karttapelit_tapahtumat: {
        Row: {
          alue: string | null
          created_at: string
          id: number
          jaettu: boolean | null
          passi_maara: number | null
          passi_tavoite: number | null
          peli: string | null
          tapa: string | null
          tapahtuma: string
          testi: boolean
          tulos: boolean | null
          vierailu_id: string | null
        }
        ComputedFields: never
        Insert: {
          alue?: string | null
          created_at?: string
          id?: never
          jaettu?: boolean | null
          passi_maara?: number | null
          passi_tavoite?: number | null
          peli?: string | null
          tapa?: string | null
          tapahtuma: string
          testi?: boolean
          tulos?: boolean | null
          vierailu_id?: string | null
        }
        Update: {
          alue?: string | null
          created_at?: string
          id?: never
          jaettu?: boolean | null
          passi_maara?: number | null
          passi_tavoite?: number | null
          peli?: string | null
          tapa?: string | null
          tapahtuma?: string
          testi?: boolean
          tulos?: boolean | null
          vierailu_id?: string | null
        }
        Relationships: []
      }
      kaupungit: {
        Row: {
          asukasnimitys: string | null
          created_at: string
          elatiivi: string
          entity_id: string | null
          hero_kuva: string | null
          hook: string | null
          hook_og: string | null
          inessiivi: string
          julkaistu: boolean
          kaupunkivisa_quiz_id: string | null
          korttinimi: string | null
          nimi: string
          slug: string
          tunnusrivi: string | null
          updated_at: string
          vaakuna_url: string | null
        }
        ComputedFields: never
        Insert: {
          asukasnimitys?: string | null
          created_at?: string
          elatiivi: string
          entity_id?: string | null
          hero_kuva?: string | null
          hook?: string | null
          hook_og?: string | null
          inessiivi: string
          julkaistu?: boolean
          kaupunkivisa_quiz_id?: string | null
          korttinimi?: string | null
          nimi: string
          slug: string
          tunnusrivi?: string | null
          updated_at?: string
          vaakuna_url?: string | null
        }
        Update: {
          asukasnimitys?: string | null
          created_at?: string
          elatiivi?: string
          entity_id?: string | null
          hero_kuva?: string | null
          hook?: string | null
          hook_og?: string | null
          inessiivi?: string
          julkaistu?: boolean
          kaupunkivisa_quiz_id?: string | null
          korttinimi?: string | null
          nimi?: string
          slug?: string
          tunnusrivi?: string | null
          updated_at?: string
          vaakuna_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kaupungit_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "fact_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kaupungit_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_asemat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kaupungit_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "juna_reitit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kaupungit_kaupunkivisa_quiz_id_fkey"
            columns: ["kaupunkivisa_quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kaupungit_kaupunkivisa_quiz_id_fkey"
            columns: ["kaupunkivisa_quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      kelikamera_kohteet: {
        Row: {
          aktiivinen: boolean
          asema: string
          hyvaksytyt: string[]
          kohde: string
          kuvaus: string | null
          lat: number
          lon: number
          luotu: string
          paikka: string | null
          ryhma: string
          varakuvakulma: string | null
          vastaus_kunta: string
        }
        ComputedFields: never
        Insert: {
          aktiivinen?: boolean
          asema: string
          hyvaksytyt?: string[]
          kohde: string
          kuvaus?: string | null
          lat: number
          lon: number
          luotu?: string
          paikka?: string | null
          ryhma: string
          varakuvakulma?: string | null
          vastaus_kunta: string
        }
        Update: {
          aktiivinen?: boolean
          asema?: string
          hyvaksytyt?: string[]
          kohde?: string
          kuvaus?: string | null
          lat?: number
          lon?: number
          luotu?: string
          paikka?: string | null
          ryhma?: string
          varakuvakulma?: string | null
          vastaus_kunta?: string
        }
        Relationships: []
      }
      kelikamera_paivat: {
        Row: {
          huomio: string | null
          kiinnitetty: boolean
          kohde: string
          kuva_polku: string | null
          kuvakulma: string | null
          kuvattu: string | null
          paivitetty: string
          pvm: string
          teema: string | null
        }
        ComputedFields: never
        Insert: {
          huomio?: string | null
          kiinnitetty?: boolean
          kohde: string
          kuva_polku?: string | null
          kuvakulma?: string | null
          kuvattu?: string | null
          paivitetty?: string
          pvm: string
          teema?: string | null
        }
        Update: {
          huomio?: string | null
          kiinnitetty?: boolean
          kohde?: string
          kuva_polku?: string | null
          kuvakulma?: string | null
          kuvattu?: string | null
          paivitetty?: string
          pvm?: string
          teema?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kelikamera_paivat_kohde_fkey"
            columns: ["kohde"]
            isOneToOne: false
            referencedRelation: "kelikamera_kohteet"
            referencedColumns: ["kohde"]
          },
        ]
      }
      kelikamera_tapahtumat: {
        Row: {
          aika: string
          arkisto: boolean
          esikatselu: boolean
          id: number
          jarjestys: number | null
          kohde: string
          osuma: boolean | null
          pvm: string
          saanto: number
          session_id: string
          syy: string | null
          tyyppi: string
          vihje: string | null
        }
        ComputedFields: never
        Insert: {
          aika?: string
          arkisto?: boolean
          esikatselu?: boolean
          id?: never
          jarjestys?: number | null
          kohde: string
          osuma?: boolean | null
          pvm: string
          saanto: number
          session_id: string
          syy?: string | null
          tyyppi: string
          vihje?: string | null
        }
        Update: {
          aika?: string
          arkisto?: boolean
          esikatselu?: boolean
          id?: never
          jarjestys?: number | null
          kohde?: string
          osuma?: boolean | null
          pvm?: string
          saanto?: number
          session_id?: string
          syy?: string | null
          tyyppi?: string
          vihje?: string | null
        }
        Relationships: []
      }
      kelikamera_vihjeet_varmuus_20261216: {
        Row: {
          aihe: string | null
          id: string | null
          kohde: string | null
          lahde: string | null
          luotu: string | null
          otsikko: string | null
          tarkistettu: boolean | null
          taso: number | null
          teksti: string | null
        }
        ComputedFields: never
        Insert: {
          aihe?: string | null
          id?: string | null
          kohde?: string | null
          lahde?: string | null
          luotu?: string | null
          otsikko?: string | null
          tarkistettu?: boolean | null
          taso?: number | null
          teksti?: string | null
        }
        Update: {
          aihe?: string | null
          id?: string | null
          kohde?: string | null
          lahde?: string | null
          luotu?: string | null
          otsikko?: string | null
          tarkistettu?: boolean | null
          taso?: number | null
          teksti?: string | null
        }
        Relationships: []
      }
      kortti_kokeilut: {
        Row: {
          created_at: string
          id: number
          kokeilu: string
          sivu: string
          tapahtuma: string
          versio: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          kokeilu: string
          sivu: string
          tapahtuma: string
          versio: string
        }
        Update: {
          created_at?: string
          id?: never
          kokeilu?: string
          sivu?: string
          tapahtuma?: string
          versio?: string
        }
        Relationships: []
      }
      kumpi_vastaukset: {
        Row: {
          attr_key: string
          created_at: string
          entity_a: string
          entity_b: string | null
          id: number
          kysymys_nro: number | null
          oikein: boolean
          pari: string
          pelitapa: string
          session_id: string | null
          teema: string
          valinta: string | null
          valinta_ix: number | null
          vastausaika_ms: number | null
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          created_at?: string
          entity_a: string
          entity_b?: string | null
          id?: never
          kysymys_nro?: number | null
          oikein: boolean
          pari: string
          pelitapa: string
          session_id?: string | null
          teema: string
          valinta?: string | null
          valinta_ix?: number | null
          vastausaika_ms?: number | null
        }
        Update: {
          attr_key?: string
          created_at?: string
          entity_a?: string
          entity_b?: string | null
          id?: never
          kysymys_nro?: number | null
          oikein?: boolean
          pari?: string
          pelitapa?: string
          session_id?: string | null
          teema?: string
          valinta?: string | null
          valinta_ix?: number | null
          vastausaika_ms?: number | null
        }
        Relationships: []
      }
      kumpi_visakysymykset: {
        Row: {
          created_at: string
          huomio: string | null
          id: string
          kysymys: string
          oikea: string
          oikea_fakta: string | null
          question_id: string
          status: string
          teemat: string[]
          vaara: string
          vaara_fakta: string | null
          vaikeus: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          huomio?: string | null
          id?: string
          kysymys: string
          oikea: string
          oikea_fakta?: string | null
          question_id: string
          status?: string
          teemat: string[]
          vaara: string
          vaara_fakta?: string | null
          vaikeus: string
        }
        Update: {
          created_at?: string
          huomio?: string | null
          id?: string
          kysymys?: string
          oikea?: string
          oikea_fakta?: string | null
          question_id?: string
          status?: string
          teemat?: string[]
          vaara?: string
          vaara_fakta?: string | null
          vaikeus?: string
        }
        Relationships: [
          {
            foreignKeyName: "kumpi_visakysymykset_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      kunnat: {
        Row: {
          code: string
          created_at: string
          freshwarea_km2: number | null
          geom_geojson: Json | null
          landarea_km2: number | null
          maakunta: string
          name_fi: string
          name_sv: string | null
          seawarea_km2: number | null
          source: string | null
          totalarea_km2: number | null
          vaakuna_license: string | null
          vaakuna_source: string | null
          vaakuna_url: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          freshwarea_km2?: number | null
          geom_geojson?: Json | null
          landarea_km2?: number | null
          maakunta: string
          name_fi: string
          name_sv?: string | null
          seawarea_km2?: number | null
          source?: string | null
          totalarea_km2?: number | null
          vaakuna_license?: string | null
          vaakuna_source?: string | null
          vaakuna_url?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          freshwarea_km2?: number | null
          geom_geojson?: Json | null
          landarea_km2?: number | null
          maakunta?: string
          name_fi?: string
          name_sv?: string | null
          seawarea_km2?: number | null
          source?: string | null
          totalarea_km2?: number | null
          vaakuna_license?: string | null
          vaakuna_source?: string | null
          vaakuna_url?: string | null
        }
        Relationships: []
      }
      kuntaliitos_pelit: {
        Row: {
          entry: string | null
          id: string
          kunnat: string[]
          landing_path: string | null
          maakunta: string | null
          oikein: number
          paivan_reitti: boolean
          played_at: string
          referrer_host: string | null
          session_id: string | null
          siemen: string
          yritys: number
        }
        ComputedFields: never
        Insert: {
          entry?: string | null
          id?: string
          kunnat: string[]
          landing_path?: string | null
          maakunta?: string | null
          oikein: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen: string
          yritys: number
        }
        Update: {
          entry?: string | null
          id?: string
          kunnat?: string[]
          landing_path?: string | null
          maakunta?: string | null
          oikein?: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen?: string
          yritys?: number
        }
        Relationships: []
      }
      kuntien_rajat: {
        Row: {
          accepted: boolean
          border_type: string
          created_at: string
          id: string
          kunta_a: string
          kunta_b: string
          note: string | null
          reviewed_at: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          border_type?: string
          created_at?: string
          id?: string
          kunta_a: string
          kunta_b: string
          note?: string | null
          reviewed_at?: string | null
          source?: string | null
        }
        Update: {
          accepted?: boolean
          border_type?: string
          created_at?: string
          id?: string
          kunta_a?: string
          kunta_b?: string
          note?: string | null
          reviewed_at?: string | null
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kuntien_rajat_kunta_a_fkey"
            columns: ["kunta_a"]
            isOneToOne: false
            referencedRelation: "kunnat"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "kuntien_rajat_kunta_b_fkey"
            columns: ["kunta_b"]
            isOneToOne: false
            referencedRelation: "kunnat"
            referencedColumns: ["code"]
          },
        ]
      }
      kuvavisa_haasteet: {
        Row: {
          created_at: string
          haastajan_oikein: number
          haastajan_pisteet: number
          koodi: string
          kuva_idt: string[]
          kuvavisa: string
          kysymyksia: number
          maanosa: string | null
          site_id: string
          taso: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          haastajan_oikein: number
          haastajan_pisteet?: number
          koodi: string
          kuva_idt: string[]
          kuvavisa: string
          kysymyksia: number
          maanosa?: string | null
          site_id: string
          taso?: string | null
        }
        Update: {
          created_at?: string
          haastajan_oikein?: number
          haastajan_pisteet?: number
          koodi?: string
          kuva_idt?: string[]
          kuvavisa?: string
          kysymyksia?: number
          maanosa?: string | null
          site_id?: string
          taso?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kuvavisa_haasteet_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      kuvavisa_viikot: {
        Row: {
          created_at: string
          id: string
          iso_viikko: number
          iso_vuosi: number
          kuva_idt: string[]
          site_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          iso_viikko: number
          iso_vuosi: number
          kuva_idt: string[]
          site_id: string
        }
        Update: {
          created_at?: string
          id?: string
          iso_viikko?: number
          iso_vuosi?: number
          kuva_idt?: string[]
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kuvavisa_viikot_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      kuvavisas: {
        Row: {
          active: boolean
          alt_answers: string[] | null
          correct_option: string
          created_at: string
          difficulty: string | null
          distractor_pool: Json | null
          fact: string | null
          hint: string | null
          id: string
          image_url: string
          license_note: string | null
          options: NonNullable<Json>
          question: string
          reviewed_at: string | null
          similarity_group: string | null
          site_id: string
          sort_order: number
          source_credit: string | null
          tag: string | null
          tags: string[] | null
          type: string
          updated_at: string
          variant: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          alt_answers?: string[] | null
          correct_option: string
          created_at?: string
          difficulty?: string | null
          distractor_pool?: Json | null
          fact?: string | null
          hint?: string | null
          id?: string
          image_url: string
          license_note?: string | null
          options: NonNullable<Json>
          question: string
          reviewed_at?: string | null
          similarity_group?: string | null
          site_id: string
          sort_order?: number
          source_credit?: string | null
          tag?: string | null
          tags?: string[] | null
          type: string
          updated_at?: string
          variant?: string | null
          weight?: number
        }
        Update: {
          active?: boolean
          alt_answers?: string[] | null
          correct_option?: string
          created_at?: string
          difficulty?: string | null
          distractor_pool?: Json | null
          fact?: string | null
          hint?: string | null
          id?: string
          image_url?: string
          license_note?: string | null
          options?: NonNullable<Json>
          question?: string
          reviewed_at?: string | null
          similarity_group?: string | null
          site_id?: string
          sort_order?: number
          source_credit?: string | null
          tag?: string | null
          tags?: string[] | null
          type?: string
          updated_at?: string
          variant?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "kuvavisas_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      kysymys_vastaukset: {
        Row: {
          created_at: string
          id: number
          oikein: boolean
          oljenkorsi: boolean
          question_id: string
          quiz_id: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          oikein: boolean
          oljenkorsi?: boolean
          question_id: string
          quiz_id?: string | null
          session_id: string
        }
        Update: {
          created_at?: string
          id?: never
          oikein?: boolean
          oljenkorsi?: boolean
          question_id?: string
          quiz_id?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kysymys_vastaukset_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      maat: {
        Row: {
          code: string
          continent: string
          created_at: string
          land_border_count: number
          name_fi: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          continent: string
          created_at?: string
          land_border_count?: number
          name_fi: string
          source?: string | null
        }
        Update: {
          code?: string
          continent?: string
          created_at?: string
          land_border_count?: number
          name_fi?: string
          source?: string | null
        }
        Relationships: []
      }
      maiden_rajat: {
        Row: {
          accepted: boolean
          border_type: string
          country_a: string
          country_b: string
          created_at: string
          id: string
          note: string | null
          reviewed_at: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          border_type?: string
          country_a: string
          country_b: string
          created_at?: string
          id?: string
          note?: string | null
          reviewed_at?: string | null
          source?: string | null
        }
        Update: {
          accepted?: boolean
          border_type?: string
          country_a?: string
          country_b?: string
          created_at?: string
          id?: string
          note?: string | null
          reviewed_at?: string | null
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maiden_rajat_country_a_fkey"
            columns: ["country_a"]
            isOneToOne: false
            referencedRelation: "maat"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "maiden_rajat_country_b_fkey"
            columns: ["country_b"]
            isOneToOne: false
            referencedRelation: "maat"
            referencedColumns: ["code"]
          },
        ]
      }
      mega_questions: {
        Row: {
          id: string
          kuvavisa_id: string | null
          mega_quiz_id: string
          question_id: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          kuvavisa_id?: string | null
          mega_quiz_id: string
          question_id?: string | null
          sort_order?: number
        }
        Update: {
          id?: string
          kuvavisa_id?: string | null
          mega_quiz_id?: string
          question_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "mega_questions_kuvavisa_id_fkey"
            columns: ["kuvavisa_id"]
            isOneToOne: false
            referencedRelation: "kuvavisas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mega_questions_mega_quiz_id_fkey"
            columns: ["mega_quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mega_questions_mega_quiz_id_fkey"
            columns: ["mega_quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mega_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      murresanat: {
        Row: {
          created_at: string | null
          definition: string
          display_date: string | null
          example: string | null
          id: string
          platform: string | null
          region: string
          word: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          definition: string
          display_date?: string | null
          example?: string | null
          id?: string
          platform?: string | null
          region: string
          word: string
        }
        Update: {
          created_at?: string | null
          definition?: string
          display_date?: string | null
          example?: string | null
          id?: string
          platform?: string | null
          region?: string
          word?: string
        }
        Relationships: []
      }
      ootko_daily_picks: {
        Row: {
          auto: boolean
          created_at: string
          day: string
          test_id: string
        }
        ComputedFields: never
        Insert: {
          auto?: boolean
          created_at?: string
          day: string
          test_id: string
        }
        Update: {
          auto?: boolean
          created_at?: string
          day?: string
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_daily_picks_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "ootko_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_dimensions: {
        Row: {
          id: string
          key: string
          label: string
          sort: number
          test_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          label: string
          sort?: number
          test_id: string
        }
        Update: {
          id?: string
          key?: string
          label?: string
          sort?: number
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_dimensions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "ootko_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_options: {
        Row: {
          effects: NonNullable<Json>
          id: string
          label: string
          media: Json | null
          position: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          effects?: NonNullable<Json>
          id?: string
          label: string
          media?: Json | null
          position: number
          question_id: string
        }
        Update: {
          effects?: NonNullable<Json>
          id?: string
          label?: string
          media?: Json | null
          position?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "ootko_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_profile_stats_daily: {
        Row: {
          count: number
          day: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day?: string
          profile_id: string
        }
        Update: {
          count?: number
          day?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_profile_stats_daily_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "ootko_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_profiles: {
        Row: {
          description_md: string
          expression: string
          headline: string
          id: string
          look: Json | null
          name: string
          share_line: string | null
          slug: string
          sort: number
          target_vector: NonNullable<Json>
          test_id: string
        }
        ComputedFields: never
        Insert: {
          description_md: string
          expression?: string
          headline: string
          id?: string
          look?: Json | null
          name: string
          share_line?: string | null
          slug: string
          sort?: number
          target_vector: NonNullable<Json>
          test_id: string
        }
        Update: {
          description_md?: string
          expression?: string
          headline?: string
          id?: string
          look?: Json | null
          name?: string
          share_line?: string | null
          slug?: string
          sort?: number
          target_vector?: NonNullable<Json>
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_profiles_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "ootko_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_questions: {
        Row: {
          config: NonNullable<Json>
          id: string
          media: Json | null
          position: number
          prompt: string
          source_question_id: string | null
          test_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          id?: string
          media?: Json | null
          position: number
          prompt: string
          source_question_id?: string | null
          test_id: string
          type: string
        }
        Update: {
          config?: NonNullable<Json>
          id?: string
          media?: Json | null
          position?: number
          prompt?: string
          source_question_id?: string | null
          test_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "ootko_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_server_keys: {
        Row: {
          created_at: string
          key_hash: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key_hash: string
          note?: string | null
        }
        Update: {
          created_at?: string
          key_hash?: string
          note?: string | null
        }
        Relationships: []
      }
      ootko_stats_daily: {
        Row: {
          arrivals_copy: number
          arrivals_facebook: number
          arrivals_native: number
          arrivals_whatsapp: number
          completes: number
          copies: number
          day: string
          retakes: number
          shared_arrivals: number
          shared_completes: number
          shared_starts: number
          shares_fb: number
          shares_sms: number
          shares_wa: number
          starts: number
          test_id: string
          test_shares_copy: number
          test_shares_native: number
          test_shares_whatsapp: number
        }
        ComputedFields: never
        Insert: {
          arrivals_copy?: number
          arrivals_facebook?: number
          arrivals_native?: number
          arrivals_whatsapp?: number
          completes?: number
          copies?: number
          day?: string
          retakes?: number
          shared_arrivals?: number
          shared_completes?: number
          shared_starts?: number
          shares_fb?: number
          shares_sms?: number
          shares_wa?: number
          starts?: number
          test_id: string
          test_shares_copy?: number
          test_shares_native?: number
          test_shares_whatsapp?: number
        }
        Update: {
          arrivals_copy?: number
          arrivals_facebook?: number
          arrivals_native?: number
          arrivals_whatsapp?: number
          completes?: number
          copies?: number
          day?: string
          retakes?: number
          shared_arrivals?: number
          shared_completes?: number
          shared_starts?: number
          shares_fb?: number
          shares_sms?: number
          shares_wa?: number
          starts?: number
          test_id?: string
          test_shares_copy?: number
          test_shares_native?: number
          test_shares_whatsapp?: number
        }
        Relationships: [
          {
            foreignKeyName: "ootko_stats_daily_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "ootko_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_tests: {
        Row: {
          created_at: string
          cta_label: string | null
          est_minutes: number
          hero_alt: string | null
          hero_bubble: string | null
          hero_image: string | null
          hero_line: string | null
          hero_scene: Json | null
          id: string
          intro_md: string
          meta_description: string
          nosto: number | null
          percent_dimension: string | null
          percent_labels: Json | null
          publish_at: string | null
          result_mode: string
          seo: Json | null
          slug: string
          status: string
          theme_id: string
          title_display: string
          title_seo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta_label?: string | null
          est_minutes?: number
          hero_alt?: string | null
          hero_bubble?: string | null
          hero_image?: string | null
          hero_line?: string | null
          hero_scene?: Json | null
          id?: string
          intro_md?: string
          meta_description: string
          nosto?: number | null
          percent_dimension?: string | null
          percent_labels?: Json | null
          publish_at?: string | null
          result_mode?: string
          seo?: Json | null
          slug: string
          status?: string
          theme_id: string
          title_display: string
          title_seo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_label?: string | null
          est_minutes?: number
          hero_alt?: string | null
          hero_bubble?: string | null
          hero_image?: string | null
          hero_line?: string | null
          hero_scene?: Json | null
          id?: string
          intro_md?: string
          meta_description?: string
          nosto?: number | null
          percent_dimension?: string | null
          percent_labels?: Json | null
          publish_at?: string | null
          result_mode?: string
          seo?: Json | null
          slug?: string
          status?: string
          theme_id?: string
          title_display?: string
          title_seo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ootko_tests_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "ootko_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      ootko_themes: {
        Row: {
          accessory: string | null
          backdrop: string | null
          color_ground: string
          color_on_secondary: string
          color_primary: string
          color_secondary: string
          created_at: string
          cta_label: string
          id: string
          in_nav: boolean
          name: string
          season_dates: NonNullable<Json>
          season_end_md: string | null
          season_start_md: string | null
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          accessory?: string | null
          backdrop?: string | null
          color_ground: string
          color_on_secondary: string
          color_primary: string
          color_secondary: string
          created_at?: string
          cta_label?: string
          id?: string
          in_nav?: boolean
          name: string
          season_dates?: NonNullable<Json>
          season_end_md?: string | null
          season_start_md?: string | null
          slug: string
          sort?: number
        }
        Update: {
          accessory?: string | null
          backdrop?: string | null
          color_ground?: string
          color_on_secondary?: string
          color_primary?: string
          color_secondary?: string
          created_at?: string
          cta_label?: string
          id?: string
          in_nav?: boolean
          name?: string
          season_dates?: NonNullable<Json>
          season_end_md?: string | null
          season_start_md?: string | null
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      page_content: {
        Row: {
          kind: string
          learn: Json | null
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          timeline: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          learn?: Json | null
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          timeline?: Json | null
          updated_at?: string
        }
        Update: {
          kind?: string
          learn?: Json | null
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          timeline?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      paivan_nosto_tilasto: {
        Row: {
          intro_tila: string | null
          kategoria: string | null
          klikkaukset: number
          naytot: number
          paiva: string
          quiz_id: string
          slotti: string
        }
        ComputedFields: never
        Insert: {
          intro_tila?: string | null
          kategoria?: string | null
          klikkaukset?: number
          naytot?: number
          paiva: string
          quiz_id: string
          slotti: string
        }
        Update: {
          intro_tila?: string | null
          kategoria?: string | null
          klikkaukset?: number
          naytot?: number
          paiva?: string
          quiz_id?: string
          slotti?: string
        }
        Relationships: [
          {
            foreignKeyName: "paivan_nosto_tilasto_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paivan_nosto_tilasto_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      paivan_visa_kysymykset: {
        Row: {
          aihe: string | null
          created_at: string
          jatko: Json | null
          juonto: string | null
          kuva: string | null
          kuva_alt: string | null
          kuva_oikeus: string | null
          kysymys: string | null
          lahde_nimi: string | null
          lahde_tyyppi: string | null
          lahde_url: string | null
          lukittu: boolean
          nro: number
          oikea: number | null
          paikka: string
          peli: Json | null
          pvm: string
          question_id: string | null
          quiz_id: string | null
          selitys: string | null
          tekija: string | null
          teksti: Json | null
          tila: string
          updated_at: string
          vaihtoehdot: string[] | null
          versio: number
        }
        ComputedFields: never
        Insert: {
          aihe?: string | null
          created_at?: string
          jatko?: Json | null
          juonto?: string | null
          kuva?: string | null
          kuva_alt?: string | null
          kuva_oikeus?: string | null
          kysymys?: string | null
          lahde_nimi?: string | null
          lahde_tyyppi?: string | null
          lahde_url?: string | null
          lukittu?: boolean
          nro: number
          oikea?: number | null
          paikka: string
          peli?: Json | null
          pvm: string
          question_id?: string | null
          quiz_id?: string | null
          selitys?: string | null
          tekija?: string | null
          teksti?: Json | null
          tila?: string
          updated_at?: string
          vaihtoehdot?: string[] | null
          versio?: number
        }
        Update: {
          aihe?: string | null
          created_at?: string
          jatko?: Json | null
          juonto?: string | null
          kuva?: string | null
          kuva_alt?: string | null
          kuva_oikeus?: string | null
          kysymys?: string | null
          lahde_nimi?: string | null
          lahde_tyyppi?: string | null
          lahde_url?: string | null
          lukittu?: boolean
          nro?: number
          oikea?: number | null
          paikka?: string
          peli?: Json | null
          pvm?: string
          question_id?: string | null
          quiz_id?: string | null
          selitys?: string | null
          tekija?: string | null
          teksti?: Json | null
          tila?: string
          updated_at?: string
          vaihtoehdot?: string[] | null
          versio?: number
        }
        Relationships: [
          {
            foreignKeyName: "paivan_visa_kysymykset_pvm_fkey"
            columns: ["pvm"]
            isOneToOne: false
            referencedRelation: "paivan_visa_paivat"
            referencedColumns: ["pvm"]
          },
          {
            foreignKeyName: "paivan_visa_kysymykset_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paivan_visa_kysymykset_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paivan_visa_kysymykset_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      paivan_visa_paivat: {
        Row: {
          created_at: string
          hyvaksyja: string | null
          juhla: string | null
          julkaistu_at: string | null
          kansi: Json | null
          korvaukset_estetty: boolean
          loppi: string[]
          painos: string | null
          pvm: string
          tila: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hyvaksyja?: string | null
          juhla?: string | null
          julkaistu_at?: string | null
          kansi?: Json | null
          korvaukset_estetty?: boolean
          loppi?: string[]
          painos?: string | null
          pvm: string
          tila?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hyvaksyja?: string | null
          juhla?: string | null
          julkaistu_at?: string | null
          kansi?: Json | null
          korvaukset_estetty?: boolean
          loppi?: string[]
          painos?: string | null
          pvm?: string
          tila?: string
          updated_at?: string
        }
        Relationships: []
      }
      paivan_visa_vastaukset: {
        Row: {
          created_at: string
          id: number
          nro: number
          oikein: boolean
          pvm: string
          session_id: string
          valinta: number | null
          versio: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          nro: number
          oikein: boolean
          pvm: string
          session_id: string
          valinta?: number | null
          versio?: number
        }
        Update: {
          created_at?: string
          id?: never
          nro?: number
          oikein?: boolean
          pvm?: string
          session_id?: string
          valinta?: number | null
          versio?: number
        }
        Relationships: []
      }
      peli_tapahtumat: {
        Row: {
          created_at: string
          entry: string | null
          id: number
          ilman_aloitusta: boolean | null
          kierros_id: string
          kohde: string | null
          laite: string | null
          landing_path: string | null
          oikein: number | null
          pelimuoto: string
          referrer_host: string | null
          session_id: string | null
          tapahtuma: string
          testi: boolean
          vierailu_id: string | null
          viimeisin_kysymys: number | null
          yhteensa: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry?: string | null
          id?: never
          ilman_aloitusta?: boolean | null
          kierros_id: string
          kohde?: string | null
          laite?: string | null
          landing_path?: string | null
          oikein?: number | null
          pelimuoto: string
          referrer_host?: string | null
          session_id?: string | null
          tapahtuma: string
          testi?: boolean
          vierailu_id?: string | null
          viimeisin_kysymys?: number | null
          yhteensa?: number | null
        }
        Update: {
          created_at?: string
          entry?: string | null
          id?: never
          ilman_aloitusta?: boolean | null
          kierros_id?: string
          kohde?: string | null
          laite?: string | null
          landing_path?: string | null
          oikein?: number | null
          pelimuoto?: string
          referrer_host?: string | null
          session_id?: string | null
          tapahtuma?: string
          testi?: boolean
          vierailu_id?: string | null
          viimeisin_kysymys?: number | null
          yhteensa?: number | null
        }
        Relationships: []
      }
      pelimuoto_pelit: {
        Row: {
          avain: string
          entry: string | null
          id: string
          landing_path: string | null
          oikein: number
          pelimuoto: string
          pisteet: number | null
          played_at: string
          referrer_host: string | null
          session_id: string | null
          taso: string | null
          yhteensa: number
        }
        ComputedFields: never
        Insert: {
          avain: string
          entry?: string | null
          id?: string
          landing_path?: string | null
          oikein: number
          pelimuoto: string
          pisteet?: number | null
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          taso?: string | null
          yhteensa: number
        }
        Update: {
          avain?: string
          entry?: string | null
          id?: string
          landing_path?: string | null
          oikein?: number
          pelimuoto?: string
          pisteet?: number | null
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          taso?: string | null
          yhteensa?: number
        }
        Relationships: []
      }
      questions: {
        Row: {
          animal_sound: Json | null
          answers: NonNullable<Json>
          audio: Json | null
          created_at: string | null
          explanation: string | null
          hook: boolean
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string
          question_type: string
          quiz_id: string | null
          sort_order: number
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers: NonNullable<Json>
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text: string
          question_type?: string
          quiz_id?: string | null
          sort_order?: number
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: NonNullable<Json>
          audio?: Json | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string
          question_type?: string
          quiz_id?: string | null
          sort_order?: number
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      questions_backup_20261212_audit: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      questions_backup_20261212_rework: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      questions_backup_20261213_joulu: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      questions_backup_20261214_lohko1: {
        Row: {
          animal_sound: Json | null
          answers: Json | null
          audio: Json | null
          backed_up_at: string | null
          created_at: string | null
          explanation: string | null
          hook: boolean | null
          hook_alkaa: string | null
          hook_paattyy: string | null
          hook_teema: string | null
          id: string | null
          image_credit: string | null
          image_license_note: string | null
          image_position: string | null
          image_url: string | null
          question_text: string | null
          question_type: string | null
          quiz_id: string | null
          sort_order: number | null
          taso: number | null
          vihje_laura: string | null
          vihje_mikko: string | null
        }
        ComputedFields: never
        Insert: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Update: {
          animal_sound?: Json | null
          answers?: Json | null
          audio?: Json | null
          backed_up_at?: string | null
          created_at?: string | null
          explanation?: string | null
          hook?: boolean | null
          hook_alkaa?: string | null
          hook_paattyy?: string | null
          hook_teema?: string | null
          id?: string | null
          image_credit?: string | null
          image_license_note?: string | null
          image_position?: string | null
          image_url?: string | null
          question_text?: string | null
          question_type?: string | null
          quiz_id?: string | null
          sort_order?: number | null
          taso?: number | null
          vihje_laura?: string | null
          vihje_mikko?: string | null
        }
        Relationships: []
      }
      quiz_aiheet: {
        Row: {
          aihe_avain: string
          aihe_tyyppi: string
          created_at: string
          kohde_id: string
          kohde_tyyppi: string
          lahde: string
          paino: number
        }
        ComputedFields: never
        Insert: {
          aihe_avain: string
          aihe_tyyppi: string
          created_at?: string
          kohde_id: string
          kohde_tyyppi: string
          lahde?: string
          paino: number
        }
        Update: {
          aihe_avain?: string
          aihe_tyyppi?: string
          created_at?: string
          kohde_id?: string
          kohde_tyyppi?: string
          lahde?: string
          paino?: number
        }
        Relationships: []
      }
      quiz_laatu: {
        Row: {
          arvioija: string
          arvioitu_at: string
          dramaturgia: number
          kokonaisuus: number
          oivaltavuus: number
          paateltavyys: number
          perustelu: string
          pisteet: number | null
          quiz_id: string
          reiluus: number
          sisalto_hash: string
          vaihtelu: number
        }
        ComputedFields: never
        Insert: {
          arvioija: string
          arvioitu_at?: string
          dramaturgia: number
          kokonaisuus: number
          oivaltavuus: number
          paateltavyys: number
          perustelu: string
          pisteet?: never
          quiz_id: string
          reiluus: number
          sisalto_hash: string
          vaihtelu: number
        }
        Update: {
          arvioija?: string
          arvioitu_at?: string
          dramaturgia?: number
          kokonaisuus?: number
          oivaltavuus?: number
          paateltavyys?: number
          perustelu?: string
          pisteet?: never
          quiz_id?: string
          reiluus?: number
          sisalto_hash?: string
          vaihtelu?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_laatu_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: true
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_laatu_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: true
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_pack_esikatselu: {
        Row: {
          avain: string
          pack_id: string
        }
        ComputedFields: never
        Insert: {
          avain?: string
          pack_id: string
        }
        Update: {
          avain?: string
          pack_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_pack_esikatselu_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: true
            referencedRelation: "quiz_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_pack_events: {
        Row: {
          created_at: string
          id: number
          pack_id: string
          session_id: string | null
          tapahtuma: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          pack_id: string
          session_id?: string | null
          tapahtuma: string
        }
        Update: {
          created_at?: string
          id?: never
          pack_id?: string
          session_id?: string | null
          tapahtuma?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_pack_events_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "quiz_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_pack_items: {
        Row: {
          question_id: string
          round_id: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          question_id: string
          round_id: string
          sort: number
        }
        Update: {
          question_id?: string
          round_id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_pack_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_pack_items_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "quiz_pack_rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_pack_rounds: {
        Row: {
          id: string
          kohderyhma: string
          nimi: string
          nro: number
          pack_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          kohderyhma?: string
          nimi: string
          nro: number
          pack_id: string
        }
        Update: {
          id?: string
          kohderyhma?: string
          nimi?: string
          nro?: number
          pack_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_pack_rounds_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "quiz_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_packs: {
        Row: {
          aksentti: string | null
          created_at: string
          hero_alt: string | null
          hero_image: string | null
          id: string
          jarjestys: number
          johdanto: string | null
          kausi_alku: string | null
          kausi_loppu: string | null
          kesto_min: number | null
          kohderyhma: string
          lasten_johdanto: string | null
          lasten_otsikko: string | null
          lasten_seo_description: string | null
          lasten_seo_title: string | null
          otsikko: string
          painos_nimi: string | null
          published_at: string | null
          sarja: string | null
          seo_description: string | null
          seo_title: string | null
          site_id: string
          slug: string
          status: string
          teema: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aksentti?: string | null
          created_at?: string
          hero_alt?: string | null
          hero_image?: string | null
          id?: string
          jarjestys?: number
          johdanto?: string | null
          kausi_alku?: string | null
          kausi_loppu?: string | null
          kesto_min?: number | null
          kohderyhma?: string
          lasten_johdanto?: string | null
          lasten_otsikko?: string | null
          lasten_seo_description?: string | null
          lasten_seo_title?: string | null
          otsikko: string
          painos_nimi?: string | null
          published_at?: string | null
          sarja?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id: string
          slug: string
          status?: string
          teema?: string | null
          updated_at?: string
        }
        Update: {
          aksentti?: string | null
          created_at?: string
          hero_alt?: string | null
          hero_image?: string | null
          id?: string
          jarjestys?: number
          johdanto?: string | null
          kausi_alku?: string | null
          kausi_loppu?: string | null
          kesto_min?: number | null
          kohderyhma?: string
          lasten_johdanto?: string | null
          lasten_otsikko?: string | null
          lasten_seo_description?: string | null
          lasten_seo_title?: string | null
          otsikko?: string
          painos_nimi?: string | null
          published_at?: string | null
          sarja?: string | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string
          slug?: string
          status?: string
          teema?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_packs_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_plays: {
        Row: {
          entry: string | null
          feedback: number | null
          id: string
          kysymyksia: number | null
          landing_path: string | null
          oikein: number | null
          platform: string
          played_at: string | null
          quiz_id: string | null
          referrer_host: string | null
          score: number | null
          session_id: string | null
          share_channel: string | null
          shared: boolean | null
          total: number | null
        }
        ComputedFields: never
        Insert: {
          entry?: string | null
          feedback?: number | null
          id?: string
          kysymyksia?: number | null
          landing_path?: string | null
          oikein?: number | null
          platform: string
          played_at?: string | null
          quiz_id?: string | null
          referrer_host?: string | null
          score?: number | null
          session_id?: string | null
          share_channel?: string | null
          shared?: boolean | null
          total?: number | null
        }
        Update: {
          entry?: string | null
          feedback?: number | null
          id?: string
          kysymyksia?: number | null
          landing_path?: string | null
          oikein?: number | null
          platform?: string
          played_at?: string | null
          quiz_id?: string | null
          referrer_host?: string | null
          score?: number | null
          session_id?: string | null
          share_channel?: string | null
          shared?: boolean | null
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_plays_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_plays_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_suosio: {
        Row: {
          paivitetty: string
          quiz_id: string
          selaimia_90pv: number
        }
        ComputedFields: never
        Insert: {
          paivitetty?: string
          quiz_id: string
          selaimia_90pv: number
        }
        Update: {
          paivitetty?: string
          quiz_id?: string
          selaimia_90pv?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_suosio_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: true
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_suosio_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: true
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_suositukset: {
        Row: {
          ehdotettu_id: string
          ehdotettu_tyyppi: string
          laatu: string
          laskettu: string
          pisteet: number
          pistesija: number | null
          quiz_id: string
          sija: number | null
          syyt: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ehdotettu_id: string
          ehdotettu_tyyppi: string
          laatu: string
          laskettu?: string
          pisteet: number
          pistesija?: number | null
          quiz_id: string
          sija?: number | null
          syyt?: NonNullable<Json>
        }
        Update: {
          ehdotettu_id?: string
          ehdotettu_tyyppi?: string
          laatu?: string
          laskettu?: string
          pisteet?: number
          pistesija?: number | null
          quiz_id?: string
          sija?: number | null
          syyt?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "quiz_suositukset_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_suositukset_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_suositus_poikkeukset: {
        Row: {
          created_at: string
          ehdotettu_id: string
          ehdotettu_tyyppi: string
          huomio: string | null
          quiz_id: string
          toiminto: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ehdotettu_id: string
          ehdotettu_tyyppi: string
          huomio?: string | null
          quiz_id: string
          toiminto: string
        }
        Update: {
          created_at?: string
          ehdotettu_id?: string
          ehdotettu_tyyppi?: string
          huomio?: string | null
          quiz_id?: string
          toiminto?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_suositus_poikkeukset_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quiz_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_suositus_poikkeukset_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          category: string
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean
          game_mode: string | null
          genre: string | null
          haaste: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string
          ig_tilit: string[]
          image_url: string | null
          is_daily: boolean | null
          kausi: string
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[]
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string
          status: string
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty: string
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean
          game_mode?: string | null
          genre?: string | null
          haaste?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string
          ig_tilit?: string[]
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform: string
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[]
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug: string
          status?: string
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title: string
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean
          game_mode?: string | null
          genre?: string | null
          haaste?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string
          ig_tilit?: string[]
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[]
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string
          status?: string
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes_backup_20261212_rework: {
        Row: {
          backed_up_at: string | null
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      quizzes_backup_20261213_joulu: {
        Row: {
          backed_up_at: string | null
          category: string | null
          collection: string | null
          created_at: string | null
          created_by: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          emoji_hint: string | null
          era: string | null
          fanitasot: Json | null
          featured_in_category: boolean | null
          game_mode: string | null
          genre: string | null
          hero_alt: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          hero_side: string | null
          id: string | null
          ig_tilit: string[] | null
          image_url: string | null
          is_daily: boolean | null
          kausi: string | null
          korttinimi: string | null
          lasten_aihe: string | null
          learn: Json | null
          lukija: string | null
          paikkakunnat: string[] | null
          platform: string | null
          play_count: number | null
          published_at: string | null
          scheduled_for: string | null
          section_tags: string[] | null
          seo_description: string | null
          seo_title: string | null
          site_id: string | null
          slug: string | null
          status: string | null
          subcollection: string | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
          tone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          category?: string | null
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          emoji_hint?: string | null
          era?: string | null
          fanitasot?: Json | null
          featured_in_category?: boolean | null
          game_mode?: string | null
          genre?: string | null
          hero_alt?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          hero_side?: string | null
          id?: string | null
          ig_tilit?: string[] | null
          image_url?: string | null
          is_daily?: boolean | null
          kausi?: string | null
          korttinimi?: string | null
          lasten_aihe?: string | null
          learn?: Json | null
          lukija?: string | null
          paikkakunnat?: string[] | null
          platform?: string | null
          play_count?: number | null
          published_at?: string | null
          scheduled_for?: string | null
          section_tags?: string[] | null
          seo_description?: string | null
          seo_title?: string | null
          site_id?: string | null
          slug?: string | null
          status?: string | null
          subcollection?: string | null
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
          tone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      rajanaapurit_pelit: {
        Row: {
          aihe: string
          entry: string | null
          id: string
          landing_path: string | null
          maanosa: string | null
          maat: string[]
          oikein: number
          paivan_reitti: boolean
          played_at: string
          referrer_host: string | null
          session_id: string | null
          siemen: string
          yritys: number
        }
        ComputedFields: never
        Insert: {
          aihe?: string
          entry?: string | null
          id?: string
          landing_path?: string | null
          maanosa?: string | null
          maat: string[]
          oikein: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen: string
          yritys: number
        }
        Update: {
          aihe?: string
          entry?: string | null
          id?: string
          landing_path?: string | null
          maanosa?: string | null
          maat?: string[]
          oikein?: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen?: string
          yritys?: number
        }
        Relationships: []
      }
      saaniekka_kierrokset: {
        Row: {
          havaittu: string
          julkaistaan: string
          luotu: string
          pvm: string
          slotti: string
          tehtavat: NonNullable<Json>
          versio: number
        }
        ComputedFields: never
        Insert: {
          havaittu: string
          julkaistaan: string
          luotu?: string
          pvm: string
          slotti: string
          tehtavat: NonNullable<Json>
          versio?: number
        }
        Update: {
          havaittu?: string
          julkaistaan?: string
          luotu?: string
          pvm?: string
          slotti?: string
          tehtavat?: NonNullable<Json>
          versio?: number
        }
        Relationships: []
      }
      saaniekka_paivat: {
        Row: {
          julkaistaan: string
          luotu: string
          pvm: string
          rivit: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          julkaistaan: string
          luotu?: string
          pvm: string
          rivit: NonNullable<Json>
        }
        Update: {
          julkaistaan?: string
          luotu?: string
          pvm?: string
          rivit?: NonNullable<Json>
        }
        Relationships: []
      }
      schedule_rules: {
        Row: {
          active: boolean
          auto_filled: boolean
          content_id: string
          content_type: string
          created_at: string
          editorial_note: string | null
          id: string
          intro_headline: string | null
          intro_source_url: string | null
          intro_text: string | null
          scheduled_date: string | null
          site_id: string
          strategy: string
          tag: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          auto_filled?: boolean
          content_id: string
          content_type: string
          created_at?: string
          editorial_note?: string | null
          id?: string
          intro_headline?: string | null
          intro_source_url?: string | null
          intro_text?: string | null
          scheduled_date?: string | null
          site_id: string
          strategy: string
          tag?: string | null
          weight?: number
        }
        Update: {
          active?: boolean
          auto_filled?: boolean
          content_id?: string
          content_type?: string
          created_at?: string
          editorial_note?: string | null
          id?: string
          intro_headline?: string | null
          intro_source_url?: string | null
          intro_text?: string | null
          scheduled_date?: string | null
          site_id?: string
          strategy?: string
          tag?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "schedule_rules_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      seuraavaksi_tapahtumat: {
        Row: {
          created_at: string
          id: number
          kohde: string
          kohde_polku: string | null
          kokoelma: string | null
          lahde: string
          mitattava: boolean | null
          monikysymys: boolean | null
          nakyma: string
          nakyma_id: string | null
          paikka: number
          pilotti: string | null
          porras: string | null
          saanto: string | null
          tapahtuma: string
          testi: boolean
          tyyppi: string
          uusinta: boolean | null
          versio: string | null
          vierailu_id: string | null
          vierailun_visa: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          kohde: string
          kohde_polku?: string | null
          kokoelma?: string | null
          lahde: string
          mitattava?: boolean | null
          monikysymys?: boolean | null
          nakyma: string
          nakyma_id?: string | null
          paikka: number
          pilotti?: string | null
          porras?: string | null
          saanto?: string | null
          tapahtuma: string
          testi?: boolean
          tyyppi: string
          uusinta?: boolean | null
          versio?: string | null
          vierailu_id?: string | null
          vierailun_visa?: number | null
        }
        Update: {
          created_at?: string
          id?: never
          kohde?: string
          kohde_polku?: string | null
          kokoelma?: string | null
          lahde?: string
          mitattava?: boolean | null
          monikysymys?: boolean | null
          nakyma?: string
          nakyma_id?: string | null
          paikka?: number
          pilotti?: string | null
          porras?: string | null
          saanto?: string | null
          tapahtuma?: string
          testi?: boolean
          tyyppi?: string
          uusinta?: boolean | null
          versio?: string | null
          vierailu_id?: string | null
          vierailun_visa?: number | null
        }
        Relationships: []
      }
      seurademo_tulokset: {
        Row: {
          created_at: string
          id: string
          kesto_ms: number
          nimimerkki: string
          oikein: number
          pisteet: number
          session_id: string
          seura: string
          viikko: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kesto_ms: number
          nimimerkki: string
          oikein: number
          pisteet: number
          session_id: string
          seura: string
          viikko: string
        }
        Update: {
          created_at?: string
          id?: string
          kesto_ms?: number
          nimimerkki?: string
          oikein?: number
          pisteet?: number
          session_id?: string
          seura?: string
          viikko?: string
        }
        Relationships: []
      }
      sites: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          slug: string
          theme_token: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          slug: string
          theme_token?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          slug?: string
          theme_token?: string | null
        }
        Relationships: []
      }
      social_accounts: {
        Row: {
          access_token: string | null
          created_at: string
          external_account_id: string | null
          external_account_name: string | null
          id: string
          last_error: string | null
          platform: string
          site_id: string
          status: string
          token_expires_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          created_at?: string
          external_account_id?: string | null
          external_account_name?: string | null
          id?: string
          last_error?: string | null
          platform: string
          site_id: string
          status?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string | null
          created_at?: string
          external_account_id?: string | null
          external_account_name?: string | null
          id?: string
          last_error?: string | null
          platform?: string
          site_id?: string
          status?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_accounts_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      social_posts: {
        Row: {
          copy_text: string | null
          created_at: string
          created_by: string | null
          error_message: string | null
          external_post_id: string | null
          id: string
          image_url: string | null
          platform: string
          posted_at: string | null
          scheduled_at: string | null
          site_id: string
          source_id: string | null
          source_type: string
          status: string
          target_date: string | null
          template_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          copy_text?: string | null
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          external_post_id?: string | null
          id?: string
          image_url?: string | null
          platform: string
          posted_at?: string | null
          scheduled_at?: string | null
          site_id: string
          source_id?: string | null
          source_type: string
          status?: string
          target_date?: string | null
          template_id?: string | null
          updated_at?: string
        }
        Update: {
          copy_text?: string | null
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          external_post_id?: string | null
          id?: string
          image_url?: string | null
          platform?: string
          posted_at?: string | null
          scheduled_at?: string | null
          site_id?: string
          source_id?: string | null
          source_type?: string
          status?: string
          target_date?: string | null
          template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_posts_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_posts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "social_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      social_templates: {
        Row: {
          active: boolean
          aspect_ratio: string
          content_scope: string
          created_at: string
          id: string
          image_url: string
          name: string
          site_id: string
          sort_order: number
          theme_key: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          aspect_ratio?: string
          content_scope?: string
          created_at?: string
          id?: string
          image_url: string
          name: string
          site_id: string
          sort_order?: number
          theme_key?: string
        }
        Update: {
          active?: boolean
          aspect_ratio?: string
          content_scope?: string
          created_at?: string
          id?: string
          image_url?: string
          name?: string
          site_id?: string
          sort_order?: number
          theme_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_templates_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      suositut_7pv: {
        Row: {
          jakso_alku: string
          jakso_loppu: string
          kaikki_pelit: number
          laskettu_pvm: string
          pelaajat: number
          pelit: number
          quiz_id: string
        }
        ComputedFields: never
        Insert: {
          jakso_alku: string
          jakso_loppu: string
          kaikki_pelit: number
          laskettu_pvm: string
          pelaajat: number
          pelit: number
          quiz_id: string
        }
        Update: {
          jakso_alku?: string
          jakso_loppu?: string
          kaikki_pelit?: number
          laskettu_pvm?: string
          pelaajat?: number
          pelit?: number
          quiz_id?: string
        }
        Relationships: []
      }
      synttarit_greetings: {
        Row: {
          age: number | null
          created_at: string
          id: string
          recipient: string
          sort: number
          status: string
          text: string
          tone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          created_at?: string
          id?: string
          recipient?: string
          sort?: number
          status?: string
          text: string
          tone: string
          updated_at?: string
        }
        Update: {
          age?: number | null
          created_at?: string
          id?: string
          recipient?: string
          sort?: number
          status?: string
          text?: string
          tone?: string
          updated_at?: string
        }
        Relationships: []
      }
      synttarit_pages: {
        Row: {
          age: number | null
          body: NonNullable<Json>
          created_at: string
          eyebrow: string | null
          hero_image_credit: string | null
          hero_image_url: string | null
          id: string
          ingress: string | null
          meta_chips: string[]
          meta_description: string | null
          published_at: string | null
          related_slugs: string[]
          seo_title: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          body?: NonNullable<Json>
          created_at?: string
          eyebrow?: string | null
          hero_image_credit?: string | null
          hero_image_url?: string | null
          id?: string
          ingress?: string | null
          meta_chips?: string[]
          meta_description?: string | null
          published_at?: string | null
          related_slugs?: string[]
          seo_title?: string | null
          slug: string
          status?: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          age?: number | null
          body?: NonNullable<Json>
          created_at?: string
          eyebrow?: string | null
          hero_image_credit?: string | null
          hero_image_url?: string | null
          id?: string
          ingress?: string | null
          meta_chips?: string[]
          meta_description?: string | null
          published_at?: string | null
          related_slugs?: string[]
          seo_title?: string | null
          slug?: string
          status?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      testiselaimet: {
        Row: {
          lisatty: string
          nimi: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          lisatty?: string
          nimi?: string | null
          session_id: string
        }
        Update: {
          lisatty?: string
          nimi?: string | null
          session_id?: string
        }
        Relationships: []
      }
      tmp_kuvavisat_2026_aktivointi: {
        Row: {
          id: string | null
          otettu: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          otettu?: string | null
          type?: string | null
        }
        Update: {
          id?: string | null
          otettu?: string | null
          type?: string | null
        }
        Relationships: []
      }
      tupla_pelit: {
        Row: {
          entry: string | null
          id: string
          kysymykset: string[]
          landing_path: string | null
          oikein: number
          paivan_sarja: boolean
          played_at: string
          referrer_host: string | null
          saalis: number
          session_id: string | null
          siemen: string
          syy: string
          teema: string
        }
        ComputedFields: never
        Insert: {
          entry?: string | null
          id?: string
          kysymykset?: string[]
          landing_path?: string | null
          oikein: number
          paivan_sarja?: boolean
          played_at?: string
          referrer_host?: string | null
          saalis: number
          session_id?: string | null
          siemen: string
          syy: string
          teema: string
        }
        Update: {
          entry?: string | null
          id?: string
          kysymykset?: string[]
          landing_path?: string | null
          oikein?: number
          paivan_sarja?: boolean
          played_at?: string
          referrer_host?: string | null
          saalis?: number
          session_id?: string | null
          siemen?: string
          syy?: string
          teema?: string
        }
        Relationships: []
      }
      vaalipiirien_rajat: {
        Row: {
          accepted: boolean
          border_type: string
          created_at: string | null
          id: string
          note: string | null
          source: string | null
          vaalipiiri_a: string
          vaalipiiri_b: string
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          border_type: string
          created_at?: string | null
          id?: string
          note?: string | null
          source?: string | null
          vaalipiiri_a: string
          vaalipiiri_b: string
        }
        Update: {
          accepted?: boolean
          border_type?: string
          created_at?: string | null
          id?: string
          note?: string | null
          source?: string | null
          vaalipiiri_a?: string
          vaalipiiri_b?: string
        }
        Relationships: [
          {
            foreignKeyName: "vaalipiirien_rajat_vaalipiiri_a_fkey"
            columns: ["vaalipiiri_a"]
            isOneToOne: false
            referencedRelation: "vaalipiirit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vaalipiirien_rajat_vaalipiiri_b_fkey"
            columns: ["vaalipiiri_b"]
            isOneToOne: false
            referencedRelation: "vaalipiirit"
            referencedColumns: ["id"]
          },
        ]
      }
      vaalipiiriketju_pelit: {
        Row: {
          edustajat: string[]
          entry: string | null
          id: string
          landing_path: string | null
          oikein: number
          paivan_reitti: boolean
          played_at: string
          referrer_host: string | null
          session_id: string | null
          siemen: string
          yritys: number
        }
        ComputedFields: never
        Insert: {
          edustajat: string[]
          entry?: string | null
          id?: string
          landing_path?: string | null
          oikein: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen: string
          yritys: number
        }
        Update: {
          edustajat?: string[]
          entry?: string | null
          id?: string
          landing_path?: string | null
          oikein?: number
          paivan_reitti?: boolean
          played_at?: string
          referrer_host?: string | null
          session_id?: string | null
          siemen?: string
          yritys?: number
        }
        Relationships: []
      }
      vaalipiirit: {
        Row: {
          created_at: string | null
          id: string
          maakunnat: string[]
          name: string
          seats_2023: number
          short_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id: string
          maakunnat: string[]
          name: string
          seats_2023: number
          short_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          maakunnat?: string[]
          name?: string
          seats_2023?: number
          short_name?: string
        }
        Relationships: []
      }
      vihjepeli_pelit: {
        Row: {
          aihe: string
          arvaukset: string[] | null
          entry: string | null
          esikatselu: boolean
          id: string
          kohde: string
          landing_path: string | null
          lopetus: string | null
          oikein: boolean
          paivan_kohde: boolean
          pisteet: number | null
          played_at: string
          referrer_host: string | null
          saanto: number | null
          session_id: string | null
          siemen: string
          vihjeet: string[] | null
        }
        ComputedFields: never
        Insert: {
          aihe: string
          arvaukset?: string[] | null
          entry?: string | null
          esikatselu?: boolean
          id?: string
          kohde: string
          landing_path?: string | null
          lopetus?: string | null
          oikein: boolean
          paivan_kohde?: boolean
          pisteet?: number | null
          played_at?: string
          referrer_host?: string | null
          saanto?: number | null
          session_id?: string | null
          siemen: string
          vihjeet?: string[] | null
        }
        Update: {
          aihe?: string
          arvaukset?: string[] | null
          entry?: string | null
          esikatselu?: boolean
          id?: string
          kohde?: string
          landing_path?: string | null
          lopetus?: string | null
          oikein?: boolean
          paivan_kohde?: boolean
          pisteet?: number | null
          played_at?: string
          referrer_host?: string | null
          saanto?: number | null
          session_id?: string | null
          siemen?: string
          vihjeet?: string[] | null
        }
        Relationships: []
      }
      vihjepeli_vihjeet: {
        Row: {
          aihe: string
          id: string
          kohde: string
          lahde: string | null
          luotu: string
          nappiotsikko: string | null
          otsikko: string | null
          tarkistettu: boolean
          taso: number
          teksti: string
        }
        ComputedFields: never
        Insert: {
          aihe: string
          id?: string
          kohde: string
          lahde?: string | null
          luotu?: string
          nappiotsikko?: string | null
          otsikko?: string | null
          tarkistettu?: boolean
          taso: number
          teksti: string
        }
        Update: {
          aihe?: string
          id?: string
          kohde?: string
          lahde?: string | null
          luotu?: string
          nappiotsikko?: string | null
          otsikko?: string | null
          tarkistettu?: boolean
          taso?: number
          teksti?: string
        }
        Relationships: []
      }
    }
    Views: {
      alypelit_lapaisy: {
        Row: {
          aihe: string | null
          aloitetut: number | null
          aloituspaiva: string | null
          kokoelma: string | null
          lahde: string | null
          lapaisy_pct: number | null
          loppuun: number | null
          luovutetut: number | null
          paivan_haaste: boolean | null
          peli: string | null
          taso: string | null
          tulos_ka: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      alypelit_mittarit: {
        Row: {
          kanava: string | null
          lahde: string | null
          maara: number | null
          paiva: string | null
          peli: string | null
          tapahtuma: string | null
          tulos_mukana: boolean | null
          vierailuja: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      alypelit_paivaraportti: {
        Row: {
          aloitetut: number | null
          kesto_s_mediaani: number | null
          lahde: string | null
          luovutetut: number | null
          paiva: string | null
          paivan_haaste: boolean | null
          peli: string | null
          ratkaistut: number | null
          ratkaisu_pct: number | null
          taso: string | null
          vihjeita_ka: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      alypelit_passi_ja_banneri: {
        Row: {
          ala_rakentaa_laura: number | null
          ala_rakentaa_mikko: number | null
          kaikki_alypelit_laura: number | null
          kaikki_alypelit_mikko: number | null
          muut_alypelit: number | null
          paiva: string | null
          passeja_taynna: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      alypelit_vierailut: {
        Row: {
          loppuun_peleja_ka: number | null
          osuus_2plus_pct: number | null
          paiva: string | null
          vierailut_2plus: number | null
          vierailut_aloitus: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      alypelit_yritykset: {
        Row: {
          aihe: string | null
          aloituspaiva: string | null
          kokoelma: string | null
          lahde: string | null
          luovutus: boolean | null
          max: number | null
          paivan_haaste: boolean | null
          peli: string | null
          pisteet: number | null
          taso: string | null
          valmis: boolean | null
          vierailu_id: string | null
          yritys_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      celebrity_vote_counts: {
        Row: {
          celebrity_id: string | null
          ei_tunnista_count: number | null
          ei_uppoa_count: number | null
          ihan_ok_count: number | null
          legenda_count: number | null
          question_type: string | null
          rakastan_count: number | null
          total_count: number | null
          tuttu_count: number | null
          vote_date: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "celebrity_votes_celebrity_id_fkey"
            columns: ["celebrity_id"]
            isOneToOne: false
            referencedRelation: "celebrities"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_knockout_option_stats: {
        Row: {
          appearances: number | null
          knockout_id: string | null
          option_id: string | null
          tournament_wins: number | null
          wins: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "diggaa_knockout_options_knockout_id_fkey"
            columns: ["knockout_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockouts"
            referencedColumns: ["id"]
          },
        ]
      }
      diggaa_knockout_pair_stats: {
        Row: {
          knockout_id: string | null
          opt_hi: string | null
          opt_lo: string | null
          winner_option_id: string | null
          wins: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "diggaa_knockout_battles_winner_option_id_fkey"
            columns: ["winner_option_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_option_stats"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "diggaa_knockout_battles_winner_option_id_fkey"
            columns: ["winner_option_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockout_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diggaa_knockout_sessions_knockout_id_fkey"
            columns: ["knockout_id"]
            isOneToOne: false
            referencedRelation: "diggaa_knockouts"
            referencedColumns: ["id"]
          },
        ]
      }
      jako_mittarit: {
        Row: {
          alkaen: string | null
          aloitukset: number | null
          avaukset: number | null
          jaetut_linkit: number | null
          pelimuoto: string | null
          valmiit_kierrokset: number | null
          variantti: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      jatkuvuus_pelit: {
        Row: {
          aika: string | null
          entry: string | null
          lahde: string | null
          pelimuoto: string | null
          session_id: string | null
          tapahtuma: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      jatkuvuus_vierailut: {
        Row: {
          alku: string | null
          aloitetut: number | null
          ensimmainen_pelimuoto: string | null
          entry: string | null
          eri_muotoja: number | null
          eri_muotoja_valmiit: number | null
          loppu: string | null
          mitattu: boolean | null
          paiva: string | null
          palaava: boolean | null
          session_id: string | null
          suora: boolean | null
          valmiit: number | null
          vierailu_nro: number | null
          viikko: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      jatkuvuus_viikko: {
        Row: {
          aloitetut: number | null
          kokonaan_mitattu: boolean | null
          lapaisy_pct: number | null
          muoto_vaihtui_pct: number | null
          palaavat_pct: number | null
          palaavat_pelaajat: number | null
          pelaajat: number | null
          pelaavat_vierailut: number | null
          suorat_vah2_pct: number | null
          suorat_vierailut: number | null
          vah2_pct: number | null
          vah3_pct: number | null
          vah5_pct: number | null
          valmiit: number | null
          valmiit_ka: number | null
          vierailut: number | null
          viikko: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      juna_asemat: {
        Row: {
          id: string | null
          junia_paivassa: number | null
          kaupunki_id: string | null
          koodi: string | null
          lat: number | null
          lon: number | null
          nimi: string | null
          status: string | null
          tyyppi: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      juna_reitit: {
        Row: {
          asemat: Json | null
          id: string | null
          juna: string | null
          lahto: string | null
          maaranpaa: string | null
          reitti: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      karttapelit_mittarit: {
        Row: {
          alue: string | null
          maara: number | null
          paiva: string | null
          passi_ka: number | null
          passi_tavoite_ka: number | null
          peli: string | null
          tapa: string | null
          tapahtuma: string | null
          tulos: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      karttapelit_vierailut: {
        Row: {
          eri_peleja_ka: number | null
          jaetusta_aloittaneet: number | null
          osuus_2plus_pct: number | null
          paiva: string | null
          vierailut_2plus: number | null
          vierailut_aloitus: number | null
          vierailut_valmis: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      kelikamera_raportti: {
        Row: {
          aloitukset: number | null
          arkisto: boolean | null
          keskeytykset: number | null
          luovutukset: number | null
          pvm: string | null
          ratkaistu: number | null
          ratkaistu_ensimmaisella: number | null
          ratkaistu_ilman_vihjeita: number | null
          yritykset_loppu: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      kelikamera_vihjekaytto: {
        Row: {
          avasi: number | null
          pvm: string | null
          tarjolla: number | null
          vihje: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      kortti_kokeilu_mittarit: {
        Row: {
          alkaen: string | null
          klikkaukset: number | null
          klikkaus_pct: number | null
          kokeilu: string | null
          naytot: number | null
          versio: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      kysymys_oikein: {
        Row: {
          oikein_pct: number | null
          question_id: string | null
          vastauksia: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "kysymys_vastaukset_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      paivan_visa_oikein: {
        Row: {
          nro: number | null
          oikein_pct: number | null
          pvm: string | null
          vastauksia: number | null
          versio: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_aiheet_nimet: {
        Row: {
          aihe_avain: string | null
          aihe_nimi: string | null
          aihe_tyyppi: string | null
          created_at: string | null
          kohde_id: string | null
          kohde_nimi: string | null
          kohde_tyyppi: string | null
          lahde: string | null
          paino: number | null
          slug: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_cards: {
        Row: {
          badge: string | null
          category: string | null
          collection: string | null
          custom_slug: string | null
          description: string | null
          difficulty: string | null
          display_title: string | null
          game_mode: string | null
          genre: string | null
          hero_focal_x: number | null
          hero_focal_y: number | null
          hero_image: string | null
          id: string | null
          kausi: string | null
          paikkakunnat: string[] | null
          play_count: number | null
          published_at: string | null
          question_count: number | null
          section_tags: string[] | null
          site_id: string | null
          slug: string | null
          subcollection: string | null
          suosio_90pv: number | null
          tags: string[] | null
          target_age: string | null
          teaser: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          badge?: never
          category?: string | null
          collection?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          game_mode?: string | null
          genre?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          id?: string | null
          kausi?: string | null
          paikkakunnat?: string[] | null
          play_count?: number | null
          published_at?: string | null
          question_count?: never
          section_tags?: string[] | null
          site_id?: string | null
          slug?: string | null
          subcollection?: string | null
          suosio_90pv?: never
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
        }
        Update: {
          badge?: never
          category?: string | null
          collection?: string | null
          custom_slug?: string | null
          description?: string | null
          difficulty?: string | null
          display_title?: string | null
          game_mode?: string | null
          genre?: string | null
          hero_focal_x?: number | null
          hero_focal_y?: number | null
          hero_image?: string | null
          id?: string | null
          kausi?: string | null
          paikkakunnat?: string[] | null
          play_count?: number | null
          published_at?: string | null
          question_count?: never
          section_tags?: string[] | null
          site_id?: string | null
          slug?: string | null
          subcollection?: string | null
          suosio_90pv?: never
          tags?: string[] | null
          target_age?: string | null
          teaser?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      seuraavaksi_kattavuus: {
        Row: {
          klikattiin: number | null
          kohde_polku: string | null
          kokoelma: string | null
          mitattava: boolean | null
          nakyi: number | null
          paikka: number | null
          paiva: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      seuraavaksi_mittarit: {
        Row: {
          alkaen: string | null
          klikkaukset: number | null
          klikkaus_pct: number | null
          nakyma: string | null
          naytot: number | null
          paikka: number | null
          ryhma: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      seuraavaksi_paamittari: {
        Row: {
          aloitukset: number | null
          kelvolliset: number | null
          kokoelma: string | null
          loppuun: number | null
          paamittari_pct: number | null
          paamittari_raaka_pct: number | null
          paiva: string | null
          pilotti: string | null
          siirtyi_mittaamattomaan: number | null
          toiset_vastaukset: number | null
          tulosnakymat: number | null
          uusinnat: number | null
          vain_mittaamattomia: number | null
          versio: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      seuraavaksi_suppilo: {
        Row: {
          aloittivat: number | null
          klikkasivat: number | null
          kokoelma: string | null
          mitattava: boolean | null
          nakivat: number | null
          paikka: number | null
          paiva: string | null
          pelasivat_loppuun: number | null
          pilotti: string | null
          toinen_vastaus: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      seuraavaksi_vierailut: {
        Row: {
          kokoelma: string | null
          paiva: string | null
          vahintaan_kaksi: number | null
          vierailut: number | null
          visoja_keskimaarin: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pelilahteet: {
        Row: {
          entry: string | null
          landing_path: string | null
          paiva: string | null
          pelit: number | null
          referrer_host: string | null
          sessiot: number | null
          taulu: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_today_picks: {
        Row: {
          content_id: string | null
          content_type: string | null
          rule_id: string | null
          site_id: string | null
          strategy: string | null
          tag: string | null
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          content_id?: string | null
          content_type?: string | null
          rule_id?: string | null
          site_id?: string | null
          strategy?: string | null
          tag?: string | null
          weight?: number | null
        }
        Update: {
          content_id?: string | null
          content_type?: string | null
          rule_id?: string | null
          site_id?: string | null
          strategy?: string | null
          tag?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "schedule_rules_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _widget_muodot: {
        Args: { a: string; b: string }
        Returns: {
          avain: string
          pelit: number
          pv: string
        }[]
      }
      _widget_pelit: { Args: { a: string; b: string }; Returns: number }
      aanivisa_arvo_setti: {
        Args: {
          p_edelliset: string[]
          p_ryhma: string
          p_siemen: string
          p_site_id: string
          p_vain_aktiiviset?: boolean
        }
        Returns: string[]
      }
      aanivisa_viikon_aanet: {
        Args: {
          p_ryhma: string
          p_site_id: string
          p_vain_aktiiviset?: boolean
        }
        Returns: {
          idt: string[]
          viikko: number
          vuosi: number
        }[]
      }
      admin_visa_tilastot: {
        Args: { p_site: string }
        Returns: {
          pelit: number
          pelit_30pv: number
          peukku_alas: number
          peukku_ylos: number
          quiz_id: string
        }[]
      }
      aihe_avain: { Args: { t: string }; Returns: string }
      areyoou_daily_test: { Args: { p_edition: string }; Returns: string }
      areyoou_home: {
        Args: { p_edition: string; p_key?: string }
        Returns: Json
      }
      areyoou_is_live: {
        Args: { p_publish_at: string; p_status: string }
        Returns: boolean
      }
      areyoou_key_ok: { Args: { p_key: string }; Returns: boolean }
      areyoou_md_in: {
        Args: { p_day: string; p_end: string; p_start: string }
        Returns: boolean
      }
      areyoou_save_draft: {
        Args: { p_key: string; p_test: Json }
        Returns: string
      }
      areyoou_test_in_season: {
        Args: { p_day: string; p_test: string }
        Returns: boolean
      }
      areyoou_test_preview: {
        Args: { p_edition: string; p_key: string; p_slug: string }
        Returns: Json
      }
      areyoou_today: { Args: { p_edition: string }; Returns: string }
      areyoou_track: {
        Args: {
          p_event: string
          p_key: string
          p_profile?: string
          p_test: string
        }
        Returns: undefined
      }
      helsinki_tanaan: { Args: Record<PropertyKey, never>; Returns: string }
      ig_bio: {
        Args: { p_site: string }
        Returns: {
          julkaistu_at: string
          julkaisu_id: string
          kampanja: string
          kokoelma: string
          kuva: string
          otsikko: string
          paiva: string
          quiz_id: string
          slotti: string
        }[]
      }
      kahvitauko_julkinen_kytkin: { Args: { k: string }; Returns: boolean }
      kahvitauko_kirjaa_varapainos: {
        Args: { naytetty: string; p: string }
        Returns: undefined
      }
      kauden_etaisyys: {
        Args: { kausi: string; osiot: string[]; pv: string }
        Returns: number
      }
      kirjaa_eteneminen: {
        Args: { p_kierros_id: string; p_kysymys: number }
        Returns: undefined
      }
      kirjaa_ig: {
        Args: { p_julkaisu?: string; p_tapahtuma: string }
        Returns: undefined
      }
      kirjaa_nosto: {
        Args: {
          p_intro?: string
          p_kategoria?: string
          p_quiz: string
          p_slotti: string
          p_tapahtuma: string
        }
        Returns: undefined
      }
      kt_kohdistuksen_virheet: { Args: { k: Json }; Returns: string[] }
      kt_vie_ehdotus: {
        Args: { ehdotus: string; vieja: string }
        Returns: undefined
      }
      kuvavisa_haaste_luo: {
        Args: {
          p_kuva_idt: string[]
          p_kuvavisa: string
          p_kysymyksia: number
          p_maanosa?: string
          p_oikein: number
          p_pisteet: number
          p_site_id: string
          p_taso?: string
        }
        Returns: string
      }
      kuvavisa_viikon_kuvat: {
        Args: { p_site_id: string }
        Returns: {
          idt: string[]
          viikko: number
          vuosi: number
        }[]
      }
      laske_johdetut_aiheet: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      laske_pelien_aiheet: { Args: Record<PropertyKey, never>; Returns: number }
      laske_suositukset: { Args: Record<PropertyKey, never>; Returns: number }
      merkitse_jaetuksi: {
        Args: { p_id: string; p_kanava: string }
        Returns: undefined
      }
      ootko_etusivu: { Args: { p_key?: string }; Returns: Json }
      ootko_is_live: {
        Args: { p_publish_at: string; p_status: string }
        Returns: boolean
      }
      ootko_key_ok: { Args: { p_key: string }; Returns: boolean }
      ootko_paivan_testi: { Args: Record<PropertyKey, never>; Returns: string }
      ootko_tallenna_luonnos: {
        Args: { p_key: string; p_test: Json }
        Returns: string
      }
      ootko_testi_esikatselu: {
        Args: { p_key: string; p_slug: string }
        Returns: Json
      }
      ootko_track: {
        Args: {
          p_event: string
          p_key: string
          p_profile?: string
          p_test: string
        }
        Returns: undefined
      }
      paivan_sankari: {
        Args: { p_date: string; p_site: string }
        Returns: {
          birth_date: string
          celebrity_id: string
          custom_slug: string
          death_date: string
          ika: number
          image_focal_x: number
          image_focal_y: number
          image_url: string
          intro_text: string
          name: string
          quiz_id: string
          quiz_slug: string
          quiz_title: string
          role: string
          slug: string
        }[]
      }
      paivan_sankarit: {
        Args: { p_from: string; p_site: string; p_to: string }
        Returns: {
          death_date: string
          ika: number
          name: string
          paiva: string
          quiz_id: string
        }[]
      }
      paivan_visa_ehdokas: {
        Args: { p_date: string; p_site: string }
        Returns: string
      }
      paivan_visa_tanaan: {
        Args: { p_site: string }
        Returns: {
          auto_filled: boolean
          intro_headline: string
          intro_text: string
          paiva: string
          quiz_id: string
          rule_id: string
          vaihdettu: boolean
        }[]
      }
      paivan_visa_varmista: {
        Args: { p_date: string; p_site: string }
        Returns: string
      }
      paivita_quiz_suosio: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      paivita_suositut_7pv: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      pv_kannen_virheet: { Args: { k: Json }; Returns: string[] }
      pv_kysymyksen_virheet: {
        Args: {
          k: Omit<
            Database["public"]["Tables"]["paivan_visa_kysymykset"]["Row"],
            Database["public"]["Tables"]["paivan_visa_kysymykset"]["ComputedFields"]
          >
          taysi: boolean
        }
        Returns: string[]
      }
      pv_paivan_virheet: { Args: { p_pvm: string }; Returns: string[] }
      pv_pelin_virheet: {
        Args: { kysymys: string; n: Json; p: string; taysi: boolean }
        Returns: string[]
      }
      pv_pisin_sana: { Args: { t: string }; Returns: number }
      pv_pituus: {
        Args: {
          arvo: string
          kentta: string
          maks: number
          pakollinen?: boolean
        }
        Returns: string[]
      }
      quiz_sisalto_hash: { Args: { p_quiz_id: string }; Returns: string }
      seurademo_tallenna: {
        Args: {
          p_kesto_ms: number
          p_nimimerkki: string
          p_oikein: number
          p_pisteet: number
          p_session: string
          p_seura: string
        }
        Returns: string
      }
      seurademo_tulostaulu: {
        Args: { p_session?: string; p_seura: string; p_viikko: string }
        Returns: {
          nimimerkki: string
          oikein: number
          oma: boolean
          pisteet: number
          sija: number
        }[]
      }
      seurademo_viikko: { Args: Record<PropertyKey, never>; Returns: string }
      slugify_name: { Args: { src: string }; Returns: string }
      suosituimmat_visat_7pv: {
        Args: { p_n?: number }
        Returns: {
          pelit: number
          quiz_id: string
        }[]
      }
      suositut_nyt: {
        Args: { p_min_kaikki?: number; p_min_pelit?: number; p_n?: number }
        Returns: {
          jakso_alku: string
          jakso_loppu: string
          kaikki_pelit: number
          pelaajat: number
          pelit: number
          quiz_id: string
        }[]
      }
      todays_celebrities: {
        Args: { p_site_id: string }
        Returns: {
          bio_intro: string | null
          bio_short: string | null
          birth_date: string
          birth_place: string | null
          created_at: string | null
          death_date: string | null
          death_place: string | null
          facts: Json | null
          facts_reviewed_at: string | null
          id: string
          ig_tilit: string[]
          image_credit: string | null
          image_focal_x: number | null
          image_focal_y: number | null
          image_license: string | null
          image_url: string | null
          intro_text: string | null
          is_hero: boolean | null
          laji: string | null
          name: string
          nickname: string | null
          nimi_elatiivi: string | null
          paivan_sankari: boolean
          platform: string | null
          politiikka_roolit: string[] | null
          priority: number | null
          role: string
          ryhma: string | null
          site_id: string | null
          slug: string | null
          suomalainen: boolean | null
          tiesitko: string | null
          trivia_quiz_id: string | null
          updated_at: string | null
          wikipedia_url: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "celebrities"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      unique_celebrity_slug: {
        Args: { self_id: string; src: string }
        Returns: string
      }
      visapaketti: { Args: { p_avain?: string; p_slug: string }; Returns: Json }
      visojen_pelit_30pv: {
        Args: { p_ids: string[] }
        Returns: {
          pelit: number
          quiz_id: string
        }[]
      }
      widget_tilanne: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
