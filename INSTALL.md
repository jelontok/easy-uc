# Easy UC - Installation Guide

## Quick Installation Steps

### Method 1: Upload ZIP File (Recommended)

1. **Download**: The plugin is ready in the `easy-uc` folder
2. **Create ZIP**: Compress the entire `easy-uc` folder into a ZIP file
3. **Upload**: In WordPress Admin, go to Plugins > Add New > Upload Plugin
4. **Install**: Choose the ZIP file and click "Install Now"
5. **Activate**: Click "Activate" after installation completes

### Method 2: Manual FTP Installation

1. **Upload Folder**: Upload the entire `easy-uc` folder to `/wp-content/plugins/`
2. **Activate**: Go to WordPress Admin > Plugins and activate "Under Construction Pro"

## File Structure Verification

Ensure your plugin folder has this exact structure:

```
easy-uc/
├── easy-uc.php        (Main plugin file)
├── assets/
│   ├── admin.css                      (Admin styles)
│   └── admin.js                       (Admin functionality)
├── languages/
│   └── easy-uc.pot     (Translation template)
├── README.md                          (Developer documentation)
├── readme.txt                         (WordPress.org format)
└── INSTALL.md                         (This file)
```

## Post-Installation Setup

### Step 1: Navigate to Settings
- Go to **WordPress Admin > Settings > Under Construction**

### Step 2: Choose Your Mode
- **WordPress Blocks**: For quick setup with theme integration
- **Custom HTML**: For complete design control

### Step 3: Create Your Content
- Use the provided templates as starting points
- Customize colors, text, and branding
- Add your own images and content

### Step 4: Configure Access Control
- Set administrator bypass (recommended for testing)
- Add your IP address to the allowed list
- Configure logged-in user access if needed

### Step 5: Preview and Test
- Use the **Preview** button to test your page
- Check on different devices and browsers
- Verify all functionality works correctly

### Step 6: Go Live
- Enable "Under Construction Mode" when ready
- Your site will now show the under construction page to visitors
- You can still access the admin area normally

## Troubleshooting

### Plugin Not Showing
- Ensure the folder name is exactly `easy-uc`
- Check that `easy-uc.php` is in the root of the plugin folder
- Verify file permissions (folders: 755, files: 644)

### Can't Access Admin Area
- Admin access is always preserved by default
- Add your IP to the allowed list in settings
- Use incognito/private browsing to test the under construction page

### Templates Not Loading
- Clear any caching plugins
- Check browser console for JavaScript errors
- Ensure jQuery is loaded on your admin pages

### Preview Not Working
- Disable other plugins temporarily to check for conflicts
- Ensure your theme is compatible with standard WordPress functions
- Check for JavaScript errors in browser console

## Support

If you encounter any issues:

1. **Check Requirements**: WordPress 5.0+, PHP 7.0+
2. **Test Conflicts**: Deactivate other plugins temporarily
3. **Review Settings**: Ensure configuration is correct
4. **Check Logs**: Look for PHP errors in your server logs

## Security Notes

- The plugin follows WordPress coding standards
- All inputs are sanitized and validated
- Admin capabilities are required for all settings
- Nonce verification protects against CSRF attacks

## Performance

- Minimal impact on site performance
- Only loads assets when needed
- Optimized database queries
- Clean, efficient code structure

---

**Ready to go!** Your Under Construction Pro plugin is now installed and ready to use.
