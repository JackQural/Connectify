/** Clan rules shared by the core and the browser form. No database imports here. */
export const CLAN_LIMITS = {
  name: { min: 3, max: 40 },
  description: { max: 1000 },
  message: { max: 2000 },
} as const;

export const TASK_LIMITS = { title: { max: 200 } } as const;
