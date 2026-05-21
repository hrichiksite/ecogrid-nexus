export const PROFILE_PREFERENCES_KEY = "ecogrid_profile_preferences";

export type ProfilePreferences = {
  fullName: string;
  email: string;
  community: string;
};

export const defaultProfilePreferences: ProfilePreferences = {
  fullName: "John Eco-Warrior",
  email: "john@ecogrid.com",
  community: "Green Valley School",
};

export const loadProfilePreferences = (): ProfilePreferences => {
  if (typeof window === "undefined") return defaultProfilePreferences;

  try {
    const rawPreferences = window.localStorage.getItem(PROFILE_PREFERENCES_KEY);
    if (!rawPreferences) return defaultProfilePreferences;

    return {
      ...defaultProfilePreferences,
      ...JSON.parse(rawPreferences),
    };
  } catch (error) {
    console.warn("Failed to read profile preferences", error);
    return defaultProfilePreferences;
  }
};

export const saveProfilePreferences = (preferences: ProfilePreferences) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(PROFILE_PREFERENCES_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.warn("Failed to save profile preferences", error);
  }
};
