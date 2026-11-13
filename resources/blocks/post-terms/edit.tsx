import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Checkbox, Select, Text, Toggle } from '../../shared/ui/controls';
import { Hint } from '../../shared/ui/Typography';
import useBlockUi from '../../shared/ui/useBlockUi';

interface PostTermsAttributes {
    postTypes: string[];
    taxonomy: string;
    displayStyle: 'default' | 'hashtag';
    separator: string;
    layout: 'inline' | 'newline';
    linkToTerm: boolean;
    termTextColor: string | undefined;
    termBackgroundColor: string | undefined;
}

interface EditProps {
    attributes: PostTermsAttributes;
    setAttributes: (attrs: Partial<PostTermsAttributes>) => void;
    context: {
        postId?: number;
        postType?: string;
    };
}

export default function Edit({ attributes, setAttributes, context }: EditProps) {
    const {
        postTypes,
        taxonomy,
        displayStyle,
        separator,
        layout,
        linkToTerm,
        termTextColor,
        termBackgroundColor,
        style
    } = attributes as any;
    const { postId, postType: contextPostType } = context;

    // Manually extract blockGap for real-time preview in editor
    const blockGap = style?.spacing?.blockGap;

    const blockProps = useBlockProps({
        className: `display-style-${displayStyle} layout-${layout} ${useBlockUi()}`.trim(),
        style: {
            gap: blockGap,
        }
    });

    // Get all public post types
    const allPostTypes = useSelect((select: any) => {
        return select('core').getPostTypes({ per_page: -1 });
    }, []);

    const postTypeOptions = useMemo(() => {
        if (!allPostTypes) return [];
        return allPostTypes
            .filter((pt: any) => pt.viewable || pt.slug === 'post' || pt.slug === 'page')
            .map((pt: any) => ({
                label: pt.name,
                value: pt.slug,
            }));
    }, [allPostTypes]);

    // Get all taxonomies
    const allTaxonomies = useSelect((select: any) => {
        return select('core').getTaxonomies({ per_page: -1 });
    }, []);

    const taxonomyOptions = useMemo(() => {
        if (!allTaxonomies) return [];

        const filterTypes = postTypes.length > 0 ? postTypes : (contextPostType ? [contextPostType] : []);

        return allTaxonomies
            .filter((tax: any) => {
                if (filterTypes.length === 0) return true;
                return tax.types.some((type: string) => filterTypes.includes(type));
            })
            .map((tax: any) => ({
                label: tax.name,
                value: tax.slug,
            }));
    }, [allTaxonomies, postTypes, contextPostType]);

    // Mock terms for preview
    const terms = useSelect((select: any) => {
        if (!postId) return null;
        return select('core').getEntityRecords('taxonomy', taxonomy, { post: postId });
    }, [postId, taxonomy]);

    const displayTerms = useMemo(() => {
        if (terms && Array.isArray(terms) && terms.length > 0) {
            return terms;
        }
        return [
            { id: 1, name: __('Sample Term 1', 'jankx'), slug: 'sample-1' },
            { id: 2, name: __('Sample Term 2', 'jankx'), slug: 'sample-2' },
        ];
    }, [terms]);

    const termStyle = {
        color: termTextColor,
        backgroundColor: termBackgroundColor,
        padding: termBackgroundColor ? '2px 8px' : undefined,
        borderRadius: termBackgroundColor ? '4px' : undefined,
    };

    return (
        <>
            <Inspector>
                <Panel title={__('Post types', 'jankx')} defaultOpen>
                    <Hint>
                        {__('Narrow the taxonomy list below by choosing post types.', 'jankx')}
                    </Hint>
                    {postTypeOptions.map((option: any) => (
                        <Checkbox
                            key={option.value}
                            label={option.label}
                            checked={postTypes.includes(option.value)}
                            onChange={(checked) => {
                                const nextPostTypes = checked
                                    ? [...postTypes, option.value]
                                    : postTypes.filter((t) => t !== option.value);
                                setAttributes({ postTypes: nextPostTypes });
                            }}
                        />
                    ))}
                </Panel>

                <Panel title={__('Display', 'jankx')}>
                    <Select
                        label={__('Taxonomy', 'jankx')}
                        value={taxonomy}
                        options={taxonomyOptions}
                        onChange={(value) => setAttributes({ taxonomy: value })}
                    />
                    <Select
                        label={__('Style', 'jankx')}
                        value={displayStyle}
                        options={[
                            { label: __('Default (WordPress)', 'jankx'), value: 'default' },
                            { label: __('Hash Tag (Twitter)', 'jankx'), value: 'hashtag' },
                        ]}
                        onChange={(value) => setAttributes({ displayStyle: value as any })}
                    />
                    {layout === 'inline' && (
                        <Text
                            label={__('Separator', 'jankx')}
                            value={separator}
                            onChange={(value) => setAttributes({ separator: value })}
                        />
                    )}
                    <Select
                        label={__('Layout', 'jankx')}
                        value={layout}
                        options={[
                            { label: __('Inline', 'jankx'), value: 'inline' },
                            { label: __('One per line', 'jankx'), value: 'newline' },
                        ]}
                        onChange={(value) => setAttributes({ layout: value as any })}
                    />
                    <Toggle
                        label={__('Link terms', 'jankx')}
                        checked={linkToTerm}
                        onChange={(value) => setAttributes({ linkToTerm: value })}
                    />
                </Panel>

                <Panel title={__('Colors', 'jankx')}>
                    <ColorField
                        label={__('Text color', 'jankx')}
                        value={termTextColor}
                        onChange={(value?: string) => setAttributes({ termTextColor: value || undefined })}
                    />
                    <ColorField
                        label={__('Background', 'jankx')}
                        value={termBackgroundColor}
                        onChange={(value?: string) => setAttributes({ termBackgroundColor: value || undefined })}
                    />
                </Panel>
            </Inspector>

            <div {...blockProps}>
                {displayTerms.map((term: any, index: number) => (
                    <span key={term.id} className="jankx-post-term" style={termStyle}>
                        {displayStyle === 'hashtag' ? '#' : ''}
                        {term.name}
                        {index < displayTerms.length - 1 && layout === 'inline' ? (
                            <span className="jankx-post-term-separator" style={{ color: 'initial', backgroundColor: 'transparent', padding: 0 }}>
                                {separator}
                            </span>
                        ) : null}
                    </span>
                ))}
            </div>
        </>
    );
}
