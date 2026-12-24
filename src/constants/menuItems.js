import { FileProtectOutlined, HomeOutlined, TeamOutlined } from '@ant-design/icons'
import { ROLE_INFO, ROLES } from './roles'
import { PATHS } from './routePaths'

/** Pages in each role's menu and on their home page. Add an entry when a page is built. */
const PAGES = {
  [ROLES.POLICYHOLDER]: [
    {
      path: PATHS.MY_POLICIES,
      label: 'My policies',
      description: 'See your cover and valid dates',
      Icon: FileProtectOutlined,
    },
  ],
  [ROLES.ADMIN]: [
    {
      path: PATHS.ADMIN_POLICIES,
      label: 'Policies',
      description: 'Add, edit and import policies',
      Icon: FileProtectOutlined,
    },
    {
      path: PATHS.ADMIN_USERS,
      label: 'Users',
      description: 'Add users and manage their access',
      Icon: TeamOutlined,
    },
  ],
}

export const pagesFor = (role) => PAGES[role] ?? []

export const menuFor = (role) => [
  { path: ROLE_INFO[role].home, label: 'Home', Icon: HomeOutlined },
  ...pagesFor(role),
]
