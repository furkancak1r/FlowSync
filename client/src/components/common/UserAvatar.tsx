import { User } from "firebase/auth";

interface UserAvatarProps {
  user: User;
}

export default function UserAvatar({ user }: UserAvatarProps) {
  const getInitials = (name: string | null) => {
    if (!name) return user.email?.[0]?.toUpperCase() || "U";
    
    const nameParts = name.split(" ");
    if (nameParts.length === 1) return nameParts[0][0]?.toUpperCase();
    
    return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
  };

  // If user has a photo URL, show the image
  if (user.photoURL) {
    return (
      <div className="relative inline-flex items-center justify-center w-10 h-10 overflow-hidden rounded-full">
        <img src={user.photoURL} alt={user.displayName || user.email || "User"} className="w-10 h-10 rounded-full" />
      </div>
    );
  }

  // Otherwise show initials
  const initials = getInitials(user.displayName);
  
  return (
    <div className="relative inline-flex items-center justify-center w-10 h-10 overflow-hidden bg-gray-100 rounded-full dark:bg-gray-600">
      <span className="font-medium text-gray-600 dark:text-gray-300">
        {initials}
      </span>
    </div>
  );
}
