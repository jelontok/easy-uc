<?php
/**
 * Plugin Name: Easy UC
 * Plugin URI: https://github.com/jelontok/easy-uc
 * Description: A simple, easy to use under construction page plugin for WordPress. Create beautiful under construction pages using WordPress blocks, classic editor, or custom HTML with an intuitive interface.
 * Version: 1.0.0
 * Author: Jose Erlino Lontok
* License: MIT
 * Text Domain: easy-uc
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('EUC_PLUGIN_URL', plugin_dir_url(__FILE__));
define('EUC_PLUGIN_PATH', plugin_dir_path(__FILE__));
define('EUC_VERSION', '1.0.0');

class EasyUC {
    
    public function __construct() {
        add_action('init', array($this, 'init'));
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_enqueue_scripts', array($this, 'admin_enqueue_scripts'));
        add_action('template_redirect', array($this, 'show_under_construction'));
        add_action('wp_ajax_euc_save_settings', array($this, 'save_settings'));
        add_action('wp_ajax_euc_preview_page', array($this, 'preview_page'));
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));
    }
    
    public function init() {
        // Load text domain for translations
        load_plugin_textdomain('easy-uc', false, dirname(plugin_basename(__FILE__)) . '/languages');
    }
    
    public function activate() {
        // Set default options
        $default_options = array(
            'enabled' => false,
            'mode' => 'blocks', // 'blocks', 'classic', or 'html'
            'page_content' => '',
            'selected_page_id' => 0,
            'html_content' => '',
            'show_header_footer' => true,
            'allowed_users' => array(),
            'allowed_ips' => array(),
            'bypass_admin' => true,
            'bypass_logged_in' => false,
        );
        
        add_option('euc_settings', $default_options);
    }
    
    public function deactivate() {
        // Clean up if needed
    }
    
    public function add_admin_menu() {
        add_options_page(
            __('Easy UC', 'easy-uc'),
            __('Easy UC', 'easy-uc'),
            'manage_options',
            'easy-uc',
            array($this, 'admin_page')
        );
    }
    
    public function admin_enqueue_scripts($hook) {
        if ($hook !== 'settings_page_easy-uc') {
            return;
        }
        
        wp_enqueue_script('euc-admin-js', EUC_PLUGIN_URL . 'assets/admin.js', array('jquery'), EUC_VERSION, true);
        wp_enqueue_style('euc-admin-css', EUC_PLUGIN_URL . 'assets/admin.css', array(), EUC_VERSION);
        
        // Enqueue WordPress editor for classic mode
        wp_enqueue_editor();
        wp_enqueue_media();
        
        // Enqueue block editor assets for blocks mode
        if (function_exists('wp_enqueue_block_editor_assets')) {
            wp_enqueue_script('wp-blocks');
            wp_enqueue_script('wp-element');
            wp_enqueue_script('wp-editor');
            wp_enqueue_script('wp-block-editor');
            wp_enqueue_script('wp-components');
            wp_enqueue_script('wp-data');
            wp_enqueue_script('wp-plugins');
            wp_enqueue_script('wp-edit-post');
            wp_enqueue_script('wp-i18n');
            wp_enqueue_script('wp-keycodes');
            wp_enqueue_script('wp-rich-text');
            wp_enqueue_style('wp-edit-blocks');
            wp_enqueue_style('wp-block-editor');
            wp_enqueue_style('wp-components');
        }
        
        wp_localize_script('euc-admin-js', 'euc_ajax', array(
            'ajax_url' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('euc_nonce'),
            'preview_url' => add_query_arg('euc_preview', '1', home_url())
        ));
    }
    
    public function admin_page() {
        $settings = get_option('euc_settings', array());
        $settings = wp_parse_args($settings, array(
            'enabled' => false,
            'mode' => 'blocks',
            'page_content' => '',
            'selected_page_id' => 0,
            'html_content' => '',
            'show_header_footer' => true,
            'allowed_users' => array(),
            'allowed_ips' => array(),
            'bypass_admin' => true,
            'bypass_logged_in' => false,
        ));
        ?>
        <div class="wrap">
            <h1><?php _e('Easy UC Settings', 'easy-uc'); ?></h1>
            
            <div class="euc-admin-container">
                <div class="euc-main-content">
                    <form id="euc-settings-form">
                        <?php wp_nonce_field('euc_settings_nonce', 'euc_nonce'); ?>
                        
                        <!-- Enable/Disable Toggle -->
                        <div class="euc-section">
                            <h2><?php _e('Status', 'easy-uc'); ?></h2>
                            <label class="euc-toggle">
                                <input type="checkbox" name="enabled" value="1" <?php checked($settings['enabled'], true); ?>>
                                <span class="euc-toggle-slider"></span>
                                <span class="euc-toggle-label"><?php _e('Enable Under Construction Mode', 'easy-uc'); ?></span>
                            </label>
                        </div>
                        
                        <!-- Mode Selection -->
                        <div class="euc-section">
                            <h2><?php _e('Page Creation Mode', 'easy-uc'); ?></h2>
                            <div class="euc-mode-selection">
                                <label class="euc-mode-option">
                                    <input type="radio" name="mode" value="blocks" <?php checked($settings['mode'], 'blocks'); ?>>
                                    <div class="euc-mode-card">
                                        <div class="euc-mode-icon">🧱</div>
                                        <h3><?php _e('WordPress Blocks', 'easy-uc'); ?></h3>
                                        <p><?php _e('Create your under construction page using the WordPress block editor (Gutenberg). Perfect for modern, flexible layouts.', 'easy-uc'); ?></p>
                                    </div>
                                </label>
                                
                                <label class="euc-mode-option">
                                    <input type="radio" name="mode" value="classic" <?php checked($settings['mode'], 'classic'); ?>>
                                    <div class="euc-mode-card">
                                        <div class="euc-mode-icon">📝</div>
                                        <h3><?php _e('Classic Editor', 'easy-uc'); ?></h3>
                                        <p><?php _e('Create your under construction page using the familiar classic WordPress editor. Great for simple content creation.', 'easy-uc'); ?></p>
                                    </div>
                                </label>
                                
                                <label class="euc-mode-option">
                                    <input type="radio" name="mode" value="html" <?php checked($settings['mode'], 'html'); ?>>
                                    <div class="euc-mode-card">
                                        <div class="euc-mode-icon">💻</div>
                                        <h3><?php _e('Custom HTML', 'easy-uc'); ?></h3>
                                        <p><?php _e('Insert complete HTML code for full control over design and functionality.', 'easy-uc'); ?></p>
                                    </div>
                                </label>
                            </div>
                        </div>
                        
                        <!-- Content Sections -->
                        <div class="euc-section euc-content-section" id="blocks-content" style="<?php echo $settings['mode'] === 'blocks' ? 'display: block;' : 'display: none;'; ?>">
                            <h2><?php _e('Page Content (Blocks)', 'easy-uc'); ?></h2>
                            <p class="description"><?php _e('Select an existing page with blocks or create a new one to use as your under construction page.', 'easy-uc'); ?></p>
                            
                            
                            <div class="euc-page-selector">
                                <div class="euc-page-selection-group">
                                    <label for="selected_page_id"><?php _e('Select Page:', 'easy-uc'); ?></label>
                                    <?php
                                    $pages = get_pages(array(
                                        'sort_order' => 'ASC',
                                        'sort_column' => 'post_title',
                                        'post_status' => 'publish,private,draft'
                                    ));
                                    ?>
                                    <select name="selected_page_id" id="selected_page_id" class="euc-page-dropdown">
                                        <option value="0"><?php _e('-- Select a page --', 'easy-uc'); ?></option>
                                        <?php foreach ($pages as $page) : ?>
                                            <option value="<?php echo $page->ID; ?>" <?php selected($settings['selected_page_id'], $page->ID); ?>>
                                                <?php echo esc_html($page->post_title); ?>
                                                <?php if ($page->post_status !== 'publish') echo ' (' . $page->post_status . ')'; ?>
                                            </option>
                                        <?php endforeach; ?>
                                    </select>
                                </div>
                                
                                <div class="euc-page-actions">
                                    <a href="<?php echo admin_url('post-new.php?post_type=page'); ?>" class="button button-secondary" target="_blank">
                                        <span class="dashicons dashicons-plus-alt"></span>
                                        <?php _e('Create New Block Page', 'easy-uc'); ?>
                                    </a>
                                    <button type="button" id="euc-preview-selected-page" class="button button-secondary" disabled>
                                        <span class="dashicons dashicons-visibility"></span>
                                        <?php _e('Preview Selected Page', 'easy-uc'); ?>
                                    </button>
                                </div>
                                
                                <div id="euc-page-info" class="euc-page-info" style="display: none;">
                                    <h4><?php _e('Selected Page Details:', 'easy-uc'); ?></h4>
                                    <p><strong><?php _e('Title:', 'easy-uc'); ?></strong> <span id="page-title"></span></p>
                                    <p><strong><?php _e('Status:', 'easy-uc'); ?></strong> <span id="page-status"></span></p>
                                    <p><strong><?php _e('Last Modified:', 'easy-uc'); ?></strong> <span id="page-modified"></span></p>
                                    <p>
                                        <a href="#" id="edit-page-link" target="_blank">
                                            <?php _e('Edit This Page', 'easy-uc'); ?>
                                        </a>
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="euc-section euc-content-section" id="classic-content" style="<?php echo $settings['mode'] === 'classic' ? 'display: block;' : 'display: none;'; ?>">
                            <h2><?php _e('Page Content (Classic Editor)', 'easy-uc'); ?></h2>
                            <p class="description"><?php _e('Use the classic WordPress editor below to create your under construction page.', 'easy-uc'); ?></p>
                            
                            <?php
                            wp_editor($settings['page_content'], 'classic_content', array(
                                'textarea_name' => 'classic_content',
                                'media_buttons' => true,
                                'textarea_rows' => 15,
                                'teeny' => false,
                                'tinymce' => true,
                                'quicktags' => true,
                            ));
                            ?>
                        </div>
                        
                        <div class="euc-section euc-content-section" id="html-content" style="<?php echo $settings['mode'] === 'html' ? 'display: block;' : 'display: none;'; ?>">
                            <h2><?php _e('Custom HTML Content', 'easy-uc'); ?></h2>
                            
                            <!-- Header/Footer Toggle for HTML Mode -->
                            <div class="euc-header-footer-toggle">
                                <label>
                                    <input type="checkbox" name="show_header_footer_html" value="1" <?php checked($settings['show_header_footer'], true); ?>>
                                    <?php _e('Show theme header and footer', 'easy-uc'); ?>
                                </label>
                                <p class="description"><?php _e('When enabled, your theme\'s header and footer will wrap around your HTML content. When disabled, provide a complete HTML document.', 'easy-uc'); ?></p>
                            </div>
                            
                            <div class="euc-html-notice" id="html-notice-complete" style="<?php echo $settings['show_header_footer'] ? 'display: none;' : 'display: block;'; ?>">
                                <strong><?php _e('Complete HTML Mode:', 'easy-uc'); ?></strong>
                                <?php _e('Your theme\'s header and footer will NOT be loaded. Provide a complete HTML document including &lt;html&gt;, &lt;head&gt;, and &lt;body&gt; tags.', 'easy-uc'); ?>
                            </div>
                            
                            <div class="euc-html-notice" id="html-notice-content" style="<?php echo $settings['show_header_footer'] ? 'display: block;' : 'display: none;'; ?>">
                                <strong><?php _e('HTML Content Mode:', 'easy-uc'); ?></strong>
                                <?php _e('Your HTML will be displayed within your theme\'s header and footer. Provide HTML content for the body area only.', 'easy-uc'); ?>
                            </div>
                            
                            <textarea name="html_content" id="html_content" rows="20" class="large-text code"><?php echo esc_textarea($settings['html_content']); ?></textarea>
                            <p class="description"><?php _e('Enter your HTML code here. Content requirements depend on the header/footer toggle above.', 'easy-uc'); ?></p>
                        </div>
                        
                        <!-- Access Control -->
                        <div class="euc-section">
                            <h2><?php _e('Access Control', 'easy-uc'); ?></h2>
                            
                            <div class="euc-access-options">
                                <label>
                                    <input type="checkbox" name="bypass_admin" value="1" <?php checked($settings['bypass_admin'], true); ?>>
                                    <?php _e('Allow administrators to bypass under construction page', 'easy-uc'); ?>
                                </label>
                                
                                <label>
                                    <input type="checkbox" name="bypass_logged_in" value="1" <?php checked($settings['bypass_logged_in'], true); ?>>
                                    <?php _e('Allow all logged-in users to bypass under construction page', 'easy-uc'); ?>
                                </label>
                            </div>
                            
                            <div class="euc-access-lists">
                                <div class="euc-access-list">
                                    <h4><?php _e('Allowed IP Addresses', 'easy-uc'); ?></h4>
                                    <textarea name="allowed_ips" placeholder="<?php _e('Enter IP addresses (one per line)', 'easy-uc'); ?>"><?php echo esc_textarea(implode("\n", $settings['allowed_ips'])); ?></textarea>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Actions -->
                        <div class="euc-section euc-actions">
                            <button type="submit" class="button button-primary button-large">
                                <?php _e('Save Settings', 'easy-uc'); ?>
                            </button>
                            <button type="button" id="euc-preview-btn" class="button button-secondary button-large">
                                <?php _e('Preview Page', 'easy-uc'); ?>
                            </button>
                        </div>
                    </form>
                </div>
                
                <div class="euc-sidebar">
                    <div class="euc-sidebar-widget">
                        <h3><?php _e('Quick Start Guide', 'easy-uc'); ?></h3>
                        <ol>
                            <li><?php _e('Choose your preferred creation mode', 'easy-uc'); ?></li>
                            <li><?php _e('Create your under construction content', 'easy-uc'); ?></li>
                            <li><?php _e('Configure access control settings', 'easy-uc'); ?></li>
                            <li><?php _e('Preview your page', 'easy-uc'); ?></li>
                            <li><?php _e('Enable under construction mode', 'easy-uc'); ?></li>
                        </ol>
                    </div>
                    
                    <div class="euc-sidebar-widget">
                        <h3><?php _e('Tips & Tricks', 'easy-uc'); ?></h3>
                        <ul>
                            <li><?php _e('Use blocks mode for quick setup with your theme\'s styling', 'easy-uc'); ?></li>
                            <li><?php _e('Use HTML mode for complete design control', 'easy-uc'); ?></li>
                            <li><?php _e('Test your page with different devices', 'easy-uc'); ?></li>
                            <li><?php _e('Add your IP to the allowed list for testing', 'easy-uc'); ?></li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
        
        <div id="euc-preview-modal" class="euc-modal" style="display: none;">
            <div class="euc-modal-content">
                <div class="euc-modal-header">
                    <h3><?php _e('Preview Under Construction Page', 'easy-uc'); ?></h3>
                    <button type="button" class="euc-modal-close">&times;</button>
                </div>
                <div class="euc-modal-body">
                    <iframe id="euc-preview-frame" src="" width="100%" height="500"></iframe>
                </div>
            </div>
        </div>
        <?php
    }
    
    public function save_settings() {
        check_ajax_referer('euc_settings_nonce', 'euc_nonce');
        
        if (!current_user_can('manage_options')) {
            wp_die(__('Unauthorized', 'easy-uc'));
        }
        
        // Get content based on mode
        $page_content = '';
        $selected_page_id = 0;
        
        if ($_POST['mode'] === 'classic') {
            $page_content = wp_kses_post($_POST['classic_content']);
        } elseif ($_POST['mode'] === 'blocks') {
            $selected_page_id = intval($_POST['selected_page_id']);
        } else {
            $page_content = wp_kses_post($_POST['page_content']);
        }
        
        $settings = array(
            'enabled' => !empty($_POST['enabled']) && $_POST['enabled'] == '1',
            'mode' => sanitize_text_field($_POST['mode']),
            'page_content' => $page_content,
            'selected_page_id' => $selected_page_id,
            'html_content' => $_POST['html_content'], // Allow all HTML in custom mode
            'show_header_footer' => ($_POST['mode'] === 'blocks' || $_POST['mode'] === 'classic') ? true : (
                                    (!empty($_POST['show_header_footer']) && $_POST['show_header_footer'] == '1') || 
                                    (!empty($_POST['show_header_footer_html']) && $_POST['show_header_footer_html'] == '1')
                                ),
            'bypass_admin' => !empty($_POST['bypass_admin']) && $_POST['bypass_admin'] == '1',
            'bypass_logged_in' => !empty($_POST['bypass_logged_in']) && $_POST['bypass_logged_in'] == '1',
            'allowed_ips' => array_filter(array_map('trim', explode("\n", $_POST['allowed_ips']))),
        );
        
        update_option('euc_settings', $settings);
        
        wp_send_json_success(array(
            'message' => __('Settings saved successfully!', 'easy-uc')
        ));
    }
    
    public function preview_page() {
        // Check nonce and user permissions
        if (!current_user_can('manage_options')) {
            wp_die(__('Unauthorized', 'easy-uc'));
        }
        
        $settings = get_option('euc_settings', array());
        
        if ($settings['mode'] === 'html' && !$settings['show_header_footer']) {
            echo $settings['html_content'];
        } else {
            $this->render_content_page($settings);
        }
        
        exit;
    }
    
    public function show_under_construction() {
        $settings = get_option('euc_settings', array());
        
        // Check if under construction mode is enabled
        if (!$settings['enabled']) {
            return;
        }
        
        // Check if this is a preview request
        if (isset($_GET['euc_preview']) && current_user_can('manage_options')) {
            $this->display_under_construction_page($settings);
            exit;
        }
        
        // Check bypass conditions
        if ($this->should_bypass($settings)) {
            return;
        }
        
        // Show under construction page
        $this->display_under_construction_page($settings);
        exit;
    }
    
    private function should_bypass($settings) {
        // Allow admin bypass
        if ($settings['bypass_admin'] && current_user_can('manage_options')) {
            return true;
        }
        
        // Allow logged-in user bypass
        if ($settings['bypass_logged_in'] && is_user_logged_in()) {
            return true;
        }
        
        // Check IP whitelist
        $user_ip = $this->get_user_ip();
        if (in_array($user_ip, $settings['allowed_ips'])) {
            return true;
        }
        
        // Check if accessing admin, login, or other essential pages
        if (is_admin() || $GLOBALS['pagenow'] === 'wp-login.php') {
            return true;
        }
        
        return false;
    }
    
    private function get_user_ip() {
        if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
            return $_SERVER['HTTP_CLIENT_IP'];
        } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            return $_SERVER['HTTP_X_FORWARDED_FOR'];
        } else {
            return $_SERVER['REMOTE_ADDR'];
        }
    }
    
    private function display_under_construction_page($settings) {
        // Set proper headers
        status_header(503);
        header('Retry-After: 3600');
        
        if ($settings['mode'] === 'html' && !$settings['show_header_footer']) {
            // Display raw HTML without theme
            echo $settings['html_content'];
        } else {
            // Display content with theme
            $this->render_content_page($settings);
        }
    }
    
    private function render_content_page($settings) {
        if ($settings['show_header_footer']) {
            get_header();
        }
        
        if ($settings['mode'] === 'html') {
            // For HTML mode with header/footer, just output the HTML content
            echo $settings['html_content'];
        } elseif ($settings['mode'] === 'blocks' && !empty($settings['selected_page_id'])) {
            // For blocks mode, display the selected page
            $page = get_post($settings['selected_page_id']);
            if ($page && $page->post_status !== 'trash') {
                if ($settings['show_header_footer']) {
                    ?>
                    <div id="primary" class="content-area">
                        <main id="main" class="site-main">
                            <article class="under-construction-page page-<?php echo $page->ID; ?>">
                                <div class="entry-content">
                                    <?php 
                                    // Apply the_content filter to render blocks properly
                                    echo apply_filters('the_content', $page->post_content); 
                                    ?>
                                </div>
                            </article>
                        </main>
                    </div>
                    <?php
                } else {
                    // Without header/footer, just show the page content
                    echo apply_filters('the_content', $page->post_content);
                }
            } else {
                // Fallback if page not found
                if ($settings['show_header_footer']) {
                    ?>
                    <div id="primary" class="content-area">
                        <main id="main" class="site-main">
                            <article class="under-construction-page">
                                <div class="entry-content">
                                    <p><?php _e('The selected page could not be found. Please go to the plugin settings and select a different page.', 'easy-uc'); ?></p>
                                </div>
                            </article>
                        </main>
                    </div>
                    <?php
                } else {
                    echo '<p>' . __('The selected page could not be found. Please go to the plugin settings and select a different page.', 'easy-uc') . '</p>';
                }
            }
        } else {
            // For classic mode and fallback
            if ($settings['show_header_footer']) {
                ?>
                <div id="primary" class="content-area">
                    <main id="main" class="site-main">
                        <article class="under-construction-page">
                            <div class="entry-content">
                                <?php echo apply_filters('the_content', $settings['page_content']); ?>
                            </div>
                        </article>
                    </main>
                </div>
                <?php
            } else {
                // Without header/footer, just show the content
                echo apply_filters('the_content', $settings['page_content']);
            }
        }
        
        if ($settings['show_header_footer']) {
            get_footer();
        }
    }
}

// Initialize the plugin
new EasyUC();
