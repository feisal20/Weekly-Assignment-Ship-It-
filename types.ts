export interface User {
  id: string;
  name: string;
  email: string;
  bio: string;
  location: string;
  joinedCommunityIds: string[];
  skills: string[];
}
export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  updateProfile: (updates: Pick<User, 'name' | 'bio' | 'location' | 'skills'>) => Promise<void>;
  joinCommunity: (communityId: string) => Promise<void>;
}
