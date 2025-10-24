import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}



// lib/utils/fileUpload.ts
export const uploadFile = async (file: File): Promise<string> => {
  const apiKey = "883ff8bddf18b3822f094c9ff340160c "; // Replace with your ImgBB API key
  const formData = new FormData();
  formData.append("image", file);
  
  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: formData,
    });
    
    if (!response.ok) throw new Error("Upload failed");
    
    const data = await response.json();
    return data.data.url;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
};