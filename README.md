# Easy UC - WordPress Plugin

A simple, easy to use under construction page plugin for WordPress. Create beautiful under construction pages using WordPress blocks, classic editor, or custom HTML with an intuitive interface.

## Features

### 🧱 **WordPress Blocks Mode**
- Select existing WordPress pages created with the block editor (Gutenberg)
- Create new block pages directly from the plugin interface
- Perfect for flexible, modern layouts with full block functionality
- Always displays within your theme's header and footer for consistency

### 📝 **Classic Editor Mode**
- Use the familiar WordPress classic editor (TinyMCE) built into the plugin
- Great for simple content creation and quick setup
- Perfect for users comfortable with the traditional editor
- Always displays within your theme's header and footer for consistency

### 💻 **Custom HTML Mode**
- Complete control over design and functionality
- Choose between complete HTML documents or content-only mode
- Toggle header/footer display for maximum flexibility
- Perfect for unique, branded experiences and full custom designs

### 🎛️ **Intuitive User Interface**
- Clean, modern admin interface
- Visual mode selection with clear explanations
- Live preview functionality
- Quick template starters

### 🔐 **Advanced Access Control**
- Bypass options for administrators
- Bypass options for logged-in users
- IP whitelist functionality
- Automatic admin area access

### 🚀 **Quick Templates**
- Simple Coming Soon page
- Maintenance Mode page
- Launch Countdown page
- Easily customizable templates

## Installation

### Method 1: Manual Installation

1. Download the plugin files
2. Create a folder named `easy-uc` in your `/wp-content/plugins/` directory
3. Upload all plugin files to this folder with the following structure:

```
/wp-content/plugins/easy-uc/
├── easy-uc.php (main plugin file)
├── assets/
│   ├── admin.css
│   └── admin.js
└── README.md
```

4. Activate the plugin through the WordPress admin dashboard

### Method 2: ZIP Upload

1. Create a ZIP file containing all plugin files
2. Go to WordPress Admin > Plugins > Add New > Upload Plugin
3. Choose the ZIP file and click "Install Now"
4. Activate the plugin

## File Structure

Create the following directory structure in your WordPress plugins folder:

```
easy-uc/
├── easy-uc.php
├── assets/
│   ├── admin.css
│   └── admin.js
├── languages/
│   └── (translation files)
└── README.md
```

## Usage

### Getting Started

1. **Navigate to Settings**: Go to `Settings > Easy UC` in your WordPress admin
2. **Choose Mode**: Select between WordPress Blocks, Classic Editor, or Custom HTML mode
3. **Create Content**: Add your under construction content
4. **Configure Settings**: For Custom HTML mode, choose header/footer display option
5. **Configure Access**: Set up bypass rules for testing
6. **Preview**: Use the preview function to test your page
7. **Enable**: Turn on under construction mode when ready

### WordPress Blocks Mode

1. Select "WordPress Blocks" mode
2. Choose an existing page from the dropdown or click "Create New Block Page"
3. If creating new: WordPress opens the page editor in a new tab for you to create your content
4. Return to the plugin and select your newly created page
5. Content displays within your theme's header and footer automatically
6. Preview and enable when ready

### Classic Editor Mode

1. Select "Classic Editor" mode
2. Use the built-in TinyMCE editor to create your content
3. Add text, images, and other media using the familiar editor
4. Content displays within your theme's header and footer automatically
5. Preview and enable when ready

### Custom HTML Mode

1. Select "Custom HTML" mode
2. Choose header/footer display option:
   - **With header/footer**: Provide HTML content for the body area only
   - **Without header/footer**: Provide complete HTML document including `<html>`, `<head>`, and `<body>` tags
3. Include all necessary CSS and JavaScript in your HTML (when not using header/footer)
4. Use the provided templates as starting points

### Header/Footer Display

- **Blocks & Classic Modes**: Always display within your theme's header and footer for consistency
- **Custom HTML Mode**: Toggle between complete HTML documents or content-only mode
  - **With header/footer**: Your HTML content is wrapped within your theme's header and footer
  - **Without header/footer**: Only your HTML content is shown (useful for complete custom designs)

### Access Control

- **Administrator Bypass**: Allows admins to view the site normally
- **Logged-in User Bypass**: Allows any logged-in user to bypass
- **IP Whitelist**: Add specific IP addresses that can access the site
- All WordPress admin pages remain accessible regardless of settings

## Quick Templates

The plugin includes three ready-to-use templates:

### 1. Simple Coming Soon
- Clean, gradient background
- Email signup form
- Responsive design

### 2. Maintenance Mode
- Professional maintenance message
- Contact information section
- Clean, minimalist design

### 3. Launch Countdown
- Dynamic countdown timer
- Modern dark theme
- Mobile responsive

## Customization

### For Developers

The plugin provides several hooks for customization:

```php
// Filter the under construction content
add_filter('euc_under_construction_content', 'my_custom_content');

// Action before displaying under construction page
add_action('euc_before_display', 'my_custom_function');

// Filter bypass conditions
add_filter('euc_should_bypass', 'my_bypass_logic', 10, 2);
```

### CSS Customization

For Blocks and Classic modes, you can add custom CSS to your theme:

```css
.under-construction-page {
    /* Your custom styles */
}

.under-construction-page .entry-content {
    /* Content area styles */
}
```

## Troubleshooting

### Common Issues

1. **Page not showing**: Ensure the plugin is activated and enabled in settings
2. **Can't access admin**: Admin pages are always accessible, or add your IP to the whitelist
3. **Preview not working**: Check if your theme has JavaScript conflicts
4. **HTML mode issues**: Ensure your HTML is complete and valid when header/footer is disabled

### Getting Help

- Check the plugin settings for any error messages
- Use the preview function to test changes
- Ensure your server meets WordPress requirements
- Check for theme/plugin conflicts by deactivating other plugins temporarily

## Requirements

- WordPress 5.0 or higher
- PHP 7.0 or higher
- Modern web browser for admin interface

## Security

- All settings are sanitized and validated
- Admin-only access to plugin settings
- Nonce verification for all AJAX requests
- IP validation for whitelist entries

## Performance

- Minimal impact on site performance
- Only loads when under construction mode is active
- Optimized admin interface with conditional loading
- Clean, efficient code structure

## Translation Ready

The plugin is fully translation ready with text domain `easy-uc`. Translation files should be placed in the `languages` directory.

## License

GPL v2 or later

## Support

For support and feature requests, please contact the plugin developer or check the plugin documentation.

---

**Note**: Always test the plugin on a staging site before using it on a live website.

## Changelog

### 1.0.0
- Initial release
- WordPress Blocks mode support (ready for Gutenberg integration)
- Classic Editor mode support
- Custom HTML mode support
- Header/footer toggle for all modes
- Advanced access control
- Quick templates
- Live preview functionality
- Modern admin interface

## Credits

Developed with ❤️ for the WordPress community.