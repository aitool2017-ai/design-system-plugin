import React, { useState } from 'react';

const ComponentBuilder = ({ designSystem, onAddComponent }) => {
  const [isBuilding, setIsBuilding] = useState(false);
  const [newComponent, setNewComponent] = useState({
    name: '',
    category: 'Forms',
    description: '',
    baseElement: 'button'
  });

  const categories = ['Forms', 'Layout', 'Navigation', 'Display', 'Feedback'];
  const baseElements = ['button', 'input', 'div', 'span', 'a', 'form'];

  const generateComponentVariants = (component, designSystem) => {
    const variants = [];
    
    if (component.baseElement === 'button') {
      variants.push({
        name: 'primary',
        props: { variant: 'primary', size: 'md' },
        css: `
          background-color: ${designSystem.colors.primary};
          color: white;
          font-family: ${designSystem.typography.fontFamily.body};
          font-size: ${designSystem.typography.fontSize.base};
          font-weight: ${designSystem.typography.fontWeight.medium};
          padding: ${designSystem.spacing.spacing['3']} ${designSystem.spacing.spacing['6']};
          border-radius: ${designSystem.spacing.borderRadius.md};
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        `,
        preview: `<button style="background-color: ${designSystem.colors.primary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer;">${component.name}</button>`
      });
      
      variants.push({
        name: 'secondary',
        props: { variant: 'secondary', size: 'md' },
        css: `
          background-color: transparent;
          color: ${designSystem.colors.primary};
          font-family: ${designSystem.typography.fontFamily.body};
          font-size: ${designSystem.typography.fontSize.base};
          font-weight: ${designSystem.typography.fontWeight.medium};
          padding: ${designSystem.spacing.spacing['3']} ${designSystem.spacing.spacing['6']};
          border-radius: ${designSystem.spacing.borderRadius.md};
          border: 2px solid ${designSystem.colors.primary};
          cursor: pointer;
          transition: all 0.2s;
        `,
        preview: `<button style="background-color: transparent; color: ${designSystem.colors.primary}; padding: 12px 24px; border-radius: 6px; border: 2px solid ${designSystem.colors.primary}; font-weight: 500; cursor: pointer;">${component.name}</button>`
      });
    } else if (component.baseElement === 'input') {
      variants.push({
        name: 'default',
        props: { type: 'text', size: 'md' },
        css: `
          font-family: ${designSystem.typography.fontFamily.body};
          font-size: ${designSystem.typography.fontSize.base};
          padding: ${designSystem.spacing.spacing['3']};
          border-radius: ${designSystem.spacing.borderRadius.md};
          border: 1px solid ${designSystem.colors.neutral[3]};
          background-color: white;
          width: 100%;
          transition: all 0.2s;
        `,
        preview: `<input type="text" placeholder="${component.name}" style="padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; width: 200px; font-size: 16px;">`
      });
    } else if (component.baseElement === 'div') {
      variants.push({
        name: 'default',
        props: { elevation: 'md' },
        css: `
          background-color: white;
          border-radius: ${designSystem.spacing.borderRadius.lg};
          padding: ${designSystem.spacing.spacing['6']};
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          border: 1px solid ${designSystem.colors.neutral[2]};
        `,
        preview: `<div style="background-color: white; border-radius: 8px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #f1f5f9; width: 300px;"><h3 style="margin: 0 0 12px 0; color: #1e293b;">${component.name}</h3><p style="margin: 0; color: #64748b;">Content goes here...</p></div>`
      });
    }

    return variants;
  };

  const handleBuildComponent = () => {
    if (!newComponent.name.trim()) return;

    const componentId = Date.now().toString();
    const variants = generateComponentVariants(newComponent, designSystem);

    const component = {
      id: componentId,
      name: newComponent.name,
      category: newComponent.category,
      description: newComponent.description || `Custom ${newComponent.name} component`,
      variants: variants,
      defaultVariant: variants[0]?.name || 'default'
    };

    onAddComponent(component);
    
    // Reset form
    setNewComponent({
      name: '',
      category: 'Forms',
      description: '',
      baseElement: 'button'
    });
    
    setIsBuilding(false);
  };

  if (!isBuilding) {
    return (
      <div className="component-builder bg-white p-6 rounded-lg shadow">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">🔧 Component Builder</h3>
          <p className="text-gray-600 mb-4">Create custom components for your design system</p>
          <button
            onClick={() => setIsBuilding(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium"
          >
            Build New Component
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="component-builder bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">🔧 Build New Component</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Component Name
          </label>
          <input
            type="text"
            value={newComponent.name}
            onChange={(e) => setNewComponent({...newComponent, name: e.target.value})}
            placeholder="e.g., Navigation Bar, Alert Box"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={newComponent.category}
            onChange={(e) => setNewComponent({...newComponent, category: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Base Element
          </label>
          <select
            value={newComponent.baseElement}
            onChange={(e) => setNewComponent({...newComponent, baseElement: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {baseElements.map(element => (
              <option key={element} value={element}>{element}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <textarea
            value={newComponent.description}
            onChange={(e) => setNewComponent({...newComponent, description: e.target.value})}
            placeholder="Brief description of the component..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleBuildComponent}
            disabled={!newComponent.name.trim()}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Create Component
          </button>
          <button
            onClick={() => setIsBuilding(false)}
            className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const ThemeGenerator = ({ designSystem, onUpdateTheme }) => {
  const [themeMode, setThemeMode] = useState('light');

  const generateDarkTheme = () => {
    const darkTheme = {
      ...designSystem,
      colors: {
        ...designSystem.colors,
        neutral: [
          "#0f172a",
          "#1e293b", 
          "#334155",
          "#475569",
          "#64748b",
          "#94a3b8",
          "#cbd5e1",
          "#e2e8f0",
          "#f1f5f9",
          "#f8fafc",
          "#ffffff"
        ].reverse()
      }
    };
    
    onUpdateTheme(darkTheme);
    setThemeMode('dark');
  };

  const generateLightTheme = () => {
    const lightTheme = {
      ...designSystem,
      colors: {
        ...designSystem.colors,
        neutral: [
          "#ffffff",
          "#f8fafc",
          "#f1f5f9", 
          "#e2e8f0",
          "#cbd5e1",
          "#94a3b8",
          "#64748b",
          "#475569",
          "#334155",
          "#1e293b",
          "#0f172a"
        ]
      }
    };
    
    onUpdateTheme(lightTheme);
    setThemeMode('light');
  };

  return (
    <div className="theme-generator bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">🌙 Theme Generator</h3>
      <div className="flex gap-3">
        <button
          onClick={generateLightTheme}
          className={`flex-1 py-2 px-4 rounded-md font-medium ${
            themeMode === 'light' 
              ? 'bg-yellow-500 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          ☀️ Light Theme
        </button>
        <button
          onClick={generateDarkTheme}
          className={`flex-1 py-2 px-4 rounded-md font-medium ${
            themeMode === 'dark' 
              ? 'bg-gray-800 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          🌙 Dark Theme
        </button>
      </div>
    </div>
  );
};

export { ComponentBuilder, ThemeGenerator };