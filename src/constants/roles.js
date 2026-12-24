import { PATHS } from './routePaths'

export const ROLES = {
  POLICYHOLDER: 'POLICYHOLDER',
  ASSESSOR: 'ASSESSOR',
  GARAGE: 'GARAGE',
  OFFICER: 'OFFICER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
}

export const ROLE_INFO = {
  POLICYHOLDER: { label: 'Policyholder', home: PATHS.POLICYHOLDER },
  ASSESSOR: { label: 'Assessor', home: PATHS.ASSESSOR },
  GARAGE: { label: 'Garage', home: PATHS.GARAGE },
  OFFICER: { label: 'Claims Officer', home: PATHS.OFFICER },
  MANAGER: { label: 'Claims Manager', home: PATHS.MANAGER },
  ADMIN: { label: 'Administrator', home: PATHS.ADMIN },
}
