import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useState } from '@wordpress/element';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Range, Select, Text } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
// @ts-ignore
import metadata from './block.json';

interface OffcanvasTriggerAttributes {
    targetSidebarId: string;
    animationSkin: string;
    barColor: string;
    barThickness: number;
    barWidth: number;
    barSpacing: number;
    barLengths: string;
    displayOn: string;
    className?: string;
}

interface OffcanvasTriggerEditProps {
    attributes: OffcanvasTriggerAttributes;
    setAttributes: (attributes: Partial<OffcanvasTriggerAttributes>) => void;
}

// Animation skin options
const ANIMATION_SKIN_OPTIONS = [
    { label: __('Hamburger to X', 'jankx'), value: 'hamburger-to-x' },
    { label: __('Hamburger Expand', 'jankx'), value: 'hamburger-expand' },
    { label: __('Hamburger Arrow', 'jankx'), value: 'hamburger-arrow' },
    { label: __('Hamburger Spin', 'jankx'), value: 'hamburger-spin' },
    { label: __('Simple (No Animation)', 'jankx'), value: 'simple' }
];

// Display options
const DISPLAY_OPTIONS = [
    { label: __('All Devices', 'jankx'), value: 'all' },
    { label: __('Desktop Only', 'jankx'), value: 'desktop' },
    { label: __('Tablet & Below', 'jankx'), value: 'tablet-down' },
    { label: __('Mobile Only', 'jankx'), value: 'mobile' },
    { label: __('Tablet Only', 'jankx'), value: 'tablet' }
];

// Bar length options
const BAR_LENGTH_OPTIONS = [
    { label: __('Equal Length', 'jankx'), value: 'equal' },
    { label: __('Long-Short-Long', 'jankx'), value: 'long-short-long' },
    { label: __('Progressive', 'jankx'), value: 'progressive' }
];

function OffcanvasTriggerEdit({ attributes, setAttributes }: OffcanvasTriggerEditProps): JSX.Element {
    const {
        targetSidebarId,
        animationSkin,
        barColor,
        barThickness,
        barWidth,
        barSpacing,
        barLengths,
        displayOn,
        className
    } = attributes;

    const [isActive, setIsActive] = useState<boolean>(false);

    const blockProps = useBlockProps({
        className: `offcanvas-trigger-block display-${displayOn} ${className || ''} editor-always-visible ${useBlockUi()}`.trim()
    });

    // Handle click in editor - toggle active state for preview
    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // Prevent Gutenberg from intercepting the click
        const nextActive = !isActive;
        setIsActive(nextActive);

        // Dispatch global event for sidebar blocks to respond
        const event = new CustomEvent('jankx-offcanvas-toggle', {
            detail: { targetSidebarId }
        });
        window.dispatchEvent(event);
    };

    // Render hamburger bars
    const renderHamburger = () => {
        // Calculate bar widths based on barLengths setting
        const getBarWidth = (barType: 'top' | 'middle' | 'bottom') => {
            switch (barLengths) {
                case 'long-short-long':
                    return barType === 'middle' ? barWidth * 0.6 : barWidth;
                case 'progressive':
                    return barType === 'top' ? barWidth :
                        barType === 'middle' ? barWidth * 0.8 : barWidth * 0.6;
                default: // equal
                    return barWidth;
            }
        };

        const topBarStyle = {
            backgroundColor: barColor,
            height: `${barThickness}px`,
            width: `${getBarWidth('top')}px`
        };

        const middleBarStyle = {
            backgroundColor: barColor,
            height: `${barThickness}px`,
            width: `${getBarWidth('middle')}px`
        };

        const bottomBarStyle = {
            backgroundColor: barColor,
            height: `${barThickness}px`,
            width: `${getBarWidth('bottom')}px`
        };

        const containerStyle: React.CSSProperties = {
            '--bar-spacing': `${barSpacing}px`,
            '--bar-thickness': `${barThickness}px`,
            '--bar-width': `${barWidth}px`,
            '--bar-color': barColor
        } as React.CSSProperties;

        return (
            <div
                className={`hamburger-container skin-${animationSkin} lengths-${barLengths} ${isActive ? 'active' : ''}`}
                style={containerStyle}
            >
                <span className="bar bar-top" style={topBarStyle}></span>
                <span className="bar bar-middle" style={middleBarStyle}></span>
                <span className="bar bar-bottom" style={bottomBarStyle}></span>
            </div>
        );
    };

    return (
        <>
            <Inspector>
                <Panel title={__('Toggle', 'jankx')} defaultOpen>
                    <Select
                        label={__('Animation Skin', 'jankx')}
                        value={animationSkin}
                        options={ANIMATION_SKIN_OPTIONS}
                        onChange={(value: string) => setAttributes({ animationSkin: value })}
                        help={__('Choose the animation style for the hamburger menu toggle.', 'jankx')}
                    />

                    <Text
                        label={__('Target sidebar ID', 'jankx')}
                        value={targetSidebarId}
                        onChange={(value: string) => setAttributes({ targetSidebarId: value })}
                        help={__('Enter the ID of the offcanvas sidebar to trigger. Leave empty to trigger the first sidebar found.', 'jankx')}
                    />

                    <Select
                        label={__('Bar lengths', 'jankx')}
                        value={barLengths}
                        options={BAR_LENGTH_OPTIONS}
                        onChange={(value: string) => setAttributes({ barLengths: value })}
                        help={__('Choose the length pattern for hamburger bars.', 'jankx')}
                    />
                </Panel>

                <Panel title={__('Bars', 'jankx')}>
                    <ColorField
                        label={__('Bar color', 'jankx')}
                        value={barColor}
                        onChange={(color?: string) => setAttributes({ barColor: color || '' })}
                    />

                    <Range
                        label={__('Bar thickness (px)', 'jankx')}
                        value={barThickness}
                        onChange={(value: number | undefined) => {
                            if (value !== undefined) {
                                setAttributes({ barThickness: value });
                            }
                        }}
                        min={1}
                        max={10}
                        step={1}
                    />

                    <Range
                        label={__('Bar width (px)', 'jankx')}
                        value={barWidth}
                        onChange={(value: number | undefined) => {
                            if (value !== undefined) {
                                setAttributes({ barWidth: value });
                            }
                        }}
                        min={20}
                        max={60}
                        step={1}
                    />

                    <Range
                        label={__('Bar spacing (px)', 'jankx')}
                        value={barSpacing}
                        onChange={(value: number | undefined) => {
                            if (value !== undefined) {
                                setAttributes({ barSpacing: value });
                            }
                        }}
                        min={3}
                        max={15}
                        step={1}
                        help={__('Distance between the bars.', 'jankx')}
                    />
                </Panel>

                <Panel title={__('Visibility', 'jankx')}>
                    <Select
                        label={__('Show on', 'jankx')}
                        value={displayOn}
                        options={DISPLAY_OPTIONS}
                        onChange={(value: string) => setAttributes({ displayOn: value })}
                        help={__('Control which devices this trigger button appears on. Note: The trigger is always visible in the editor for easy editing.', 'jankx')}
                    />
                </Panel>
            </Inspector>

            <div {...blockProps}>
                <button
                    className="offcanvas-trigger hamburger-trigger"
                    onClick={handleClick}
                    data-target-sidebar={targetSidebarId}
                    aria-label={__('Toggle menu', 'jankx')}
                >
                    {renderHamburger()}
                </button>
            </div>
        </>
    );
}

function OffcanvasTriggerSave() {
    return (
        <div {...useBlockProps.save({ className: 'wp-block-jankx-offcanvas-trigger' })}>
            {/* Giữ thẻ trống hoặc cấu trúc icon ẩn để Gutenberg lưu vết HTML */}
        </div>
    );
}

// Register block - metadata loaded from block.json
// @ts-ignore
registerBlockType(metadata.name, {
    ...metadata,
    edit: OffcanvasTriggerEdit,
    save: OffcanvasTriggerSave,
});
