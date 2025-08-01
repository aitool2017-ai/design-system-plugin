import React, { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";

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

  const generateDesignSystem = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    try {
      const response = await axios.post(`${API}/design-system/generate`, {
        prompt: prompt,
        name: systemName || `Generated from: ${prompt.substring(0, 30)}...`,
        style: "modern"
      });
      
      setDesignSystem(response.data);
      setSelectedComponent(response.data.components[0]);
      setActiveTab("preview");
      await fetchSavedSystems();
    } catch (error) {
      console.error("Error generating design system:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportToFigma = async (systemId) => {
    try {
      const response = await axios.post(`${API}/design-system/${systemId}/export/figma`);
      
      // Create downloadable JSON file
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${response.data.name}_figma_export.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting to Figma:", error);
    }
  };

  const ColorPalette = ({ colors }) => (
    <div className="color-palette">
      <h3 className="text-lg font-semibold mb-4">Color Palette</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="color-swatch">
          <div 
            className="w-full h-16 rounded-lg border" 
            style={{ backgroundColor: colors.primary }}
          ></div>
          <p className="text-sm mt-2 font-medium">Primary</p>
          <p className="text-xs text-gray-500">{colors.primary}</p>
        </div>
        <div className="color-swatch">
          <div 
            className="w-full h-16 rounded-lg border" 
            style={{ backgroundColor: colors.secondary }}
          ></div>
          <p className="text-sm mt-2 font-medium">Secondary</p>
          <p className="text-xs text-gray-500">{colors.secondary}</p>
        </div>
        <div className="color-swatch">
          <div 
            className="w-full h-16 rounded-lg border" 
            style={{ backgroundColor: colors.accent }}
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
              className="w-full h-12 rounded-lg border" 
              style={{ backgroundColor: color }}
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
              className="w-12 h-12 rounded-lg border" 
              style={{ backgroundColor: color }}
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
            <span style={{ fontFamily: font }}>{font}</span>
          </div>
        ))}
      </div>
      
      <div className="mb-6">
        <h4 className="font-medium mb-3">Font Sizes</h4>
        <div className="space-y-2">
          {Object.entries(typography.fontSize).map(([name, size]) => (
            <div key={name} className="flex items-center gap-4">
              <span className="text-sm text-gray-600 w-12">{name}:</span>
              <span style={{ fontSize: size }}>Sample Text ({size})</span>
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <h4 className="font-medium mb-3">Font Weights</h4>
        {Object.entries(typography.fontWeight).map(([name, weight]) => (
          <div key={name} className="mb-2">
            <span className="text-sm text-gray-600 capitalize">{name}: </span>
            <span style={{ fontWeight: weight }}>Sample Text ({weight})</span>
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
            <div key={index} className="variant-item p-4 border rounded-lg">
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            🎨 AI Design System Generator
          </h1>
          <p className="text-gray-600 mt-1">
            Generate comprehensive design systems from natural language prompts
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
              Preview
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
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Generate Design System</h2>
              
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
                    rows={4}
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
                  onClick={generateDesignSystem}
                  disabled={loading || !prompt.trim()}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? "Generating..." : "Generate Design System"}
                </button>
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
              <button
                onClick={() => exportToFigma(designSystem.id)}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium"
              >
                Export to Figma
              </button>
            </div>
            
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                {selectedComponent && <ComponentPreview component={selectedComponent} />}
              </div>
              
              <div className="space-y-8">
                <div className="bg-white rounded-lg shadow p-6">
                  <ColorPalette colors={designSystem.colors} />
                </div>
                
                <div className="bg-white rounded-lg shadow p-6">
                  <TypographyScale typography={designSystem.typography} />
                </div>
              </div>
            </div>
            
            <div className="mt-8 bg-white rounded-lg shadow p-6">
              <ComponentLibrary components={designSystem.components} />
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Saved Design Systems</h2>
            
            {savedSystems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No saved design systems yet.</p>
                <button
                  onClick={() => setActiveTab("generator")}
                  className="mt-4 text-blue-600 hover:text-blue-800"
                >
                  Create your first design system →
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedSystems.map((system) => (
                  <div key={system.id} className="bg-white rounded-lg shadow p-6">
                    <h3 className="font-semibold text-lg mb-2">{system.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {system.description}
                    </p>
                    
                    <div className="flex gap-2 mb-4">
                      <div
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: system.colors.primary }}
                      ></div>
                      <div
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: system.colors.secondary }}
                      ></div>
                      <div
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: system.colors.accent }}
                      ></div>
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