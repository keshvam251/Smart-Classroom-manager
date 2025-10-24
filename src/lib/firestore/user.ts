import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebasemain';
import { User } from '@/types/user';

export const getUsersByRole = async (role: User['role'], department?: string): Promise<User[]> => {
  try {
    let q;
    const usersRef = collection(db, 'users');
    
    if (department) {
      q = query(usersRef, where('role', '==', role), where('department', '==', department));
    } else {
      q = query(usersRef, where('role', '==', role));
    }
    
    const querySnapshot = await getDocs(q);
    const users: User[] = [];
    
    querySnapshot.forEach((doc) => {
      users.push({ uid: doc.id, ...doc.data() } as User);
    });
    
    return users;
  } catch (error) {
    console.error('Error getting users:', error);
    throw error;
  }
};