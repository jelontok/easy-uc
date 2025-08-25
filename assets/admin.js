jQuery(document).ready(function($) {
    'use strict';
    
    // Mode switching
    $('input[name="mode"]').on('change', function() {
        var selectedMode = $(this).val();
        
        $('.euc-content-section').hide();
        $('#' + selectedMode + '-content').show();
        
        // No special initialization needed for blocks mode anymore
    });
    
    // Header/Footer toggle handling
    $('input[name^="show_header_footer"]').on('change', function() {
        var isChecked = $(this).is(':checked');
        var mode = $('input[name="mode"]:checked').val();
        
        if (mode === 'html') {
            if (isChecked) {
                $('#html-notice-complete').hide();
                $('#html-notice-content').show();
            } else {
                $('#html-notice-complete').show();
                $('#html-notice-content').hide();
            }
        }
        
        // Sync all header/footer checkboxes
        $('input[name^="show_header_footer"]').prop('checked', isChecked);
    });
    
    // Form submission
    $('#euc-settings-form').on('submit', function(e) {
        e.preventDefault();
        
        var $form = $(this);
        var $submitBtn = $form.find('button[type="submit"]');
        var originalText = $submitBtn.text();
        
        // Show loading state
        $submitBtn.text('Saving...').prop('disabled', true);
        $form.addClass('euc-loading');
        
        // Remove previous messages
        $('.euc-message').remove();
        
        // Get form data
        var selectedMode = $('input[name="mode"]:checked').val();
        
        // Check if required elements exist
        if (typeof euc_ajax === 'undefined' || !euc_ajax.ajax_url) {
            showMessage('Configuration error: AJAX URL not found.', 'error');
            $submitBtn.text(originalText).prop('disabled', false);
            $form.removeClass('euc-loading');
            return;
        }
        
        var nonceValue = $('#euc_nonce').val();
        if (!nonceValue) {
            showMessage('Security error: Nonce not found.', 'error');
            $submitBtn.text(originalText).prop('disabled', false);
            $form.removeClass('euc-loading');
            return;
        }
        
        var formData = {
            action: 'euc_save_settings',
            euc_nonce: nonceValue,
            enabled: $('input[name="enabled"]').is(':checked') ? 1 : 0,
            mode: selectedMode,
            page_content: '',
            classic_content: '',
            html_content: $('textarea[name="html_content"]').val(),
            show_header_footer: $('input[name^="show_header_footer"]:checked').length > 0 ? 1 : 0,
            show_header_footer_html: $('input[name="show_header_footer_html"]:checked').length > 0 ? 1 : 0,
            bypass_admin: $('input[name="bypass_admin"]').is(':checked') ? 1 : 0,
            bypass_logged_in: $('input[name="bypass_logged_in"]').is(':checked') ? 1 : 0,
            allowed_ips: $('textarea[name="allowed_ips"]').val()
        };
        
        // Get content based on selected mode
        if (selectedMode === 'classic') {
            if (typeof tinyMCE !== 'undefined' && tinyMCE.get('classic_content')) {
                formData.classic_content = tinyMCE.get('classic_content').getContent();
            } else {
                formData.classic_content = $('#classic_content').val();
            }
        } else if (selectedMode === 'blocks') {
            // For blocks mode, get selected page ID
            formData.selected_page_id = $('#selected_page_id').val();
        } else {
            // Default fallback for other modes
            if (typeof tinyMCE !== 'undefined' && tinyMCE.get('page_content')) {
                formData.page_content = tinyMCE.get('page_content').getContent();
            } else {
                formData.page_content = $('#page_content').val();
            }
        }
        
        // Debug form data
        console.log('Form data being sent:', formData);
        
        // Send AJAX request
        $.ajax({
            url: euc_ajax.ajax_url,
            type: 'POST',
            data: formData,
            success: function(response) {
                if (response.success) {
                    showMessage(response.data.message, 'success');
                } else {
                    showMessage('An error occurred while saving settings.', 'error');
                }
            },
            error: function(xhr, status, error) {
                showMessage('Connection error. Please try again.', 'error');
                console.log('AJAX Connection Error:', {xhr: xhr, status: status, error: error, url: euc_ajax.ajax_url, data: formData});
            },
            complete: function() {
                // Reset button state
                $submitBtn.text(originalText).prop('disabled', false);
                $form.removeClass('euc-loading');
            }
        });
    });
    
    // Preview functionality
    $('#euc-preview-btn').on('click', function(e) {
        e.preventDefault();
        
        var $btn = $(this);
        var originalText = $btn.text();
        
        // Show loading state
        $btn.text('Loading Preview...').prop('disabled', true);
        
        // Save current settings first
        saveSettingsForPreview(function() {
            // Open preview modal
            var previewUrl = euc_ajax.preview_url + '&_=' + Date.now();
            $('#euc-preview-frame').attr('src', previewUrl);
            $('#euc-preview-modal').show();
            
            // Reset button
            $btn.text(originalText).prop('disabled', false);
        });
    });
    
    // Modal close functionality
    $('.euc-modal-close, .euc-modal').on('click', function(e) {
        if (e.target === this) {
            $('#euc-preview-modal').hide();
            $('#euc-preview-frame').attr('src', '');
        }
    });
    
    // Escape key to close modal
    $(document).on('keydown', function(e) {
        if (e.key === 'Escape') {
            $('#euc-preview-modal').hide();
            $('#euc-preview-frame').attr('src', '');
        }
    });
    
    // Auto-save functionality (optional)
    var autoSaveTimeout;
    $('#euc-settings-form input, #euc-settings-form textarea').on('input change', function() {
        clearTimeout(autoSaveTimeout);
        autoSaveTimeout = setTimeout(function() {
            // Could implement auto-save here if desired
        }, 2000);
    });
    
    // Helper function to show messages
    function showMessage(message, type) {
        var $message = $('<div class="euc-message ' + type + '">' + message + '</div>');
        $('.euc-main-content').prepend($message);
        
        // Scroll to top
        $('html, body').animate({
            scrollTop: $('.euc-main-content').offset().top - 50
        }, 500);
        
        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(function() {
                $message.fadeOut(function() {
                    $message.remove();
                });
            }, 5000);
        }
    }
    
    // Helper function to save settings for preview
    function saveSettingsForPreview(callback) {
        var selectedMode = $('input[name="mode"]:checked').val();
        var formData = {
            action: 'euc_save_settings',
            euc_nonce: $('#euc_nonce').val(),
            enabled: false, // Don't enable during preview
            mode: selectedMode,
            page_content: '',
            classic_content: '',
            html_content: $('textarea[name="html_content"]').val(),
            show_header_footer: $('input[name^="show_header_footer"]:checked').length > 0 ? 1 : 0,
            show_header_footer_html: $('input[name="show_header_footer_html"]:checked').length > 0 ? 1 : 0,
            bypass_admin: $('input[name="bypass_admin"]').is(':checked') ? 1 : 0,
            bypass_logged_in: $('input[name="bypass_logged_in"]').is(':checked') ? 1 : 0,
            allowed_ips: $('textarea[name="allowed_ips"]').val()
        };
        
        // Get content based on selected mode
        if (selectedMode === 'classic') {
            if (typeof tinyMCE !== 'undefined' && tinyMCE.get('classic_content')) {
                formData.classic_content = tinyMCE.get('classic_content').getContent();
            } else {
                formData.classic_content = $('#classic_content').val();
            }
        } else if (selectedMode === 'blocks') {
            formData.selected_page_id = $('#selected_page_id').val();
        } else {
            if (typeof tinyMCE !== 'undefined' && tinyMCE.get('page_content')) {
                formData.page_content = tinyMCE.get('page_content').getContent();
            } else {
                formData.page_content = $('#page_content').val();
            }
        }
        
        $.ajax({
            url: euc_ajax.ajax_url,
            type: 'POST',
            data: formData,
            success: function() {
                if (callback) callback();
            },
            error: function(xhr, status, error) {
                showMessage('Error preparing preview. Please try again.', 'error');
                console.log('Preview AJAX Error:', {xhr: xhr, status: status, error: error});
            }
        });
    }
    
    // IP address helper
    $('#get-my-ip').on('click', function(e) {
        e.preventDefault();
        
        var $btn = $(this);
        var originalText = $btn.text();
        
        $btn.text('Getting IP...').prop('disabled', true);
        
        // Simple IP detection service
        $.get('https://api.ipify.org?format=json', function(data) {
            var currentIPs = $('textarea[name="allowed_ips"]').val();
            var newIP = data.ip;
            
            if (currentIPs.indexOf(newIP) === -1) {
                var updatedIPs = currentIPs ? currentIPs + '\n' + newIP : newIP;
                $('textarea[name="allowed_ips"]').val(updatedIPs);
                showMessage('Your IP address (' + newIP + ') has been added to the allowed list.', 'success');
            } else {
                showMessage('Your IP address (' + newIP + ') is already in the allowed list.', 'success');
            }
        }).fail(function() {
            showMessage('Could not detect your IP address. Please add it manually.', 'error');
        }).always(function() {
            $btn.text(originalText).prop('disabled', false);
        });
    });
    
    // Validate IP addresses on input
    $('textarea[name="allowed_ips"]').on('blur', function() {
        var ips = $(this).val().split('\n');
        var validIPs = [];
        var hasInvalid = false;
        
        ips.forEach(function(ip) {
            ip = ip.trim();
            if (ip === '') return;
            
            // Basic IP validation regex
            var ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
            
            if (ipRegex.test(ip)) {
                validIPs.push(ip);
            } else {
                hasInvalid = true;
            }
        });
        
        if (hasInvalid) {
            showMessage('Some IP addresses appear to be invalid. Please check the format (e.g., 192.168.1.1).', 'error');
        }
        
        // Update textarea with valid IPs only
        $(this).val(validIPs.join('\n'));
    });
    
    // Content validation
    function validateContent() {
        var mode = $('input[name="mode"]:checked').val();
        var hasContent = false;
        
        if (mode === 'blocks') {
            hasContent = $('#selected_page_id').val() && $('#selected_page_id').val() !== '0';
        } else if (mode === 'classic') {
            var content = '';
            if (typeof tinyMCE !== 'undefined' && tinyMCE.get('classic_content')) {
                content = tinyMCE.get('classic_content').getContent();
            } else {
                content = $('#classic_content').val();
            }
            hasContent = content.trim().length > 0;
        } else if (mode === 'html') {
            hasContent = $('textarea[name="html_content"]').val().trim().length > 0;
        }
        
        return hasContent;
    }
    
    // Warning for enabling without content
    $('input[name="enabled"]').on('change', function() {
        if ($(this).is(':checked') && !validateContent()) {
            if (confirm('You are enabling under construction mode but haven\'t added any content yet. Visitors will see a blank page. Do you want to continue?')) {
                // User confirmed, keep it checked
            } else {
                $(this).prop('checked', false);
            }
        }
    });
    
    // Block editor initialization
    var blockEditorInstance = null;
    
    function initializeBlockEditor() {
        var $container = $('#euc-block-editor');
        var $textarea = $('#euc-block-content');
        
        if (!$container.length) return;
        
        // Check if we have the required WordPress dependencies
        if (typeof wp !== 'undefined' && wp.blocks && wp.element && wp.data && 
            wp.blockEditor && wp.blockEditor.BlockEditorProvider) {
            
            try {
                // Clear any existing content
                $container.empty();
                
                // Get existing content
                var existingContent = $textarea.val() || '';
                var blocks = [];
                
                if (existingContent.trim()) {
                    try {
                        blocks = wp.blocks.parse(existingContent);
                    } catch (e) {
                        console.warn('Failed to parse existing blocks, creating paragraph block:', e);
                        blocks = [wp.blocks.createBlock('core/paragraph', {
                            content: existingContent.replace(/<[^>]*>/g, '')
                        })];
                    }
                } else {
                    // Start with a welcome paragraph
                    blocks = [wp.blocks.createBlock('core/paragraph', {
                        content: 'Welcome! Use the block editor to create your under construction page.'
                    })];
                }
                
                // Create a simple editor settings object
                var editorSettings = {
                    allowedBlockTypes: true,
                    bodyPlaceholder: 'Start writing or type / to choose a block'
                };
                
                // Create the registry and store
                var registry = wp.data.createRegistry();
                registry.registerStore('core/block-editor', wp.blockEditor.storeConfig);
                
                // Initialize block editor
                var EditorProvider = wp.element.createElement(
                    wp.data.RegistryProvider, 
                    { value: registry },
                    wp.element.createElement(
                        wp.blockEditor.BlockEditorProvider,
                        {
                            value: blocks,
                            onInput: updateBlockContent,
                            onChange: updateBlockContent,
                            settings: editorSettings
                        },
                        wp.element.createElement(
                            'div',
                            {
                                className: 'euc-block-editor-canvas',
                                style: {
                                    minHeight: '400px',
                                    padding: '16px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    backgroundColor: '#fff'
                                }
                            },
                            wp.element.createElement(wp.blockEditor.WritingFlow, null,
                                wp.element.createElement(wp.blockEditor.ObserveTyping, null,
                                    wp.element.createElement(wp.blockEditor.BlockList, null)
                                )
                            )
                        )
                    )
                );
                
                // Render the editor
                wp.element.render(EditorProvider, $container[0]);
                
                // Mark as ready and hide textarea
                $('#euc-block-editor-container').addClass('block-editor-ready');
                console.log('Block editor initialized successfully');
                
            } catch (error) {
                console.warn('Block editor initialization failed:', error);
                fallbackToTextarea();
            }
        } else {
            console.warn('Block editor dependencies not available. Missing:', {
                wp: typeof wp,
                blocks: wp && wp.blocks ? 'available' : 'missing',
                element: wp && wp.element ? 'available' : 'missing', 
                data: wp && wp.data ? 'available' : 'missing',
                blockEditor: wp && wp.blockEditor ? 'available' : 'missing'
            });
            fallbackToTextarea();
        }
    }
    
    function updateBlockContent(blocks) {
        try {
            var serializedBlocks = wp.blocks.serialize(blocks);
            $('#euc-block-content').val(serializedBlocks);
        } catch (error) {
            console.warn('Failed to serialize blocks:', error);
        }
    }
    
    function fallbackToTextarea() {
        $('#euc-block-editor').hide();
        $('#euc-block-content').show().addClass('fallback-textarea').attr('rows', 15);
        $('#euc-block-editor-container').removeClass('block-editor-ready');
        
        // Add a notice about the fallback
        var $notice = $('#euc-block-editor-fallback-notice');
        if (!$notice.length) {
            $notice = $('<div id=\"euc-block-editor-fallback-notice\" style=\"background: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; margin-bottom: 10px; border-radius: 4px; color: #856404;\"><strong>Notice:</strong> Block editor is not available. Using textarea fallback. You can still create content, and it will work properly.</div>');
            $('#euc-block-content').before($notice);
        }
    }
    
    function insertTemplateIntoBlocks(templateHtml, templateName) {
        if (typeof wp !== 'undefined' && wp.blocks) {
            try {
                // Convert HTML template to blocks
                var blocks = [];
                
                if (templateName === 'Simple Coming Soon') {
                    blocks = [
                        wp.blocks.createBlock('core/heading', {
                            content: 'Coming Soon',
                            level: 1,
                            textAlign: 'center'
                        }),
                        wp.blocks.createBlock('core/paragraph', {
                            content: 'We\'re working hard to bring you something amazing. Stay tuned!',
                            align: 'center'
                        }),
                        wp.blocks.createBlock('core/buttons', {
                            contentJustification: 'center'
                        }, [
                            wp.blocks.createBlock('core/button', {
                                text: 'Notify Me',
                                url: '#',
                                backgroundColor: 'vivid-red',
                                textColor: 'white'
                            })
                        ])
                    ];
                } else if (templateName === 'Maintenance Mode') {
                    blocks = [
                        wp.blocks.createBlock('core/heading', {
                            content: '🔧',
                            level: 1,
                            textAlign: 'center'
                        }),
                        wp.blocks.createBlock('core/heading', {
                            content: 'Under Maintenance',
                            level: 2,
                            textAlign: 'center'
                        }),
                        wp.blocks.createBlock('core/paragraph', {
                            content: 'We\'re currently performing scheduled maintenance to improve your experience.',
                            align: 'center'
                        }),
                        wp.blocks.createBlock('core/paragraph', {
                            content: 'We\'ll be back online shortly. Thank you for your patience!',
                            align: 'center'
                        }),
                        wp.blocks.createBlock('core/separator'),
                        wp.blocks.createBlock('core/paragraph', {
                            content: 'Need immediate assistance? Contact us at <strong>support@yoursite.com</strong>',
                            align: 'center'
                        })
                    ];
                } else if (templateName === 'Launch Countdown') {
                    blocks = [
                        wp.blocks.createBlock('core/heading', {
                            content: 'Something Big is Coming',
                            level: 1,
                            textAlign: 'center'
                        }),
                        wp.blocks.createBlock('core/paragraph', {
                            content: 'Get ready for an amazing experience. We\'re launching soon!',
                            align: 'center'
                        }),
                        wp.blocks.createBlock('core/html', {
                            content: '<div style=\"display: flex; justify-content: center; gap: 20px; margin: 40px 0;\"><div style=\"text-align: center;\"><div style=\"font-size: 2rem; font-weight: bold; background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;\">30</div><div>Days</div></div><div style=\"text-align: center;\"><div style=\"font-size: 2rem; font-weight: bold; background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;\">12</div><div>Hours</div></div><div style=\"text-align: center;\"><div style=\"font-size: 2rem; font-weight: bold; background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;\">45</div><div>Minutes</div></div><div style=\"text-align: center;\"><div style=\"font-size: 2rem; font-weight: bold; background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;\">23</div><div>Seconds</div></div></div>'
                        })
                    ];
                } else {
                    // Default: convert HTML to paragraph block
                    var textContent = templateHtml.replace(/<[^>]*>/g, '').replace(/\n\s*\n/g, '\n\n').trim();
                    blocks = [
                        wp.blocks.createBlock('core/paragraph', {
                            content: textContent
                        })
                    ];
                }
                
                // Update the block content
                var serializedBlocks = wp.blocks.serialize(blocks);
                $('#euc-block-content').val(serializedBlocks);
                
                // If block editor is initialized, update it
                if (blockEditorInstance) {
                    // Re-initialize the block editor with new content
                    initializeBlockEditor();
                }
                
            } catch (error) {
                console.warn('Failed to insert template into blocks:', error);
                // Fallback: just put text content
                var textContent = templateHtml.replace(/<[^>]*>/g, '').replace(/\n\s*\n/g, '\n\n').trim();
                $('#euc-block-content').val(textContent);
            }
        } else {
            // Fallback: just put text content
            var textContent = templateHtml.replace(/<[^>]*>/g, '').replace(/\n\s*\n/g, '\n\n').trim();
            $('#euc-block-content').val(textContent);
        }
    }
    
    // Page selection functionality
    $('#selected_page_id').on('change', function() {
        var pageId = $(this).val();
        var $previewBtn = $('#euc-preview-selected-page');
        var $pageInfo = $('#euc-page-info');
        
        if (pageId && pageId !== '0') {
            $previewBtn.prop('disabled', false);
            
            // Get page details and show info
            var selectedOption = $(this).find('option:selected');
            var pageTitle = selectedOption.text().replace(/\\s*\\([^)]*\\)$/, ''); // Remove status from title
            var pageStatus = selectedOption.text().match(/\\(([^)]+)\\)$/); // Extract status
            
            $('#page-title').text(pageTitle);
            $('#page-status').text(pageStatus ? pageStatus[1] : 'Published');
            $('#edit-page-link').attr('href', euc_ajax.ajax_url.replace('admin-ajax.php', 'post.php?post=' + pageId + '&action=edit'));
            
            $pageInfo.show();
        } else {
            $previewBtn.prop('disabled', true);
            $pageInfo.hide();
        }
    });
    
    // Preview selected page functionality
    $('#euc-preview-selected-page').on('click', function(e) {
        e.preventDefault();
        
        var pageId = $('#selected_page_id').val();
        if (pageId && pageId !== '0') {
            var previewUrl = euc_ajax.preview_url.replace('euc_preview=1', 'p=' + pageId);
            window.open(previewUrl, '_blank');
        }
    });
    
    // Initialize page info on page load
    $(document).ready(function() {
        $('#selected_page_id').trigger('change');
    });
    
    // Add template buttons for quick start
    addTemplateButtons();
    
    function addTemplateButtons() {
        var $templatesSection = $('<div class="euc-section"><h2>Quick Templates</h2><div class="euc-templates"></div></div>');
        var $templatesContainer = $templatesSection.find('.euc-templates');
        
        // Add template buttons
        var templates = [
            {
                name: 'Simple Coming Soon',
                html: getSimpleTemplate()
            },
            {
                name: 'Maintenance Mode',
                html: getMaintenanceTemplate()
            },
            {
                name: 'Launch Countdown',
                html: getCountdownTemplate()
            }
        ];
        
        templates.forEach(function(template) {
            var $btn = $('<button type="button" class="button button-secondary">' + template.name + '</button>');
            $btn.on('click', function() {
                var mode = $('input[name="mode"]:checked').val();
                if (mode === 'html') {
                    $('textarea[name="html_content"]').val(template.html);
                } else if (mode === 'classic') {
                    // Convert to plain text for classic editor
                    var blocksContent = template.html.replace(/<[^>]*>/g, '').replace(/\n\s*\n/g, '\n\n');
                    if (typeof tinyMCE !== 'undefined' && tinyMCE.get('classic_content')) {
                        tinyMCE.get('classic_content').setContent(blocksContent);
                    } else {
                        $('#classic_content').val(blocksContent);
                    }
                } else {
                    // For blocks mode, templates aren't applicable since we're using existing pages
                    showMessage('Templates are not available in Blocks mode. Please create a new page with your desired content and select it.', 'error');
                    return;
                }
                showMessage('Template "' + template.name + '" has been loaded!', 'success');
            });
            $templatesContainer.append($btn);
        });
        
        // Insert templates section before content sections
        $('.euc-content-section').first().before($templatesSection);
    }
    
    function getSimpleTemplate() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Coming Soon</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
        }
        .container {
            max-width: 600px;
            padding: 40px 20px;
        }
        h1 {
            font-size: 3rem;
            margin-bottom: 20px;
            font-weight: 300;
        }
        p {
            font-size: 1.2rem;
            margin-bottom: 30px;
            opacity: 0.9;
        }
        .email-form {
            display: flex;
            max-width: 400px;
            margin: 0 auto;
        }
        .email-form input {
            flex: 1;
            padding: 15px;
            border: none;
            border-radius: 5px 0 0 5px;
            font-size: 16px;
        }
        .email-form button {
            padding: 15px 25px;
            background: #ff6b6b;
            color: white;
            border: none;
            border-radius: 0 5px 5px 0;
            cursor: pointer;
            font-size: 16px;
            transition: background 0.3s;
        }
        .email-form button:hover {
            background: #ff5252;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Coming Soon</h1>
        <p>We're working hard to bring you something amazing. Stay tuned!</p>
        <div class="email-form">
            <input type="email" placeholder="Enter your email">
            <button type="submit">Notify Me</button>
        </div>
    </div>
</body>
</html>`;
    }
    
    function getMaintenanceTemplate() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Site Maintenance</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            background: #f8f9fa;
            color: #333;
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
        }
        .container {
            max-width: 500px;
            padding: 40px 20px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        .icon {
            font-size: 4rem;
            margin-bottom: 20px;
            color: #ffa500;
        }
        h1 {
            font-size: 2.5rem;
            margin-bottom: 20px;
            color: #333;
        }
        p {
            font-size: 1.1rem;
            margin-bottom: 20px;
            color: #666;
            line-height: 1.6;
        }
        .contact {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #888;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="icon">🔧</div>
        <h1>Under Maintenance</h1>
        <p>We're currently performing scheduled maintenance to improve your experience.</p>
        <p>We'll be back online shortly. Thank you for your patience!</p>
        <div class="contact">
            <p>Need immediate assistance? Contact us at <strong>support@yoursite.com</strong></p>
        </div>
    </div>
</body>
</html>`;
    }
    
    function getCountdownTemplate() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Launch Countdown</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            background: #000;
            color: white;
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            background-image: radial-gradient(circle, #1a1a2e, #16213e, #0f0f23);
        }
        .container {
            max-width: 800px;
            padding: 40px 20px;
        }
        h1 {
            font-size: 3.5rem;
            margin-bottom: 20px;
            font-weight: 700;
            background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        p {
            font-size: 1.3rem;
            margin-bottom: 40px;
            opacity: 0.8;
        }
        .countdown {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-bottom: 40px;
        }
        .countdown-item {
            text-align: center;
        }
        .countdown-number {
            font-size: 3rem;
            font-weight: bold;
            color: #4ecdc4;
            display: block;
            min-width: 80px;
            background: rgba(255,255,255,0.1);
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 10px;
        }
        .countdown-label {
            font-size: 1rem;
            opacity: 0.7;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        @media (max-width: 600px) {
            .countdown {
                gap: 15px;
            }
            .countdown-number {
                font-size: 2rem;
                padding: 15px;
                min-width: 60px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Something Big is Coming</h1>
        <p>Get ready for an amazing experience. We're launching soon!</p>
        <div class="countdown">
            <div class="countdown-item">
                <span class="countdown-number" id="days">30</span>
                <span class="countdown-label">Days</span>
            </div>
            <div class="countdown-item">
                <span class="countdown-number" id="hours">12</span>
                <span class="countdown-label">Hours</span>
            </div>
            <div class="countdown-item">
                <span class="countdown-number" id="minutes">45</span>
                <span class="countdown-label">Minutes</span>
            </div>
            <div class="countdown-item">
                <span class="countdown-number" id="seconds">23</span>
                <span class="countdown-label">Seconds</span>
            </div>
        </div>
    </div>
    <script>
        // Set launch date (30 days from now)
        const launchDate = new Date();
        launchDate.setDate(launchDate.getDate() + 30);
        
        function updateCountdown() {
            const now = new Date().getTime();
            const distance = launchDate.getTime() - now;
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            document.getElementById("days").textContent = days.toString().padStart(2, '0');
            document.getElementById("hours").textContent = hours.toString().padStart(2, '0');
            document.getElementById("minutes").textContent = minutes.toString().padStart(2, '0');
            document.getElementById("seconds").textContent = seconds.toString().padStart(2, '0');
            
            if (distance < 0) {
                document.querySelector('.countdown').innerHTML = "<h2>We're Live!</h2>";
            }
        }
        
        updateCountdown();
        setInterval(updateCountdown, 1000);
    </script>
</body>
</html>`;
    }
});
