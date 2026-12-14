import React from 'react';
import Select from 'react-select';

export default function ResponsiveSelect(props) {
    return <Select {...props}
        aria-label={props['aria-label'] || props.placeholder || 'Seleccionar opcion'}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        menuPlacement="auto"
        maxMenuHeight={240}
        minMenuHeight={100}
        menuShouldScrollIntoView={false}
        styles={{
            ...props.styles,
            container: (base, state) => ({ ...base, ...props.styles?.container?.(base, state), width: '100%', minWidth: 0 }),
            control: (base, state) => ({ ...base, ...props.styles?.control?.(base, state), minHeight: 44, height: 44, borderRadius: 8, borderColor: state.isFocused ? '#087e8b' : '#aebed0', fontSize: 16 }),
            menuPortal: base => ({ ...base, zIndex: 10000 }),
            option: (base, state) => ({ ...base, ...props.styles?.option?.(base, state), whiteSpace: 'normal', overflowWrap: 'anywhere', minHeight: 44, padding: '10px 12px' }),
            placeholder: base => ({ ...base, whiteSpace: 'normal', overflowWrap: 'anywhere' }),
        }}
    />;
}
