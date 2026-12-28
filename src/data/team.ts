import ashwinJosephAvatar from '../assets/ashwin-joseph.jpg';
import jacobFelixAvatar from '../assets/jacob-felix.jpg';
import rohanSibyAvatar from '../assets/rohan-siby.jpg';
import sarangAvatar from '../assets/sarang-s.png';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  avatarPosition?: 'center' | 'top' | 'bottom';
}

export const teamMembers: TeamMember[] = [
  {
    id: 'dev-1',
    name: 'Ashwin Joseph',
    email: 'ashwin.joseph@migratex.dev',
    avatarUrl: ashwinJosephAvatar,
  },
  {
    id: 'dev-2',
    name: 'Jacob Felix',
    email: 'jacob.felix@migratex.dev',
    avatarUrl: jacobFelixAvatar,
  },
  {
    id: 'dev-3',
    name: 'Rohan Siby',
    email: 'rohan.siby@migratex.dev',
    avatarUrl: rohanSibyAvatar,
  },
  {
    id: 'dev-4',
    name: 'Sarang S',
    email: 'sarang.s@migratex.dev',
    avatarUrl: sarangAvatar,
    avatarPosition: 'top',
  },
];
