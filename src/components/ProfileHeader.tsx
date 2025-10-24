// components/ProfileHeader.tsx
import { useState } from 'react';
import Image from 'next/image';
import { User } from '@/types/user';
import { uploadFile } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ProfileHeaderProps {
  user: User;
  isEditing: boolean;
  onEditToggle: () => void;
  onCancel: () => void;
}

const ProfileHeader = ({ user, isEditing, onEditToggle, onCancel }: ProfileHeaderProps) => {
  const { updateUserProfile } = useAuth();
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    try {
      const file = e.target.files[0];
      const imageUrl = await uploadFile(file);
      await updateUserProfile({ photoURL: imageUrl });
      toast.success('Profile picture updated successfully!');
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <div className="flex flex-col md:flex-row items-center">
        <div className="relative mb-4 md:mb-0 md:mr-6">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
            {user.photoURL ? (
              <Image
                src={user.photoURL}
                alt={user.displayName || 'User'}
                width={96}
                height={96}
                className="object-cover"
              />
            ) : (
              <span className="text-2xl text-gray-500">
                {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
              </span>
            )}
          </div>
          {isEditing && (
            <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-1 rounded-full cursor-pointer">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
              />
              <svg 
                className={cn("w-5 h-5", uploading && "animate-spin")} 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 20 20" 
                fill="currentColor"
              >
                {uploading ? (
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                ) : (
                  <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                )}
              </svg>
            </label>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-2xl font-bold text-gray-900">
            {user.displayName || 'No Name Provided'}
          </h1>
          <p className="text-gray-600">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
              {user.role.toUpperCase()}
            </span>
            {user.department && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                {user.department}
              </span>
            )}
            {user.designation && (
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                {user.designation}
              </span>
            )}
            <span className={cn(
              "px-3 py-1 text-xs font-medium rounded-full",
              user.status === 'active' && "bg-green-100 text-green-800",
              user.status === 'pending' && "bg-yellow-100 text-yellow-800",
              user.status === 'suspended' && "bg-red-100 text-red-800"
            )}>
              {user.status.toUpperCase()}
            </span>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0">
          {isEditing ? (
            <div className="flex space-x-2">
              <button
                type="submit"
                form="profile-form"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Save
              </button>
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={onEditToggle}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;