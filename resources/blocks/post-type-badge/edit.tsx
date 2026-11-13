import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';

import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Select, Text } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import { useState } from '@wordpress/element';

export default function Edit({ attributes, setAttributes }: any) {
    const {
        displayType = 'absolute',
        position,
        offsetX,
        offsetY,
        backgroundColor,
        textColor,
        borderRadius,
        showLabel,
    } = attributes;

    // Prepare styles for preview
    const style: React.CSSProperties = {
        backgroundColor,
        color: textColor,
        borderRadius: borderRadius ? `${borderRadius}px` : undefined,
        padding: '8px 12px',
        fontWeight: 700,
        fontSize: '12px',
        textTransform: 'uppercase',
        boxShadow: displayType === 'absolute' ? '0 4px 10px rgba(0,0,0,0.12)' : 'none',
        lineHeight: 1,
        display: 'inline-block',
    };

    if (displayType === 'absolute') {
        style.position = 'absolute';
        if (position.includes('top')) style.top = offsetY;
        else style.bottom = offsetY;

        if (position.includes('right')) style.right = offsetX;
        else style.left = offsetX;
        style.zIndex = 20;
    } else {
        style.position = 'static';
        style.marginBottom = '0.5em';
    }

    const blockProps = useBlockProps({
        className: `${useBlockUi('jankx-post-type-badge')} ${
            displayType === 'absolute' ? `position-${position}` : 'display-normal'
        }`.trim(),
        style: displayType === 'absolute' ? { position: 'relative', minHeight: '50px', border: '1px dashed #ddd' } : {},
    });

    return (
        <div { ...blockProps }>
            <Inspector>
                <Panel title={__('Badge', 'jankx')} defaultOpen>
                    <Select
                        label={__('Display', 'jankx')}
                        value={displayType}
                        options={[
                            { label: __('Overlay on content', 'jankx'), value: 'absolute' },
                            { label: __('Above content', 'jankx'), value: 'normal' },
                        ]}
                        onChange={(value: string) => setAttributes({ displayType: value })}
                    />

                    {displayType === 'absolute' && (
                        <>
                            <Select
                                label={__('Corner', 'jankx')}
                                value={position}
                                options={[
                                    { label: __('Top right', 'jankx'), value: 'top-right' },
                                    { label: __('Top left', 'jankx'), value: 'top-left' },
                                    { label: __('Bottom right', 'jankx'), value: 'bottom-right' },
                                    { label: __('Bottom left', 'jankx'), value: 'bottom-left' },
                                ]}
                                onChange={(value: string) => setAttributes({ position: value })}
                            />

                            <Text
                                label={__('Horizontal offset', 'jankx')}
                                value={offsetX}
                                placeholder="12px"
                                onChange={(value: string) => setAttributes({ offsetX: value })}
                            />
                            <Text
                                label={__('Vertical offset', 'jankx')}
                                value={offsetY}
                                placeholder="12px"
                                onChange={(value: string) => setAttributes({ offsetY: value })}
                            />
                        </>
                    )}
                </Panel>

                <Panel title={__('Style', 'jankx')}>
                    <ColorField
                        label={__('Background', 'jankx')}
                        value={backgroundColor}
                        onChange={(value?: string) => setAttributes({ backgroundColor: value })}
                    />
                    <ColorField
                        label={__('Text color', 'jankx')}
                        value={textColor}
                        onChange={(value?: string) => setAttributes({ textColor: value })}
                    />
                    <Text
                        label={__('Corner radius (px)', 'jankx')}
                        type="number"
                        value={borderRadius}
                        onChange={(value: string) => setAttributes({ borderRadius: parseInt(value) || 0 })}
                    />
                </Panel>
            </Inspector>

            {displayType === 'absolute' ? (
                <>
                    <div style={style}>
                        {__('Post Type', 'jankx')}
                    </div>
                    <div style={{ padding: '20px', textAlign: 'center', opacity: 0.5 }}>
                        {__('Post Content Area', 'jankx')}
                    </div>
                </>
            ) : (
                <div style={style}>
                    {__('Post Type', 'jankx')}
                </div>
            )}
        </div>
    );
}