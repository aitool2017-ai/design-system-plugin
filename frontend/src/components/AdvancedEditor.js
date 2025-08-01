import React, { useState, useEffect } from 'react';

const ColorPicker = ({ color, onChange, label }) => {
  return (
    <div className="color-picker-item">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={color}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-12 border border-gray-300 rounded-md cursor-pointer"
        />
        <input
          type="text"
          value={color}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm font-mono"
        />
      </div>
    </div>
  );
};

const TokenEditor = ({ designSystem, onUpdate }) => {
  const [editedSystem, setEditedSystem] = useState(designSystem);

  useEffect(() => {
    setEditedSystem(designSystem);
  }, [designSystem]);

  const updateColor = (colorType, value) => {
    const updatedSystem = {
      ...editedSystem,
      colors: {
        ...editedSystem.colors,
        [colorType]: value
      }
    };
    setEditedSystem(updatedSystem);
    onUpdate(updatedSystem);
  };

  const updateSemanticColor = (colorName, value) => {
    const updatedSystem = {
      ...editedSystem,
      colors: {
        ...editedSystem.colors,
        semantic: {
          ...editedSystem.colors.semantic,
          [colorName]: value
        }
      }
    };
    setEditedSystem(updatedSystem);
    onUpdate(updatedSystem);
  };

  const updateFontSize = (sizeName, value) => {
    const updatedSystem = {
      ...editedSystem,
      typography: {
        ...editedSystem.typography,
        fontSize: {
          ...editedSystem.typography.fontSize,
          [sizeName]: value
        }
      }
    };
    setEditedSystem(updatedSystem);
    onUpdate(updatedSystem);
  };

  if (!editedSystem) return null;

  return (
    <div className="token-editor space-y-8 bg-white p-6 rounded-lg shadow">
      <div>
        <h3 className="text-lg font-semibold mb-4">🎨 Color Tokens</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <ColorPicker
            color={editedSystem.colors.primary}
            onChange={(value) => updateColor('primary', value)}
            label="Primary Color"
          />
          <ColorPicker
            color={editedSystem.colors.secondary}
            onChange={(value) => updateColor('secondary', value)}
            label="Secondary Color"
          />
          <ColorPicker
            color={editedSystem.colors.accent}
            onChange={(value) => updateColor('accent', value)}
            label="Accent Color"
          />
        </div>
        
        <h4 className="font-medium mt-6 mb-3">Semantic Colors</h4>
        <div className="grid md:grid-cols-2 gap-4">
          {Object.entries(editedSystem.colors.semantic).map(([name, color]) => (
            <ColorPicker
              key={name}
              color={color}
              onChange={(value) => updateSemanticColor(name, value)}
              label={`${name.charAt(0).toUpperCase() + name.slice(1)} Color`}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">📝 Typography Tokens</h3>
        <div className="space-y-3">
          {Object.entries(editedSystem.typography.fontSize).map(([name, size]) => (
            <div key={name} className="flex items-center gap-4">
              <label className="w-20 text-sm font-medium text-gray-700 capitalize">
                {name}:
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => updateFontSize(name, e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-mono w-32"
              />
              <span style={{ fontSize: size }} className="flex-1">
                Sample Text
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const LivePreview = ({ designSystem, selectedComponent }) => {
  if (!designSystem || !selectedComponent) return null;

  const previewStyles = {
    '--primary': designSystem.colors.primary,
    '--secondary': designSystem.colors.secondary,
    '--accent': designSystem.colors.accent,
    '--success': designSystem.colors.semantic.success,
    '--warning': designSystem.colors.semantic.warning,
    '--error': designSystem.colors.semantic.error,
    '--info': designSystem.colors.semantic.info,
  };

  return (
    <div className="live-preview bg-gray-50 p-8 rounded-lg border" style={previewStyles}>
      <h3 className="text-lg font-semibold mb-4">🔍 Live Preview</h3>
      <div className="preview-area bg-white p-6 rounded-lg shadow-sm">
        <h4 className="font-medium mb-4">{selectedComponent.name} Component</h4>
        <div className="space-y-4">
          {selectedComponent.variants.map((variant, index) => (
            <div key={index} className="variant-preview">
              <p className="text-sm text-gray-600 mb-2 capitalize">{variant.name} Variant</p>
              <div
                className="preview-component"
                dangerouslySetInnerHTML={{ __html: variant.preview }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CodeGenerator = ({ designSystem, format = 'css' }) => {
  if (!designSystem) return null;

  const generateCSS = () => {
    return `/* ${designSystem.name} - Generated Design Tokens */
:root {
  /* Colors */
  --color-primary: ${designSystem.colors.primary};
  --color-secondary: ${designSystem.colors.secondary};
  --color-accent: ${designSystem.colors.accent};
  
  /* Semantic Colors */
  --color-success: ${designSystem.colors.semantic.success};
  --color-warning: ${designSystem.colors.semantic.warning};
  --color-error: ${designSystem.colors.semantic.error};
  --color-info: ${designSystem.colors.semantic.info};
  
  /* Typography */
  --font-family-heading: ${designSystem.typography.fontFamily.heading};
  --font-family-body: ${designSystem.typography.fontFamily.body};
  --font-family-mono: ${designSystem.typography.fontFamily.mono};
  
  /* Font Sizes */
${Object.entries(designSystem.typography.fontSize).map(([name, size]) => 
  `  --font-size-${name}: ${size};`).join('\n')}
  
  /* Spacing */
${Object.entries(designSystem.spacing.spacing).map(([name, size]) => 
  `  --spacing-${name}: ${size};`).join('\n')}
  
  /* Border Radius */
${Object.entries(designSystem.spacing.borderRadius).map(([name, size]) => 
  `  --radius-${name}: ${size};`).join('\n')}
}

/* Component Styles */
.btn-primary {
  background-color: var(--color-primary);
  color: white;
  padding: var(--spacing-3) var(--spacing-6);
  border-radius: var(--radius-md);
  border: none;
  font-family: var(--font-family-body);
  font-size: var(--font-size-base);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}`;
  };

  const generateTailwind = () => {
    return `// ${designSystem.name} - Tailwind Config
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '${designSystem.colors.primary}',
        secondary: '${designSystem.colors.secondary}',
        accent: '${designSystem.colors.accent}',
        success: '${designSystem.colors.semantic.success}',
        warning: '${designSystem.colors.semantic.warning}',
        error: '${designSystem.colors.semantic.error}',
        info: '${designSystem.colors.semantic.info}',
      },
      fontFamily: {
        heading: [${designSystem.typography.fontFamily.heading}],
        body: [${designSystem.typography.fontFamily.body}],
        mono: [${designSystem.typography.fontFamily.mono}],
      },
      fontSize: {
${Object.entries(designSystem.typography.fontSize).map(([name, size]) => 
  `        '${name}': '${size}',`).join('\n')}
      },
      spacing: {
${Object.entries(designSystem.spacing.spacing).map(([name, size]) => 
  `        '${name}': '${size}',`).join('\n')}
      },
      borderRadius: {
${Object.entries(designSystem.spacing.borderRadius).map(([name, size]) => 
  `        '${name}': '${size}',`).join('\n')}
      }
    }
  }
}`;
  };

  const generateJSON = () => {
    return JSON.stringify({
      name: designSystem.name,
      tokens: {
        colors: {
          primary: { value: designSystem.colors.primary, type: 'color' },
          secondary: { value: designSystem.colors.secondary, type: 'color' },
          accent: { value: designSystem.colors.accent, type: 'color' },
          ...Object.entries(designSystem.colors.semantic).reduce((acc, [name, color]) => {
            acc[name] = { value: color, type: 'color' };
            return acc;
          }, {})
        },
        typography: {
          fontFamily: Object.entries(designSystem.typography.fontFamily).reduce((acc, [name, font]) => {
            acc[name] = { value: font, type: 'fontFamily' };
            return acc;
          }, {}),
          fontSize: Object.entries(designSystem.typography.fontSize).reduce((acc, [name, size]) => {
            acc[name] = { value: size, type: 'fontSize' };
            return acc;
          }, {})
        },
        spacing: Object.entries(designSystem.spacing.spacing).reduce((acc, [name, size]) => {
          acc[name] = { value: size, type: 'spacing' };
          return acc;
        }, {})
      }
    }, null, 2);
  };

  const getCode = () => {
    switch (format) {
      case 'tailwind':
        return generateTailwind();
      case 'json':
        return generateJSON();
      default:
        return generateCSS();
    }
  };

  const downloadCode = () => {
    const code = getCode();
    const fileExtension = format === 'tailwind' ? 'js' : format;
    const fileName = `${designSystem.name.toLowerCase().replace(/\s+/g, '-')}-tokens.${fileExtension}`;
    
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="code-generator bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">💻 Export Code</h3>
        <button
          onClick={downloadCode}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium"
        >
          Download {format.toUpperCase()}
        </button>
      </div>
      <pre className="bg-gray-100 p-4 rounded-md text-xs overflow-x-auto max-h-96">
        <code>{getCode()}</code>
      </pre>
    </div>
  );
};

export { TokenEditor, LivePreview, CodeGenerator };