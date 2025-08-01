import React, { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";
import { TokenEditor, LivePreview, CodeGenerator } from './components/AdvancedEditor';
import { ComponentBuilder, ThemeGenerator } from './components/ComponentBuilder';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DesignSystemGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [systemName, setSystemName] = useState("");
  const [designSystem, setDesignSystem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savedSystems, setSavedSystems] = useState([]);
  const [activeTab, setActiveTab] = useState("generator");
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [exportFormat, setExportFormat] = useState('css');
  const [isCustomizing, setIsCustomizing] = useState(false);

  // Advanced customization states
  const [customColors, setCustomColors] = useState({
    primary: '#3b82f6',
    secondary: '#6366f1',
    accent: '#ec4899'
  });
  const [selectedStyle, setSelectedStyle] = useState('modern');
  const [selectedIndustry, setSelectedIndustry] = useState('general');

  useEffect(() => {
    fetchSavedSystems();
  }, []);

  const fetchSavedSystems = async () => {
    try {
      const response = await axios.get(`${API}/design-systems`);
      setSavedSystems(response.data);
    } catch (error) {
      console.error("Error fetching saved systems:", error);
    }
  };

  // Enhanced generation with more intelligent parsing
  const generateDesignSystem = async () => {
    if (!prompt.trim() && !isCustomizing) return;
    
    setLoading(true);
    try {
      const requestData = {
        prompt: prompt || `${selectedIndustry} design system in ${selectedStyle} style`,
        name: systemName || `${selectedIndustry} ${selectedStyle} System`,
        style: selectedStyle,
        customColors: isCustomizing ? customColors : undefined,
        industry: selectedIndustry
      };

      const response = await axios.post(`${API}/design-system/generate`, requestData);
      
      setDesignSystem(response.data);
      setSelectedComponent(response.data.components[0]);
      setActiveTab("preview");
      await fetchSavedSystems();
    } catch (error) {
      console.error("Error generating design system:", error);
      // Fallback to local generation if backend fails
      generateLocalDesignSystem();
    } finally {
      setLoading(false);
    }
  };

  // Local generation without backend dependency
  const generateLocalDesignSystem = () => {
    const localSystem = {
      id: Date.now().toString(),
      name: systemName || `Local ${selectedStyle} System`,
      description: `Design system generated locally from: '${prompt || 'custom settings'}'`,
      colors: {
        primary: customColors.primary,
        secondary: customColors.secondary,
        accent: customColors.accent,
        neutral: [
          "#ffffff", "#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1",
          "#94a3b8", "#64748b", "#475569", "#334155", "#1e293b", "#0f172a"
        ],
        semantic: {
          success: "#10b981",
          warning: "#f59e0b",
          error: "#ef4444",
          info: "#3b82f6"
        }
      },
      typography: {
        fontFamily: {
          heading: selectedStyle === 'modern' ? "'Inter', system-ui, sans-serif" : "'Poppins', system-ui, sans-serif",
          body: selectedStyle === 'modern' ? "'Inter', system-ui, sans-serif" : "'Open Sans', system-ui, sans-serif",
          mono: "'JetBrains Mono', monospace"
        },
        fontSize: {
          xs: "0.75rem", sm: "0.875rem", base: "1rem", lg: "1.125rem",
          xl: "1.25rem", "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem",
          "5xl": "3rem", "6xl": "3.75rem"
        },
        fontWeight: {
          light: "300", normal: "400", medium: "500", semibold: "600", bold: "700"
        },
        lineHeight: {
          tight: "1.25", normal: "1.5", relaxed: "1.75"
        }
      },
      spacing: {
        spacing: {
          "0": "0px", "1": "0.25rem", "2": "0.5rem", "3": "0.75rem", "4": "1rem",
          "5": "1.25rem", "6": "1.5rem", "8": "2rem", "10": "2.5rem", "12": "3rem",
          "16": "4rem", "20": "5rem", "24": "6rem", "32": "8rem", "40": "10rem",
          "48": "12rem", "56": "14rem", "64": "16rem"
        },
        borderRadius: {
          none: "0px", sm: "0.125rem", base: "0.25rem", md: "0.375rem",
          lg: "0.5rem", xl: "0.75rem", "2xl": "1rem", full: "9999px"
        }
      },
      components: generateLocalComponents(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setDesignSystem(localSystem);
    setSelectedComponent(localSystem.components[0]);
    setActiveTab("preview");
  };

  const generateLocalComponents = () => {
    return [
      {
        id: "btn-component",
        name: "Button",
        category: "Forms",
        description: "Interactive button component with multiple variants",
        variants: [
          {
            name: "primary",
            props: { variant: "primary", size: "md" },
            css: `background-color: ${customColors.primary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer; transition: all 0.2s;`,
            preview: `<button style='background-color: ${customColors.primary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer;'>Primary Button</button>`
          },
          {
            name: "secondary",
            props: { variant: "secondary", size: "md" },
            css: `background-color: ${customColors.secondary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer; transition: all 0.2s;`,
            preview: `<button style='background-color: ${customColors.secondary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer;'>Secondary Button</button>`
          },
          {
            name: "outline",
            props: { variant: "outline", size: "md" },
            css: `background-color: transparent; color: ${customColors.primary}; padding: 12px 24px; border-radius: 6px; border: 2px solid ${customColors.primary}; font-weight: 500; cursor: pointer; transition: all 0.2s;`,
            preview: `<button style='background-color: transparent; color: ${customColors.primary}; padding: 12px 24px; border-radius: 6px; border: 2px solid ${customColors.primary}; font-weight: 500; cursor: pointer;'>Outline Button</button>`
          }
        ],
        defaultVariant: "primary"
      },
      {
        id: "input-component",
        name: "Input",
        category: "Forms",
        description: "Text input field with validation states",
        variants: [
          {
            name: "default",
            props: { type: "text", size: "md" },
            css: `padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; width: 100%; font-size: 16px; transition: all 0.2s;`,
            preview: `<input type='text' placeholder='Enter text...' style='padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; width: 200px; font-size: 16px;'>`
          },
          {
            name: "success",
            props: { type: "text", state: "success" },
            css: `padding: 12px; border-radius: 6px; border: 1px solid #10b981; width: 100%; font-size: 16px; transition: all 0.2s;`,
            preview: `<input type='text' placeholder='Success state...' style='padding: 12px; border-radius: 6px; border: 1px solid #10b981; width: 200px; font-size: 16px;'>`
          }
        ],
        defaultVariant: "default"
      },
      {
        id: "card-component",
        name: "Card",
        category: "Layout",
        description: "Container component for grouping content",
        variants: [
          {
            name: "default",
            props: { elevation: "md" },
            css: `background-color: white; border-radius: 8px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #f1f5f9;`,
            preview: `<div style='background-color: white; border-radius: 8px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #f1f5f9; width: 300px;'><h3 style='margin: 0 0 12px 0; color: #1e293b;'>Card Title</h3><p style='margin: 0; color: #64748b;'>Card content goes here...</p></div>`
          }
        ],
        defaultVariant: "default"
      }
    ];
  };

  const updateDesignSystem = (updatedSystem) => {
    setDesignSystem(updatedSystem);
  };

  const addCustomComponent = (component) => {
    if (!designSystem) return;
    
    const updatedSystem = {
      ...designSystem,
      components: [...designSystem.components, component]
    };
    setDesignSystem(updatedSystem);
  };

  const exportToFigma = async (systemId) => {
    try {
      if (systemId && savedSystems.find(s => s.id === systemId)) {
        // Export saved system
        const response = await axios.post(`${API}/design-system/${systemId}/export/figma`);
        downloadJSON(response.data, `${response.data.name}_figma_export.json`);
      } else if (designSystem) {
        // Export current system
        const figmaExport = createFigmaExport(designSystem);
        downloadJSON(figmaExport, `${designSystem.name}_figma_export.json`);
      }
    } catch (error) {
      console.error("Error exporting to Figma:", error);
      // Fallback to local export
      if (designSystem) {
        const figmaExport = createFigmaExport(designSystem);
        downloadJSON(figmaExport, `${designSystem.name}_figma_export.json`);
      }
    }
  };

  const createFigmaExport = (system) => {
    return {
      name: system.name,
      version: "1.0.0",
      tokens: {
        colors: {
          primary: { value: system.colors.primary, type: "color" },
          secondary: { value: system.colors.secondary, type: "color" },
          accent: { value: system.colors.accent, type: "color" },
          ...Object.entries(system.colors.semantic).reduce((acc, [name, color]) => {
            acc[name] = { value: color, type: "color" };
            return acc;
          }, {})
        },
        typography: {
          fontFamily: Object.entries(system.typography.fontFamily).reduce((acc, [name, value]) => {
            acc[name] = { value: value, type: "fontFamily" };
            return acc;
          }, {}),
          fontSize: Object.entries(system.typography.fontSize).reduce((acc, [name, value]) => {
            acc[name] = { value: value, type: "fontSize" };
            return acc;
          }, {})
        }
      },
      components: system.components.map(comp => ({
        name: comp.name,
        category: comp.category,
        description: comp.description,
        variants: comp.variants.map(variant => ({
          name: variant.name,
          props: variant.props,
          css: variant.css
        }))
      }))
    };
  };

  const downloadJSON = (data, filename) => {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const ColorPalette = ({ colors }) => (
    <div className="color-palette">
      <h3 className="text-lg font-semibold mb-4">Color Palette</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="color-swatch">
          <div 
            className="w-full h-16 rounded-lg border cursor-pointer hover:scale-105 transition-transform" 
            style={{ backgroundColor: colors.primary }}
            onClick={() => navigator.clipboard.writeText(colors.primary)}
            title="Click to copy"
          ></div>
          <p className="text-sm mt-2 font-medium">Primary</p>
          <p className="text-xs text-gray-500">{colors.primary}</p>
        </div>
        <div className="color-swatch">
          <div 
            className="w-full h-16 rounded-lg border cursor-pointer hover:scale-105 transition-transform" 
            style={{ backgroundColor: colors.secondary }}
            onClick={() => navigator.clipboard.writeText(colors.secondary)}
            title="Click to copy"
          ></div>
          <p className="text-sm mt-2 font-medium">Secondary</p>
          <p className="text-xs text-gray-500">{colors.secondary}</p>
        </div>
        <div className="color-swatch">
          <div 
            className="w-full h-16 rounded-lg border cursor-pointer hover:scale-105 transition-transform" 
            style={{ backgroundColor: colors.accent }}
            onClick={() => navigator.clipboard.writeText(colors.accent)}
            title="Click to copy"
          ></div>
          <p className="text-sm mt-2 font-medium">Accent</p>
          <p className="text-xs text-gray-500">{colors.accent}</p>
        </div>
      </div>
      
      <h4 className="font-medium mb-2">Semantic Colors</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(colors.semantic).map(([name, color]) => (
          <div key={name} className="color-swatch">
            <div 
              className="w-full h-12 rounded-lg border cursor-pointer hover:scale-105 transition-transform" 
              style={{ backgroundColor: color }}
              onClick={() => navigator.clipboard.writeText(color)}
              title="Click to copy"
            ></div>
            <p className="text-sm mt-2 capitalize font-medium">{name}</p>
            <p className="text-xs text-gray-500">{color}</p>
          </div>
        ))}
      </div>
      
      <h4 className="font-medium mb-2">Neutral Colors</h4>
      <div className="flex flex-wrap gap-2">
        {colors.neutral.map((color, index) => (
          <div key={index} className="color-swatch">
            <div 
              className="w-12 h-12 rounded-lg border cursor-pointer hover:scale-105 transition-transform" 
              style={{ backgroundColor: color }}
              onClick={() => navigator.clipboard.writeText(color)}
              title="Click to copy"
            ></div>
            <p className="text-xs mt-1">{color}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const TypographyScale = ({ typography }) => (
    <div className="typography-scale">
      <h3 className="text-lg font-semibold mb-4">Typography</h3>
      
      <div className="mb-6">
        <h4 className="font-medium mb-3">Font Families</h4>
        {Object.entries(typography.fontFamily).map(([name, font]) => (
          <div key={name} className="mb-2">
            <span className="text-sm text-gray-600 capitalize">{name}: </span>
            <span style={{ fontFamily: font }} className="cursor-pointer" onClick={() => navigator.clipboard.writeText(font)}>{font}</span>
          </div>
        ))}
      </div>
      
      <div className="mb-6">
        <h4 className="font-medium mb-3">Font Sizes</h4>
        <div className="space-y-2">
          {Object.entries(typography.fontSize).map(([name, size]) => (
            <div key={name} className="flex items-center gap-4">
              <span className="text-sm text-gray-600 w-12">{name}:</span>
              <span 
                style={{ fontSize: size }} 
                className="cursor-pointer hover:bg-blue-50 px-2 py-1 rounded"
                onClick={() => navigator.clipboard.writeText(size)}
              >
                Sample Text ({size})
              </span>
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <h4 className="font-medium mb-3">Font Weights</h4>
        {Object.entries(typography.fontWeight).map(([name, weight]) => (
          <div key={name} className="mb-2">
            <span className="text-sm text-gray-600 capitalize">{name}: </span>
            <span 
              style={{ fontWeight: weight }} 
              className="cursor-pointer hover:bg-blue-50 px-2 py-1 rounded"
              onClick={() => navigator.clipboard.writeText(weight)}
            >
              Sample Text ({weight})
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const ComponentPreview = ({ component }) => (
    <div className="component-preview">
      <h3 className="text-lg font-semibold mb-4">{component.name}</h3>
      <p className="text-gray-600 mb-4">{component.description}</p>
      
      <div className="variants-grid">
        <h4 className="font-medium mb-3">Variants</h4>
        <div className="grid gap-4">
          {component.variants.map((variant, index) => (
            <div key={index} className="variant-item p-4 border rounded-lg hover:shadow-md transition-shadow">
              <h5 className="font-medium mb-2 capitalize">{variant.name}</h5>
              <div 
                className="preview-container mb-3"
                dangerouslySetInnerHTML={{ __html: variant.preview }}
              />
              <details className="text-sm">
                <summary className="cursor-pointer text-blue-600 hover:text-blue-800">
                  View CSS
                </summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                  {variant.css}
                </pre>
              </details>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ComponentLibrary = ({ components }) => (
    <div className="component-library">
      <h3 className="text-lg font-semibold mb-4">Component Library</h3>
      <div className="grid md:grid-cols-4 gap-4">
        {components.map((component) => (
          <button
            key={component.id}
            onClick={() => setSelectedComponent(component)}
            className={`p-4 border rounded-lg text-left hover:border-blue-500 transition-colors ${
              selectedComponent?.id === component.id ? 'border-blue-500 bg-blue-50' : ''
            }`}
          >
            <h4 className="font-medium">{component.name}</h4>
            <p className="text-sm text-gray-600 mt-1">{component.category}</p>
            <div className="mt-2 text-xs">
              {component.variants.length} variants
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const styles = ['modern', 'minimal', 'vibrant', 'professional', 'playful'];
  const industries = ['general', 'tech', 'healthcare', 'finance', 'ecommerce', 'education', 'creative'];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            🎨 AI Design System Generator
          </h1>
          <p className="text-gray-600 mt-1">
            Generate comprehensive design systems with AI-powered prompts or custom settings - works offline!
          </p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab("generator")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "generator"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Generator
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "preview"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
              disabled={!designSystem}
            >
              Preview & Customize
            </button>
            <button
              onClick={() => setActiveTab("export")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "export"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
              disabled={!designSystem}
            >
              Export
            </button>
            <button
              onClick={() => setActiveTab("library")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "library"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Saved Systems
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === "generator" && (
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* AI Generation */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">🤖 AI Generation</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      System Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      placeholder="e.g., SaaS Dashboard Design System"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Design Prompt
                    </label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe your design system... e.g., 'Create a modern blue fintech design system with clean typography and professional components'"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-md">
                    <h3 className="font-medium text-blue-900 mb-2">Example Prompts:</h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• "Modern purple e-commerce platform with vibrant accents"</li>
                      <li>• "Minimal healthcare dashboard with green success colors"</li>
                      <li>• "Professional corporate design system in navy blue"</li>
                      <li>• "Playful startup design with orange and modern typography"</li>
                    </ul>
                  </div>
                  
                  <button
                    onClick={() => {
                      setIsCustomizing(false);
                      generateDesignSystem();
                    }}
                    disabled={loading || !prompt.trim()}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {loading ? "Generating..." : "Generate with AI"}
                  </button>
                </div>
              </div>

              {/* Custom Generation */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">🎯 Custom Generation</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Industry/Domain
                    </label>
                    <select
                      value={selectedIndustry}
                      onChange={(e) => setSelectedIndustry(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {industries.map(industry => (
                        <option key={industry} value={industry} className="capitalize">
                          {industry === 'ecommerce' ? 'E-commerce' : industry.charAt(0).toUpperCase() + industry.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Style
                    </label>
                    <select
                      value={selectedStyle}
                      onChange={(e) => setSelectedStyle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {styles.map(style => (
                        <option key={style} value={style} className="capitalize">
                          {style.charAt(0).toUpperCase() + style.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Colors
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Primary</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customColors.primary}
                            onChange={(e) => setCustomColors({...customColors, primary: e.target.value})}
                            className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={customColors.primary}
                            onChange={(e) => setCustomColors({...customColors, primary: e.target.value})}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Secondary</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customColors.secondary}
                            onChange={(e) => setCustomColors({...customColors, secondary: e.target.value})}
                            className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={customColors.secondary}
                            onChange={(e) => setCustomColors({...customColors, secondary: e.target.value})}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Accent</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customColors.accent}
                            onChange={(e) => setCustomColors({...customColors, accent: e.target.value})}
                            className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={customColors.accent}
                            onChange={(e) => setCustomColors({...customColors, accent: e.target.value})}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      setIsCustomizing(true);
                      generateDesignSystem();
                    }}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {loading ? "Generating..." : "Generate Custom System"}
                  </button>

                  <button
                    onClick={generateLocalDesignSystem}
                    disabled={loading}
                    className="w-full bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    Generate Offline (No Backend)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "preview" && designSystem && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">{designSystem.name}</h2>
                <p className="text-gray-600">{designSystem.description}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setActiveTab("export")}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium"
                >
                  Export Options
                </button>
                <button
                  onClick={() => exportToFigma(designSystem.id)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
                >
                  Quick Export to Figma
                </button>
              </div>
            </div>
            
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {selectedComponent && <ComponentPreview component={selectedComponent} />}
                
                <LivePreview designSystem={designSystem} selectedComponent={selectedComponent} />
                
                <ComponentBuilder designSystem={designSystem} onAddComponent={addCustomComponent} />
              </div>
              
              <div className="space-y-8">
                <div className="bg-white rounded-lg shadow p-6">
                  <ColorPalette colors={designSystem.colors} />
                </div>
                
                <div className="bg-white rounded-lg shadow p-6">
                  <TypographyScale typography={designSystem.typography} />
                </div>

                <TokenEditor designSystem={designSystem} onUpdate={updateDesignSystem} />

                <ThemeGenerator designSystem={designSystem} onUpdateTheme={updateDesignSystem} />
              </div>
            </div>
            
            <div className="mt-8 bg-white rounded-lg shadow p-6">
              <ComponentLibrary components={designSystem.components} />
            </div>
          </div>
        )}

        {activeTab === "export" && designSystem && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">📦 Export Options</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold mb-4">Export Format</h3>
                  <div className="space-y-3">
                    {['css', 'tailwind', 'json'].map(format => (
                      <label key={format} className="flex items-center">
                        <input
                          type="radio"
                          name="exportFormat"
                          value={format}
                          checked={exportFormat === format}
                          onChange={(e) => setExportFormat(e.target.value)}
                          className="mr-3"
                        />
                        <span className="capitalize font-medium">{format === 'css' ? 'CSS Variables' : format === 'tailwind' ? 'Tailwind Config' : 'Design Tokens JSON'}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => exportToFigma(designSystem.id)}
                      className="w-full bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 font-medium"
                    >
                      🎨 Export to Figma
                    </button>
                    <button
                      onClick={() => {
                        const dataStr = JSON.stringify(designSystem, null, 2);
                        navigator.clipboard.writeText(dataStr);
                        alert('Design system copied to clipboard!');
                      }}
                      className="w-full bg-gray-600 text-white py-3 px-4 rounded-md hover:bg-gray-700 font-medium"
                    >
                      📋 Copy to Clipboard
                    </button>
                  </div>
                </div>
              </div>
              
              <div>
                <CodeGenerator designSystem={designSystem} format={exportFormat} />
              </div>
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div>
            <h2 className="text-2xl font-bold mb-6">📚 Saved Design Systems</h2>
            
            {savedSystems.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎨</div>
                <p className="text-gray-500 text-lg mb-4">No saved design systems yet.</p>
                <button
                  onClick={() => setActiveTab("generator")}
                  className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium"
                >
                  Create your first design system →
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedSystems.map((system) => (
                  <div key={system.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <h3 className="font-semibold text-lg mb-2">{system.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {system.description}
                    </p>
                    
                    <div className="flex gap-2 mb-4">
                      <div
                        className="w-8 h-8 rounded border shadow-sm cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: system.colors.primary }}
                        title={system.colors.primary}
                      ></div>
                      <div
                        className="w-8 h-8 rounded border shadow-sm cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: system.colors.secondary }}
                        title={system.colors.secondary}
                      ></div>
                      <div
                        className="w-8 h-8 rounded border shadow-sm cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: system.colors.accent }}
                        title={system.colors.accent}
                      ></div>
                    </div>
                    
                    <div className="text-xs text-gray-500 mb-4">
                      {system.components.length} components • Created {new Date(system.createdAt).toLocaleDateString()}
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setDesignSystem(system);
                          setSelectedComponent(system.components[0]);
                          setActiveTab("preview");
                        }}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
                      >
                        View
                      </button>
                      <button
                        onClick={() => exportToFigma(system.id)}
                        className="flex-1 bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700"
                      >
                        Export
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <DesignSystemGenerator />
    </div>
  );
}

export default App;