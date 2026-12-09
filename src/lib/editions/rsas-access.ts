/** Module 1 is free to everyone; modules 2–10 are for members, as in Creating Critical Editions. */
export const canOpenModule = (free: boolean, isMember: boolean) => free || isMember;
