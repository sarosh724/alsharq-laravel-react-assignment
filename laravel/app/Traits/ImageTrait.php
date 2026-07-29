<?php

namespace App\Traits;

use Illuminate\Support\Facades\Log;

trait ImageTrait
{
    public function uploadImage($file, string $directory): array
    {
        $result["status"] = false;
        try {
            $fileInfo = $file->getClientOriginalName();
            $fileName = pathinfo($fileInfo, PATHINFO_FILENAME);
            $extension = pathinfo($fileInfo, PATHINFO_EXTENSION);
            $fileSize = $file->getSize();
            $file_name = $fileName.'-'.time().'.'.$extension;

            // Determine the base directory
            $basePath = app()->environment('production')
                ? base_path('../user-uploads') // Outside the public directory in production
                : public_path('user-uploads');

            $fullDirectory = $basePath . '/' . $directory;

            // Create directory if it doesn't exist
            if (!file_exists($fullDirectory)) {
                mkdir($fullDirectory, 0755, true);
            }

            Log::debug("Uploading video: " . $fileInfo);
            Log::debug("Full directory: " . $fullDirectory);
            Log::debug("File extension: " . $extension);
            Log::debug("File type: " . $this->getFileType($extension));

            // Move the file using the full filesystem path
            $file->move($fullDirectory, $file_name);
            
            // For URL/display purposes, use a different path format in non-production
            $displayPath = app()->environment('production') 
                ? $basePath . '/' . $directory . '/' . $file_name 
                : '/user-uploads' . '/' . $directory . '/' . $file_name;

            $result["status"] = true;
            $result["path"] = $displayPath;
            $result["filename"] = $file_name;
            $result["size"] = $fileSize;
            $result["extension"] = $extension;
            $result["type"] = $this->getFileType($extension);
        } catch (\Exception $e) {
            Log::debug("Upload error: " . $e->getMessage());
            Log::debug("Upload error trace: " . $e->getTraceAsString());
            $result["message"] = "Something went wrong";
        }

        return $result;
    }

    private function getFileType($extension): string
    {
        $videoExtensions = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'wmv', 'flv', 'mkv'];
        $imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'];
        
        if (in_array(strtolower($extension), $videoExtensions)) {
            return 'video';
        } elseif (in_array(strtolower($extension), $imageExtensions)) {
            return 'image';
        }
        
        return 'other';
    }

    public function deleteImage($file, $directory='/'): array
    {
        $result["status"] = false;
        try {
            $basePath = app()->environment('production')
                ? base_path('../user-uploads') // Outside the public directory in production
                : public_path('user-uploads');

            $path = $basePath . $directory . '/' . $file;
            if (file_exists($path)) {
                unlink($path);
            }
            $result["status"] = true;
        } catch (\Exception $e) {
            $result["message"] = "Something went wrong";
        }

        return $result;
    }
}
