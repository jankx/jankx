/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import {
    useBlockProps,
    InnerBlocks,
    BlockControls,
    useInnerBlocksProps
} from '@wordpress/block-editor';
import {
    Button,
    __experimentalBoxControl as BoxControl
} from '@wordpress/components';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Range, Select, Text, Toggle } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import {
    layout as icon,
    settings,
    fullscreen,
    desktop
} from '@wordpress/icons';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';

/**
 * Edit component for Modal block
 */
export default function Edit({ attributes, setAttributes, clientId }) {
    const {
        modalId,
        triggerType,
        triggerText,
        triggerUrl,
        triggerTarget,
        customSelector,
        modalSize,
        customWidth,
        customWidthUnit,
        closeOnOverlayClick,
        closeOnEscape,
        showCloseButton,
        animationType,
        animationDuration,
        backdropColor,
        backdropBlur,
        zIndex,
        disableScroll,
        disableFocus,
        awaitOpenAnimation,
        awaitCloseAnimation
    } = attributes;

    const [isPreviewMode, setIsPreviewMode] = useState(true); // Default to true so users can edit content
    const [generatedId, setGeneratedId] = useState('');

    // Generate unique ID if not set
    useEffect(() => {
        if (!modalId) {
            const newId = `modal-${clientId}`;
            setGeneratedId(newId);
            setAttributes({ modalId: newId });
        } else {
            setGeneratedId(modalId);
        }
    }, [modalId, clientId, setAttributes]);

    const blockProps = useBlockProps({
        className: `wp-block-jankx-modal-wrapper ${isPreviewMode ? 'modal-preview' : ''} ${useBlockUi()}`.trim(),
        'data-modal-id': generatedId,
        'data-close-on-overlay-click': closeOnOverlayClick,
        'data-close-on-escape': closeOnEscape,
        'data-animation-type': animationType,
        'data-backdrop-blur': backdropBlur,
        style: modalSize === 'custom' ? {
            '--modal-custom-width': `${customWidth}${customWidthUnit}`
        } : {}
    });

    const innerBlocksProps = useInnerBlocksProps(
        {
            className: 'wp-block-jankx-modal__inner'
        },
        {
            // Accept ALL blocks - no restrictions
            template: [
                ['core/heading', { level: 3, placeholder: __('Modal Title', 'jankx') }],
                ['core/paragraph', { placeholder: __('Add your modal content here...', 'jankx') }]
            ],
            templateLock: false
        }
    );

    const renderTrigger = () => {
        switch (triggerType) {
            case 'button':
                return (
                    <button
                        type="button"
                        className="wp-block-jankx-modal__trigger"
                        onClick={() => setIsPreviewMode(!isPreviewMode)}
                    >
                        {triggerText || __('Open Modal', 'jankx')}
                    </button>
                );
            case 'anchor':
                return (
                    <a
                        href={triggerUrl || '#'}
                        className="wp-block-jankx-modal__trigger"
                        target={triggerTarget}
                        onClick={(e) => {
                            e.preventDefault();
                            setIsPreviewMode(!isPreviewMode);
                        }}
                    >
                        {triggerText || __('Open Modal', 'jankx')}
                    </a>
                );
            case 'custom':
                return (
                    <div className="wp-block-jankx-modal__custom-trigger">
                        {customSelector || __('Custom selector', 'jankx')}
                    </div>
                );
            default:
                return null;
        }
    };

    // Removed preview modal - just show content directly in editor

    return (
        <>
            <BlockControls>
                <ToolbarGroup>
                    <ToolbarButton
                        icon={isPreviewMode ? fullscreen : desktop}
                        label={isPreviewMode ? __('Hide Preview', 'jankx') : __('Show Preview', 'jankx')}
                        onClick={() => setIsPreviewMode(!isPreviewMode)}
                    />
                </ToolbarGroup>
            </BlockControls>

            <Inspector>
                <Panel title={__('Trigger', 'jankx')} defaultOpen>
                    <Select
                        label={__('Trigger type', 'jankx')}
                        value={triggerType}
                        options={[
                            { label: __('Button', 'jankx'), value: 'button' },
                            { label: __('Link', 'jankx'), value: 'anchor' },
                            { label: __('Custom selector', 'jankx'), value: 'custom' }
                        ]}
                        onChange={(value) => setAttributes({ triggerType: value })}
                    />

                    {triggerType === 'button' && (
                        <Text
                            label={__('Button text', 'jankx')}
                            value={triggerText}
                            onChange={(value) => setAttributes({ triggerText: value })}
                            placeholder={__('Open Modal', 'jankx')}
                        />
                    )}

                    {triggerType === 'anchor' && (
                        <>
                            <Text
                                label={__('Link text', 'jankx')}
                                value={triggerText}
                                onChange={(value) => setAttributes({ triggerText: value })}
                                placeholder={__('Open Modal', 'jankx')}
                            />
                            <Text
                                label={__('Link URL', 'jankx')}
                                value={triggerUrl}
                                onChange={(value) => setAttributes({ triggerUrl: value })}
                                placeholder="#"
                            />
                            <Select
                                label={__('Link target', 'jankx')}
                                value={triggerTarget}
                                options={[
                                    { label: __('Same Window', 'jankx'), value: '_self' },
                                    { label: __('New Window', 'jankx'), value: '_blank' }
                                ]}
                                onChange={(value) => setAttributes({ triggerTarget: value })}
                            />
                        </>
                    )}

                    {triggerType === 'custom' && (
                        <Text
                            label={__('Custom selector', 'jankx')}
                            value={customSelector}
                            onChange={(value) => setAttributes({ customSelector: value })}
                            placeholder=".my-trigger, #my-button"
                            help={__('CSS selector for elements that should trigger the modal', 'jankx')}
                        />
                    )}
                </Panel>

                <Panel title={__('Modal', 'jankx')}>
                    <Text
                        label={__('Modal ID', 'jankx')}
                        value={modalId}
                        onChange={(value) => setAttributes({ modalId: value })}
                        help={__('Unique identifier for the modal. Leave empty to auto-generate.', 'jankx')}
                    />

                    <Select
                        label={__('Modal Size', 'jankx')}
                        value={modalSize}
                        options={[
                            { label: __('Small (400px)', 'jankx'), value: 'small' },
                            { label: __('Medium (600px)', 'jankx'), value: 'medium' },
                            { label: __('Large (800px)', 'jankx'), value: 'large' },
                            { label: __('Fullscreen', 'jankx'), value: 'fullscreen' },
                            { label: __('Custom Width', 'jankx'), value: 'custom' }
                        ]}
                        onChange={(value) => setAttributes({ modalSize: value })}
                    />

                    {modalSize === 'custom' && (
                        <>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                                <div style={{ flex: 1 }}>
                                    <Range
                                        label={__('Custom Width', 'jankx')}
                                        value={customWidth}
                                        onChange={(value) => setAttributes({ customWidth: value })}
                                        min={200}
                                        max={1200}
                                        step={10}
                                        help={__('Width of the modal content', 'jankx')}
                                    />
                                </div>
                                <div style={{ minWidth: '80px' }}>
                                    <Select
                                        label={__('Unit', 'jankx')}
                                        value={customWidthUnit}
                                        options={[
                                            { label: 'px', value: 'px' },
                                            { label: '%', value: '%' },
                                            { label: 'rem', value: 'rem' },
                                            { label: 'em', value: 'em' },
                                            { label: 'vw', value: 'vw' }
                                        ]}
                                        onChange={(value) => setAttributes({ customWidthUnit: value })}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <Toggle
                        label={__('Close on Overlay Click', 'jankx')}
                        checked={closeOnOverlayClick}
                        onChange={(value) => setAttributes({ closeOnOverlayClick: value })}
                    />

                    <Toggle
                        label={__('Close on Escape Key', 'jankx')}
                        checked={closeOnEscape}
                        onChange={(value) => setAttributes({ closeOnEscape: value })}
                    />

                    <Toggle
                        label={__('Show Close Button', 'jankx')}
                        checked={showCloseButton}
                        onChange={(value) => setAttributes({ showCloseButton: value })}
                    />
                </Panel>

                <Panel title={__('Animation', 'jankx')}>
                    <Select
                        label={__('Animation type', 'jankx')}
                        value={animationType}
                        options={[
                            { label: __('Fade', 'jankx'), value: 'fade' },
                            { label: __('Slide', 'jankx'), value: 'slide' },
                            { label: __('Zoom', 'jankx'), value: 'zoom' },
                            { label: __('None', 'jankx'), value: 'none' }
                        ]}
                        onChange={(value) => setAttributes({ animationType: value })}
                    />

                    <Range
                        label={__('Duration (ms)', 'jankx')}
                        value={animationDuration}
                        onChange={(value) => setAttributes({ animationDuration: value })}
                        min={100}
                        max={1000}
                        step={50}
                    />
                </Panel>

                <Panel title={__('Backdrop', 'jankx')}>
                    <ColorField
                        label={__('Backdrop color', 'jankx')}
                        value={backdropColor}
                        enableAlpha
                        onChange={(value) => setAttributes({ backdropColor: value })}
                    />

                    <Toggle
                        label={__('Backdrop blur', 'jankx')}
                        checked={backdropBlur}
                        onChange={(value) => setAttributes({ backdropBlur: value })}
                    />

                    <Range
                        label={__('Z-index', 'jankx')}
                        value={zIndex}
                        onChange={(value) => setAttributes({ zIndex: value })}
                        min={1000}
                        max={99999}
                        step={100}
                    />
                </Panel>

                <Panel title={__('Advanced', 'jankx')}>
                    <Toggle
                        label={__('Disable scroll', 'jankx')}
                        checked={disableScroll}
                        onChange={(value) => setAttributes({ disableScroll: value })}
                        help={__('Disable page scroll when modal is open', 'jankx')}
                    />

                    <Toggle
                        label={__('Disable auto focus', 'jankx')}
                        checked={disableFocus}
                        onChange={(value) => setAttributes({ disableFocus: value })}
                        help={__('Disable auto focus on first focusable element', 'jankx')}
                    />

                    <Toggle
                        label={__('Await open animation', 'jankx')}
                        checked={awaitOpenAnimation}
                        onChange={(value) => setAttributes({ awaitOpenAnimation: value })}
                        help={__('Wait for CSS animation to finish before focusing', 'jankx')}
                    />

                    <Toggle
                        label={__('Await close animation', 'jankx')}
                        checked={awaitCloseAnimation}
                        onChange={(value) => setAttributes({ awaitCloseAnimation: value })}
                        help={__('Wait for CSS animation before removing from DOM', 'jankx')}
                    />
                </Panel>
            </Inspector>

            <div {...blockProps}>
                <div className="wp-block-jankx-modal__editor-wrapper">
                    {/* Trigger Preview */}
                    <div className="wp-block-jankx-modal__trigger-preview">
                        <div className="wp-block-jankx-modal__label">
                            {__('🔘 Modal Trigger:', 'jankx')}
                        </div>
                        {renderTrigger()}
                        <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                            {isPreviewMode
                                ? __('👁️ Preview mode is ON - Modal content shown below', 'jankx')
                                : __('👁️ Click toolbar button or trigger to show modal content', 'jankx')
                            }
                        </div>
                    </div>

                    {/* Modal Content - Show/Hide based on preview mode */}
                    {isPreviewMode && (
                        <div className="wp-block-jankx-modal__editor-content">
                            <div className="wp-block-jankx-modal__label">
                                {__('📄 Modal Content (ID: ', 'jankx')}<code>{generatedId}</code>):
                            </div>
                            <div className={`wp-block-jankx-modal__content-editor wp-block-jankx-modal__container--${modalSize}`}>
                                {showCloseButton && (
                                    <div className="wp-block-jankx-modal__close-preview" title={__('Close button will appear here', 'jankx')}>
                                        ✕
                                    </div>
                                )}
                                <div {...innerBlocksProps} />
                            </div>
                        </div>
                    )}

                    {/* Always show a placeholder when modal is hidden */}
                    {!isPreviewMode && (
                        <div style={{
                            padding: '20px',
                            margin: '16px 0',
                            border: '2px dashed #ddd',
                            borderRadius: '8px',
                            textAlign: 'center',
                            background: '#f9f9f9'
                        }}>
                            <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#666' }}>
                                {__('📝 Modal content is hidden', 'jankx')}
                            </p>
                            <button
                                type="button"
                                className="components-button is-primary"
                                onClick={() => setIsPreviewMode(true)}
                            >
                                {__('Show Modal Content to Edit', 'jankx')}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
