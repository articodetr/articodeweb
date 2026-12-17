/** Matches the CHECK constraint on `projects.id` and `services.id`. */
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export const slugHint = 'حروف إنجليزية صغيرة وأرقام وشرطات فقط، مثل: my-project.';
