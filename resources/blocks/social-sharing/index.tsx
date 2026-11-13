import { registerBlockType, createBlock } from '@wordpress/blocks';
import { useBlockProps, InnerBlocks, useInnerBlocksProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { useEffect } from '@wordpress/element';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Checkbox, Select, Text, Toggle } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import { useDispatch, useSelect } from '@wordpress/data';

import metadata from './block.json';
import deprecated from './deprecated';
import { AVAILABLE_NETWORKS } from '../social-sharing-icon/networks';

const { name } = metadata;

const Edit = (props) => {
    const { attributes, setAttributes, clientId } = props;
    const { networks, iconSize, showLabels, alignment, showHeading, headingText } = attributes;

    const { replaceInnerBlocks } = useDispatch('core/block-editor');

    const innerBlocks = useSelect(
        (select) => select('core/block-editor').getBlocks(clientId),
        [clientId]
    );

    // Sync inner blocks with networks attribute
    useEffect(() => {
        const currentNetworks = innerBlocks.map((block) => block.attributes.network);
        const networksChanged =
            networks.length !== currentNetworks.length ||
            networks.some((net) => !currentNetworks.includes(net));

        if (networksChanged) {
            const newBlocks = networks.map((network) =>
                createBlock('jankx/social-sharing-icon', {
                    network,
                    iconSize,
                    showLabel: showLabels,
                })
            );
            replaceInnerBlocks(clientId, newBlocks, false);
        }
    }, [networks, clientId, replaceInnerBlocks]);

    // Update child blocks when parent settings change
    useEffect(() => {
        if (innerBlocks.length > 0) {
            const updatedBlocks = innerBlocks.map((block) => ({
                ...block,
                attributes: {
                    ...block.attributes,
                    iconSize,
                    showLabel: showLabels,
                }
            }));
            replaceInnerBlocks(clientId, updatedBlocks, false);
        }
    }, [iconSize, showLabels]);

    const blockProps = useBlockProps({
        className: `social-sharing-block alignment-${alignment} ${useBlockUi()}`.trim(),
    });

    const innerBlocksProps = useInnerBlocksProps(
        { className: 'sharing-buttons' },
        {
            allowedBlocks: ['jankx/social-sharing-icon'],
            template: networks.map((network) => [
                'jankx/social-sharing-icon',
                {
                    network,
                    iconSize,
                    showLabel: showLabels,
                }
            ]),
            templateLock: 'insert',
            renderAppender: false,
        }
    );

    const toggleNetwork = (network) => {
        const newNetworks = networks.includes(network)
            ? networks.filter((n) => n !== network)
            : [...networks, network];
        setAttributes({ networks: newNetworks });
    };

    return (
        <>
            <Inspector>
                <Panel title={__('Social networks', 'jankx')} defaultOpen>
                    <p className="jankx-hint">{__('Choose the platforms to share on.', 'jankx')}</p>
                    {AVAILABLE_NETWORKS.map((network) => (
                        <Checkbox
                            key={network.value}
                            label={network.label}
                            checked={networks.includes(network.value)}
                            onChange={() => toggleNetwork(network.value)}
                        />
                    ))}
                </Panel>

                <Panel title={__('Appearance', 'jankx')}>
                    <Toggle
                        label={__('Show heading', 'jankx')}
                        checked={showHeading}
                        onChange={(value) => setAttributes({ showHeading: value })}
                    />

                    {showHeading && (
                        <Text
                            label={__('Heading text', 'jankx')}
                            value={headingText}
                            onChange={(value) => setAttributes({ headingText: value })}
                            placeholder={__('Chia sẻ:', 'jankx')}
                        />
                    )}

                    <Select
                        label={__('Icon size', 'jankx')}
                        value={iconSize}
                        options={[
                            { label: __('Nhỏ', 'jankx'), value: 'small' },
                            { label: __('Trung bình', 'jankx'), value: 'medium' },
                            { label: __('Lớn', 'jankx'), value: 'large' },
                        ]}
                        onChange={(value) => setAttributes({ iconSize: value })}
                    />

                    <Toggle
                        label={__('Show labels', 'jankx')}
                        checked={showLabels}
                        onChange={(value) => setAttributes({ showLabels: value })}
                    />

                    <Select
                        label={__('Alignment', 'jankx')}
                        value={alignment}
                        options={[
                            { label: __('Trái', 'jankx'), value: 'left' },
                            { label: __('Giữa', 'jankx'), value: 'center' },
                            { label: __('Phải', 'jankx'), value: 'right' },
                        ]}
                        onChange={(value) => setAttributes({ alignment: value })}
                    />
                </Panel>
            </Inspector>

            <div {...blockProps}>
                {networks.length > 0 ? (
                    <>
                        {showHeading && headingText && (
                            <div className="sharing-title">
                                <strong>{headingText}</strong>
                            </div>
                        )}
                        <div {...innerBlocksProps} />
                    </>
                ) : (
                    <p className="no-networks">
                        {__('Pick at least one social network in the sidebar.', 'jankx')}
                    </p>
                )}
            </div>
        </>
    );
};

const Save = (props) => {
    const { attributes } = props;
    const { alignment, showHeading, headingText } = attributes;

    const blockProps = useBlockProps.save({
        className: `social-sharing-block alignment-${alignment} ${useBlockUi()}`.trim(),
    });

    return (
        <div {...blockProps}>
            {showHeading && headingText && (
                <div className="sharing-title">
                    <strong>{headingText}</strong>
                </div>
            )}
            <div className="sharing-buttons">
                <InnerBlocks.Content />
            </div>
        </div>
    );
};

registerBlockType(name, {
    edit: Edit,
    save: Save,
    deprecated,
});

export { metadata, name, Edit };

