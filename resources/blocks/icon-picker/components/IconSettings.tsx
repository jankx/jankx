import { __ } from '@wordpress/i18n';
import {
    color,
    typography,
    alignLeft,
    alignCenter,
    alignRight
} from '@wordpress/icons';
import Panel from '../../../shared/ui/Panel';
import ColorField from '../../../shared/ui/ColorField';
import { Select, Text, Unit, Toggle } from '../../../shared/ui/controls';
import { Hint } from '../../../shared/ui/Typography';

interface IconSettingsProps {
    iconSize: string;
    iconColor: string;
    iconAlignment: 'left' | 'center' | 'right';
    iconStyle: 'filled' | 'outlined' | 'rounded' | 'sharp' | 'two-tone';
    showLabel: boolean;
    iconLabel: string;
    labelPosition: 'before' | 'after' | 'above' | 'below';
    labelSize: string;
    labelColor: string;
    onIconSizeChange: (size: string) => void;
    onIconColorChange: (color: string) => void;
    onIconAlignmentChange: (alignment: 'left' | 'center' | 'right') => void;
    onIconStyleChange: (style: 'filled' | 'outlined' | 'rounded' | 'sharp' | 'two-tone') => void;
    onShowLabelChange: (show: boolean) => void;
    onIconLabelChange: (label: string) => void;
    onLabelPositionChange: (position: 'before' | 'after' | 'above' | 'below') => void;
    onLabelSizeChange: (size: string) => void;
    onLabelColorChange: (color: string) => void;
}

type SizeUnit = 'px' | 'em' | 'rem' | '%';

const IconSettings = ({
    iconSize,
    iconColor,
    iconAlignment,
    iconStyle,
    showLabel,
    iconLabel,
    labelPosition,
    labelSize,
    labelColor,
    onIconSizeChange,
    onIconColorChange,
    onIconAlignmentChange,
    onIconStyleChange,
    onShowLabelChange,
    onIconLabelChange,
    onLabelPositionChange,
    onLabelSizeChange,
    onLabelColorChange
}: IconSettingsProps) => {
    const alignmentOptions = [
        { label: __('Left', 'jankx'), value: 'left', icon: alignLeft },
        { label: __('Center', 'jankx'), value: 'center', icon: alignCenter },
        { label: __('Right', 'jankx'), value: 'right', icon: alignRight }
    ];

    const labelPositionOptions = [
        { label: __('Before icon', 'jankx'), value: 'before' },
        { label: __('After icon', 'jankx'), value: 'after' },
        { label: __('Above icon', 'jankx'), value: 'above' },
        { label: __('Below icon', 'jankx'), value: 'below' }
    ];

    const iconStyleOptions = [
        { label: __('Filled', 'jankx'), value: 'filled' },
        { label: __('Outlined', 'jankx'), value: 'outlined' },
        { label: __('Rounded', 'jankx'), value: 'rounded' },
        { label: __('Sharp', 'jankx'), value: 'sharp' },
        { label: __('Two-tone', 'jankx'), value: 'two-tone' }
    ];

    const unitOptions = [
        { label: 'px', value: 'px' },
        { label: 'em', value: 'em' },
        { label: 'rem', value: 'rem' },
        { label: '%', value: '%' }
    ];

    // Parse "16px" style sizes into value + unit.
    const parseSize = (size: string): { value: number; unit: SizeUnit } => {
        const match = size.match(/^([\d.]+)(px|em|rem|%)?$/);
        if (match) {
            return { value: parseFloat(match[1]), unit: (match[2] as SizeUnit) || 'px' };
        }
        return { value: 24, unit: 'px' };
    };

    const iconSizeData = parseSize(iconSize ?? '24px');
    const labelSizeData = parseSize(labelSize ?? '14px');

    const handleIconColorChange = (color: string): void => {
        onIconColorChange(color);
        // Nếu label color chưa được set riêng, tự động sync với icon color
        if (!labelColor || labelColor === iconColor) {
            onLabelColorChange(color);
        }
    };

    return (
        <Panel title={__('Icon', 'jankx')} icon={color}>
            <Select
                label={__('Icon style', 'jankx')}
                value={iconStyle}
                options={iconStyleOptions}
                onChange={(value: string) => onIconStyleChange(value as IconSettingsProps['iconStyle'])}
                help={__('Only applies to Material Icons.', 'jankx')}
            />

            <Unit
                label={__('Icon size', 'jankx')}
                value={`${iconSizeData.value}${iconSizeData.unit}`}
                units={unitOptions}
                onChange={(value?: string) => onIconSizeChange(value || '')}
            />

            <ColorField
                label={__('Icon color', 'jankx')}
                value={iconColor}
                onChange={handleIconColorChange}
            />

            <Select
                label={__('Alignment', 'jankx')}
                value={iconAlignment}
                options={alignmentOptions.map((option) => ({ label: option.label, value: option.value }))}
                onChange={(value: string) => onIconAlignmentChange(value as IconSettingsProps['iconAlignment'])}
            />

            <Toggle
                label={__('Show label', 'jankx')}
                checked={showLabel}
                onChange={onShowLabelChange}
                help={__('Show a text label next to the icon.', 'jankx')}
            />

            {showLabel && (
                <>
                    <Text
                        label={__('Label text', 'jankx')}
                        value={iconLabel}
                        onChange={onIconLabelChange}
                        placeholder={__('Enter label text', 'jankx')}
                    />

                    <Select
                        label={__('Label position', 'jankx')}
                        value={labelPosition}
                        options={labelPositionOptions}
                        onChange={(value: string) => onLabelPositionChange(value as IconSettingsProps['labelPosition'])}
                    />

                    <Unit
                        label={__('Label size', 'jankx')}
                        value={`${labelSizeData.value}${labelSizeData.unit}`}
                        units={unitOptions}
                        onChange={(value?: string) => onLabelSizeChange(value || '')}
                    />

                    <ColorField
                        label={__('Label color', 'jankx')}
                        value={labelColor || iconColor}
                        onChange={onLabelColorChange}
                    />

                    {(!labelColor || labelColor === iconColor) && (
                        <Hint>{__('The label uses the icon color.', 'jankx')}</Hint>
                    )}
                </>
            )}
        </Panel>
    );
};

export default IconSettings;
