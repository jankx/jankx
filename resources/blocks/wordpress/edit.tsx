
import { useBlockProps } from '@wordpress/block-editor';
import { Placeholder } from '@wordpress/components';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Select } from '../../shared/ui/controls';
import { Hint } from '../../shared/ui/Typography';
import useBlockUi from '../../shared/ui/useBlockUi';
import { __ } from '@wordpress/i18n';
import { wordpress as wordpressIcon } from '@wordpress/icons';

export default function Edit({ attributes, setAttributes }: any) {
    const blockProps = useBlockProps({
        className: useBlockUi('jankx-wordpress-legacy-editor')
    });

    const legacyOptions = [
        { label: __('None', 'jankx'), value: 'none' },
        { label: __('Recent Comments', 'jankx'), value: 'recent_comments' },
        { label: __('Categories List (Legacy)', 'jankx'), value: 'categories' },
        { label: __('Archives', 'jankx'), value: 'archives' },
        { label: __('Pagination (Legacy)', 'jankx'), value: 'pagination' },
        { label: __('Meta (Login/RSS)', 'jankx'), value: 'meta' }
    ];

    return (
        <div {...blockProps}>
            <Inspector>
                <Panel title={__('Legacy block', 'jankx')} defaultOpen>
                    <Select
                        label={__('Feature', 'jankx')}
                        value={attributes.legacyType}
                        options={legacyOptions}
                        onChange={(legacyType) => setAttributes({ legacyType })}
                    />
                </Panel>
            </Inspector>

            {attributes.legacyType === 'none' ? (
                <Placeholder
                    icon={wordpressIcon}
                    label={__('WordPress legacy', 'jankx')}
                    instructions={__('Choose a legacy feature to render here.', 'jankx')}
                />
            ) : (
                <div className="legacy-preview">
                    <strong>{__('Legacy feature:', 'jankx')}</strong> {attributes.legacyType}
                    <p style={{ fontSize: '12px', opacity: 0.7 }}>
                        {__('This will be rendered on the frontend using core WordPress functions without loading global style.css.', 'jankx')}
                    </p>
                </div>
            )}
        </div>
    );
}
