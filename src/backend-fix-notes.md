
# Backend Upload Fix Required

Replace the multer configuration in your adminController.js with this corrected version:

```javascript
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Default to a general uploads folder, we'll organize later
    const uploadPath = path.join(__dirname, '../public/uploads');
    
    // Create folder if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Only allow images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Upload endpoint
exports.uploadImage = async (req, res) => {
  try {
    const folder = req.body.folder || 'general'; // Get folder from body after upload
    const originalPath = req.file.path;
    const filename = req.file.filename;
    
    // Create the target folder
    const targetDir = path.join(__dirname, '../public', folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    // Move file to correct folder
    const targetPath = path.join(targetDir, filename);
    fs.renameSync(originalPath, targetPath);
    
    const imagePath = `/public/${folder}/${filename}`;
    
    res.json({ 
      message: 'Image uploaded successfully',
      imagePath: imagePath 
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
};

// Export the upload middleware
exports.uploadMiddleware = upload.single('image');
```

The key changes:
1. Upload to a temporary `/public/uploads` folder first
2. After upload completes, move the file to the correct folder based on `req.body.folder`
3. This avoids the undefined path error during multer's destination function
