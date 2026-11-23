// Canonical role names. Use these everywhere instead of inline string literals so a
// typo can't silently grant/deny access.
export const ROLES = {
  STUDENT: 'Student',
  TUTOR: 'Tutor',
  ADMIN: 'Admin',
  TUTOR_ADMIN: 'TutorAdmin',
}

export const STAFF_ROLES = [ROLES.ADMIN, ROLES.TUTOR, ROLES.TUTOR_ADMIN]

// Full control of the platform: billing, settings, course pricing, enrolments,
// creating accounts. Admin only.
//
// A TutorAdmin used to be in here, which made the role name misleading: their
// menu showed tutor tests and nothing else, but the 41 routes behind
// ADMIN_ROLES were all open to them, and so were the 31 with an inline check.
// Typing a URL, or calling the API directly, reached refunds, platform
// settings, course prices and enrolment access.
//
// Worst of it: POST /api/admin/users was on this list, so a TutorAdmin could
// create a new account with role Admin and hand themselves everything.
//
// It is Admin only now. Anything a TutorAdmin genuinely needs is granted
// explicitly below, which is the right way round — a new admin route is
// closed to them by default instead of open.
export const ADMIN_ROLES = [ROLES.ADMIN]

// Tutor-side administration: tutor tests, module tests, question banks, their
// students, live classes. The routes under /api/admin/tutor/ use this.
export const TUTOR_ADMIN_ROLES = [ROLES.ADMIN, ROLES.TUTOR_ADMIN]
export const ALL_ROLES = [ROLES.STUDENT, ROLES.TUTOR, ROLES.ADMIN, ROLES.TUTOR_ADMIN]
