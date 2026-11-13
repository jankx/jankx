import { useBlockProps, BlockControls, AlignmentToolbar } from '@wordpress/block-editor';
import { Placeholder } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Checkbox, Select } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import './editor.scss';

interface LayoutSwitcherAttributes {
    supportedLayouts: string[];
    displayType: string;
    alignment: string;
}

interface LayoutSwitcherContext {
    postType?: string;
    displayLayout?: string;
    queryId?: string;
}

interface LayoutInfo {
    title?: string;
    icon?: string;
    [key: string]: any;
}

interface LayoutsData {
    layoutsByPostType: Record<string, any>;
    commonLayouts: any;
}

export default function Edit({
    attributes,
    setAttributes,
    context
}: {
    attributes: LayoutSwitcherAttributes;
    setAttributes: (attrs: Partial<LayoutSwitcherAttributes>) => void;
    context: LayoutSwitcherContext;
}) {
    const { supportedLayouts, displayType, alignment } = attributes;
    const { postType, displayLayout } = context;

    const blockProps = useBlockProps({
        className: `jankx-layout-switcher-edit layout-switcher--align-${alignment} ${useBlockUi()}`.trim()
    });

    // Get layouts from localized data
    const layoutsData = (window as any).jankxDynamicDataLayouts as LayoutsData || {
        layoutsByPostType: {},
        commonLayouts: {}
    };

    const layoutsByPostType = layoutsData.layoutsByPostType || {};
    const availableLayouts: Record<string, LayoutInfo> = {
        ...(layoutsData.commonLayouts || {}),
        ...(postType && layoutsByPostType[postType] ? layoutsByPostType[postType] : {})
    };

    const layoutOptions = Object.keys(availableLayouts).map(name => ({
        name,
        title: availableLayouts[name]?.title || name,
        icon: availableLayouts[name]?.icon || 'layout'
    }));

    const toggleLayout = (name) => {
        const newLayouts = supportedLayouts.includes(name)
            ? supportedLayouts.filter(l => l !== name)
            : [...supportedLayouts, name];
        setAttributes({ supportedLayouts: newLayouts });
    };

    if (!context.queryId) {
        return (
            <div {...blockProps}>
                <Placeholder
                    icon="layout"
                    label={__('Layout switcher', 'jankx')}
                    instructions={__('Place this block inside a Dynamic Data Layout block.', 'jankx')}
                />
            </div>
        );
    }

    return (
        <>
            <BlockControls>
                <AlignmentToolbar
                    value={alignment}
                    onChange={(val) => setAttributes({ alignment: val })}
                />
            </BlockControls>
            <Inspector>
                <Panel title={__('Display', 'jankx')} defaultOpen>
                    <Select
                        label={__('Show', 'jankx')}
                        value={displayType}
                        options={[
                            { label: __('Icons only', 'jankx'), value: 'icons' },
                            { label: __('Labels only', 'jankx'), value: 'labels' },
                            { label: __('Icons and labels', 'jankx'), value: 'both' }
                        ]}
                        onChange={(val) => setAttributes({ displayType: val })}
                    />
                </Panel>
                <Panel title={__('Layouts', 'jankx')}>
                    {layoutOptions.length === 0 && (
                        <p className="jankx-hint">
                            {__('No layouts registered for this post type.', 'jankx')}
                        </p>
                    )}
                    {layoutOptions.map(layout => (
                        <Checkbox
                            key={layout.name}
                            label={layout.title}
                            checked={supportedLayouts.includes(layout.name)}
                            onChange={() => toggleLayout(layout.name)}
                        />
                    ))}
                </Panel>
            </Inspector>
            <div {...blockProps}>
                <div className={`jankx-layout-switcher layout-switcher--type-${displayType}`}>
                    <ul className="layout-options">
                        {layoutOptions.filter(l => supportedLayouts.includes(l.name)).map(layout => (
                            <li
                                key={layout.name}
                                className={`layout-option ${displayLayout === layout.name ? 'is-active' : ''}`}
                            >
                                <button type="button">
                                    {displayType !== 'labels' && (
                                        <span className={`layout-icon dashicons dashicons-${layout.icon.replace('dashicons-', '')}`}></span>
                                    )}
                                    {displayType !== 'icons' && (
                                        <span className="layout-label">{layout.title}</span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </>
    );
}
