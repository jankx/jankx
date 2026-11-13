import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Select, Text, Toggle } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import { useSelect } from '@wordpress/data';
import metadata from './block.json';
import deprecated from './deprecated';
import { AVAILABLE_NETWORKS, getNetworkData } from './networks';
import { getShareUrl } from './shareUrls';

const { name } = metadata;

const Edit = (props) => {
    const { attributes, setAttributes, clientId } = props;
    const { network, iconSize, showLabel, customIcon, customLabel, url, title } = attributes;

    // Check if block has inner blocks
    const hasInnerBlocks = useSelect(
        (select) => {
            const { getBlockCount } = select('core/block-editor');
            return getBlockCount(clientId) > 0;
        },
        [clientId]
    );

    const networkData = getNetworkData(network);
    const displayIcon = customIcon || networkData.icon;
    const displayLabel = customLabel || networkData.label;

    const blockProps = useBlockProps({
        className: `social-sharing-icon-block ${useBlockUi()}`.trim(),
    });

    return (
        <>
            <Inspector>
                <Panel title={__('Social network', 'jankx')} defaultOpen>
                    <Select
                        label={__('Mạng xã hội', 'jankx')}
                        value={network}
                        options={AVAILABLE_NETWORKS.map((n) => ({
                            label: n.label,
                            value: n.value,
                        }))}
                        onChange={(value) => setAttributes({ network: value })}
                    />

                    <Text
                        label={__('Share URL', 'jankx')}
                        value={url}
                        onChange={(value) => setAttributes({ url: value })}
                        help={__('Để trống để dùng URL của trang hiện tại', 'jankx')}
                    />

                    <Text
                        label={__('Share title', 'jankx')}
                        value={title}
                        onChange={(value) => setAttributes({ title: value })}
                        help={__('Để trống để dùng tiêu đề của trang hiện tại', 'jankx')}
                    />
                </Panel>

                <Panel title={__('Appearance', 'jankx')}>
                    <Select
                        label={__('Size', 'jankx')}
                        value={iconSize}
                        options={[
                            { label: __('Nhỏ', 'jankx'), value: 'small' },
                            { label: __('Trung bình', 'jankx'), value: 'medium' },
                            { label: __('Lớn', 'jankx'), value: 'large' },
                        ]}
                        onChange={(value) => setAttributes({ iconSize: value })}
                    />

                    <Toggle
                        label={__('Show label', 'jankx')}
                        checked={showLabel}
                        onChange={(value) => setAttributes({ showLabel: value })}
                    />
                </Panel>

                <Panel title={__('Custom icon', 'jankx')}>
                    <p className="jankx-hint">
                        {__('Add an Icon Picker, SVG Icon or Image block below to override the icon. Otherwise the network icon is used.', 'jankx')}
                    </p>

                    <Text
                        label={__('Custom icon (text)', 'jankx')}
                        value={customIcon}
                        onChange={(value) => setAttributes({ customIcon: value })}
                        help={__('Chỉ dùng khi không chèn block icon', 'jankx')}
                    />

                    <Text
                        label={__('Custom label', 'jankx')}
                        value={customLabel}
                        onChange={(value) => setAttributes({ customLabel: value })}
                        help={__('Để trống để dùng nhãn mặc định', 'jankx')}
                    />
                </Panel>
            </Inspector>

            <div {...blockProps}>
                <a
                    className={`sharing-icon-button ${network} size-${iconSize}`}
                    data-network={network}
                    href={getShareUrl(network, url, title)}
                    aria-label={showLabel ? undefined : displayLabel}
                >
                    <span className="sharing-icon sharing-icon-with-fallback" data-fallback-icon={displayIcon}>
                        <InnerBlocks
                            allowedBlocks={['jankx/icon-picker', 'jankx/svg-icon', 'core/image']}
                            template={[]}
                            templateLock={false}
                            renderAppender={hasInnerBlocks ? undefined : InnerBlocks.ButtonBlockAppender}
                        />
                    </span>
                    {showLabel && <span className="sharing-label">{displayLabel}</span>}
                </a>
            </div>
        </>
    );
};

const Save = (props) => {
    const { attributes } = props;
    const { network, iconSize, showLabel, customIcon, customLabel, url, title } = attributes;
    const networkData = getNetworkData(network);
    const displayIcon = customIcon || networkData.icon;
    const displayLabel = customLabel || networkData.label;

    const blockProps = useBlockProps.save({
        className: 'social-sharing-icon-block',
    });

    return (
        <div {...blockProps}>
            <a
                className={`sharing-icon-button ${network} size-${iconSize}`}
                data-network={network}
                href={getShareUrl(network, url, title)}
                aria-label={showLabel ? undefined : displayLabel}
            >
                <span className="sharing-icon sharing-icon-with-fallback" data-fallback-icon={displayIcon}>
                    <InnerBlocks.Content />
                </span>
                {showLabel && <span className="sharing-label">{displayLabel}</span>}
            </a>
        </div>
    );
};

registerBlockType(name, {
    edit: Edit,
    save: Save,
    deprecated,
});

export { metadata, name };
