import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Toggle } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import metadata from './block.json';

function Edit({ attributes, setAttributes }: { attributes: { showIcon: boolean }, setAttributes: (attrs: Partial<{ showIcon: boolean }>) => void }) {
    const blockProps = useBlockProps({ className: useBlockUi('jankx-human-readable-post-date') });

    return (
        <>
            <Inspector>
                <Panel title={__('Display', 'jankx')} defaultOpen>
                    <Toggle
                        label={__('Show clock icon', 'jankx')}
                        checked={attributes.showIcon}
                        onChange={(val: boolean) => setAttributes({ showIcon: val })}
                    />
                </Panel>
            </Inspector>
            <div {...blockProps}>
                {attributes.showIcon && <span className="post-date-icon" style={{ marginRight: 6 }}>🕒</span>}
                <span>{__('3 hours ago', 'jankx')}</span>
            </div>
        </>
    );
}

registerBlockType(metadata.name as any, {
    edit: Edit,
    save: () => null, // Dynamic block - rendered by PHP
});