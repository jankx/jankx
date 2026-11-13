import React from 'react';
import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
} from '@wordpress/block-editor';
import Inspector from '../../../shared/ui/Inspector';
import Panel from '../../../shared/ui/Panel';
import { Range, Text, Toggle } from '../../../shared/ui/controls';
import useBlockUi from '../../../shared/ui/useBlockUi';
import { useSelect } from '@wordpress/data';
import { UserMenuAttributes } from './types';
import './editor.scss';

const Edit: React.FC<{
    attributes: UserMenuAttributes;
    setAttributes: (attrs: Partial<UserMenuAttributes>) => void;
}> = ({ attributes, setAttributes }) => {
    const { 
        showRegister, 
        showLogin, 
        showUserName, 
        greetingText, 
        avatarSize 
    } = attributes;

    const { currentUser } = useSelect((select: any) => {
        return {
            currentUser: select('core').getCurrentUser()
        };
    }, []);

    const isLoggedIn = !!currentUser?.id;
    const blockProps = useBlockProps({
        className: `jankx-user-menu ${isLoggedIn ? 'logged-in' : 'logged-out'} ${useBlockUi()}`.trim()
    });

    const displayName = currentUser?.name || __('User', 'jankx');
    const avatarUrl = currentUser?.avatar_urls?.['96'] || currentUser?.avatar_urls?.['48'] || null;

    return (
        <>
            <Inspector>
                <Panel title={__('Login', 'jankx')} defaultOpen>
                    <Toggle
                        label={__('Show login', 'jankx')}
                        checked={showLogin}
                        onChange={(value: boolean) => setAttributes({ showLogin: value })}
                    />
                    <Toggle
                        label={__('Show register', 'jankx')}
                        checked={showRegister}
                        onChange={(value: boolean) => setAttributes({ showRegister: value })}
                    />
                </Panel>
                <Panel title={__('Menu', 'jankx')}>
                    <Toggle
                        label={__('Show user name', 'jankx')}
                        checked={showUserName}
                        onChange={(value: boolean) => setAttributes({ showUserName: value })}
                    />
                    <Text
                        label={__('Greeting', 'jankx')}
                        value={greetingText}
                        onChange={(value: string) => setAttributes({ greetingText: value })}
                    />
                    <Range
                        label={__('Avatar size', 'jankx')}
                        value={avatarSize}
                        onChange={(value: number) => setAttributes({ avatarSize: value })}
                        min={20}
                        max={100}
                    />
                </Panel>
            </Inspector>

            {isLoggedIn ? (
                <div {...blockProps}>
                    <div className="user-menu-trigger">
                        {showUserName && (
                            <span className="user-greeting">
                                {greetingText && <span className="greeting-text">{greetingText}</span>}
                                <span className="user-name">{displayName}</span>
                            </span>
                        )}
                        <div
                            className="user-avatar"
                            style={{ width: avatarSize, height: avatarSize }}
                        >
                            {avatarUrl ? (
                                <img src={avatarUrl} alt={displayName} />
                            ) : (
                                <span style={{ fontSize: avatarSize * 0.5 }}>👤</span>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div {...blockProps}>
                    {showLogin && (
                        <a href="#" className="login-link" onClick={(e) => e.preventDefault()}>
                            {__('Login', 'jankx')}
                        </a>
                    )}
                    {showRegister && (
                        <a href="#" className="register-button" onClick={(e) => e.preventDefault()}>
                            {__('Register', 'jankx')}
                        </a>
                    )}
                </div>
            )}
        </>
    );
};

export default Edit;