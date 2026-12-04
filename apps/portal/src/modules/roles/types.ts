import type { StaffAbility } from '@servexa/shared';

export interface Role {
  id: number;
  key: string;
  /** In the request's locale. */
  name: string;
  name_ar: string;
  name_en: string;
  is_system: boolean;
  abilities: StaffAbility[];
  users_count: number;
  can_access_portal: boolean;
  /** What the editor must not change, from the API's own rules. */
  locked: {
    key: boolean;
    names: boolean;
    abilities: boolean;
    delete: boolean;
  };
}

export interface AbilityDefinition {
  key: StaffAbility;
  label: string;
  /** Abilities this one cannot work without; the API adds them on save. */
  requires: StaffAbility[];
  opens_portal: boolean;
}

export interface AbilityGroup {
  key: string;
  label: string;
  abilities: AbilityDefinition[];
}

export interface RolePayload {
  name_ar: string;
  name_en: string;
  abilities: StaffAbility[];
}

/** DELETE refused because users still hold the role. */
export interface RoleInUseBody {
  message: string;
  role_id: number;
  users_count: number;
}
