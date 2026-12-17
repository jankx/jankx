(function ($) {
    'use strict';

    var $progress = $('.jankx-demo-progress');
    var $progressFill = $('.jankx-demo-progress-fill');
    var $progressText = $('.jankx-demo-progress-text');
    var $result = $('.jankx-demo-result');

    function showProgress(message) {
        $result.hide().removeClass('success error');
        $progress.show();
        $progressFill.css('width', '0%');
        $progressText.text(message || jankxDemoData.strings.importing);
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

    function importDemo(demoId, source) {
        if (!confirm(jankxDemoData.strings.importConfirm)) {
            return;
        }

        showProgress();
        updateProgress(10, 'Preparing...');

        $.post(jankxDemoData.ajaxUrl, {
            action: 'jankx_import_online_demo',
            demo: demoId,
            source: source,
            nonce: jankxDemoData.nonce
        }, function (response) {
            if (response.success) {
                updateProgress(100, jankxDemoData.strings.importDone);
                showResult(response.data.message, 'success');
                setTimeout(function () {
                    location.reload();
                }, 1500);
            } else {
                showResult(response.data.message || jankxDemoData.strings.importError, 'error');
            }
        }).fail(function () {
            showResult(jankxDemoData.strings.importError, 'error');
        });
    }

    function resetDemo(demoId, source) {
        if (!confirm(jankxDemoData.strings.resetConfirm)) {
            return;
        }

        showProgress();
        updateProgress(10, 'Removing demo data...');

        $.post(jankxDemoData.ajaxUrl, {
            action: 'jankx_reset_online_demo',
            demo: demoId,
            source: source,
            nonce: jankxDemoData.nonce
        }, function (response) {
            if (response.success) {
                updateProgress(100, jankxDemoData.strings.resetDone);
                showResult(response.data.message, 'success');
                setTimeout(function () {
                    location.reload();
                }, 1500);
            } else {
                showResult(response.data.message || jankxDemoData.strings.importError, 'error');
            }
        }).fail(function () {
            showResult(jankxDemoData.strings.importError, 'error');
        });
    }

    function setApiEndpoint() {
        var endpoint = $('#jankx_online_api_endpoint').val().trim();
        if (!endpoint) {
            alert('Vui lòng nhập API endpoint.');
            return;
        }

        $.post(jankxDemoData.ajaxUrl, {
            action: 'jankx_set_api_endpoint',
            endpoint: endpoint,
            nonce: jankxDemoData.nonce
        }, function (response) {
            if (response.success) {
                alert(jankxDemoData.strings.importDone);
                location.reload();
            } else {
                alert(response.data.message || 'Lỗi lưu endpoint.');
            }
        }).fail(function () {
            alert('Lỗi kết nối.');
        });
    }

    $(document).ready(function () {
        $('.jankx-import-demo').on('click', function () {
            importDemo($(this).data('demo'), $(this).data('source'));
        });

        $('.jankx-reset-demo').on('click', function () {
            resetDemo($(this).data('demo'), $(this).data('source'));
        });

        $('#jankx-set-api-endpoint').on('click', function () {
            setApiEndpoint();
        });
    });

})(jQuery);
