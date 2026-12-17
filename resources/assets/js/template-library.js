(function ($) {
    'use strict';

    var $progress = $('.jankx-template-progress');
    var $progressFill = $('.jankx-template-progress-fill');
    var $progressText = $('.jankx-template-progress-text');
    var $result = $('.jankx-template-result');

    function showProgress(message) {
        $result.hide().removeClass('success error');
        $progress.show();
        $progressFill.css('width', '0%');
        $progressText.text(message || jankxTemplateLibrary.strings.applying);
    }

    function updateProgress(percent, message) {
        $progressFill.css('width', percent + '%');
        if (message) {
            $progressText.text(message);
        }
    }

    function showResult(message, type) {
        $progress.hide();
        $result
            .removeClass('success error')
            .addClass(type || 'success')
            .html('<p>' + message + '</p>')
            .show();
    }

    function applyTemplate(templateId, source) {
        if (!confirm(jankxTemplateLibrary.strings.confirm)) {
            return;
        }

        showProgress();
        updateProgress(10, 'Creating child theme...');

        $.post(jankxTemplateLibrary.ajaxUrl, {
            action: 'jankx_apply_template_library',
            template: templateId,
            source: source,
            create_child_theme: true,
            nonce: jankxTemplateLibrary.nonce
        }, function (response) {
            if (response.success) {
                updateProgress(100, jankxTemplateLibrary.strings.applyingDone);
                showResult(response.data.message || 'Template applied successfully!', 'success');

                var html = '<ul>';
                if (response.data.messages) {
                    response.data.messages.forEach(function (msg) {
                        html += '<li>' + msg + '</li>';
                    });
                }
                html += '</ul>';

                if (response.data.child_theme_created) {
                    html += '<p><strong>Child theme:</strong> ' + response.data.child_theme_directory + '</p>';
                    html += '<p><a href="themes.php" class="button">Go to Themes page to activate</a></p>';
                }

                $result.append(html);
                setTimeout(function () {
                    location.reload();
                }, 2500);
            } else {
                showResult(response.data.message || jankxTemplateLibrary.strings.applyingError, 'error');
            }
        }).fail(function () {
            showResult(jankxTemplateLibrary.strings.applyingError, 'error');
        });
    }

    function resetTemplate(templateId) {
        if (!confirm('Remove this template? This cannot be undone.')) {
            return;
        }

        showProgress();
        updateProgress(10, 'Removing template...');

        $.post(jankxTemplateLibrary.ajaxUrl, {
            action: 'jankx_reset_template_bundle',
            bundle: templateId,
            nonce: jankxTemplateLibrary.nonce
        }, function (response) {
            if (response.success) {
                updateProgress(100, 'Template removed.');
                showResult(response.data.message, 'success');
                setTimeout(function () {
                    location.reload();
                }, 1500);
            } else {
                showResult(response.data.message || 'Template reset failed.', 'error');
            }
        }).fail(function () {
            showResult('Template reset failed.', 'error');
        });
    }

    $(document).ready(function () {
        $('.jankx-apply-template').on('click', function () {
            applyTemplate($(this).data('template'), $(this).data('source'));
        });

        $('.jankx-reset-template').on('click', function () {
            resetTemplate($(this).data('template'));
        });
    });

})(jQuery);
