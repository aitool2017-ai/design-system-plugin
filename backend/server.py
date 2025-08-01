from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime
import colorsys
import json
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Design System Models
class ColorPalette(BaseModel):
    primary: str
    secondary: str
    accent: str
    neutral: List[str]
    semantic: Dict[str, str]  # success, warning, error, info

class TypographyScale(BaseModel):
    fontFamily: Dict[str, str]  # heading, body, mono
    fontSize: Dict[str, str]    # xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 6xl
    fontWeight: Dict[str, str]  # light, normal, medium, semibold, bold
    lineHeight: Dict[str, str]  # tight, normal, relaxed

class SpacingScale(BaseModel):
    spacing: Dict[str, str]  # 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64
    borderRadius: Dict[str, str]  # none, sm, base, md, lg, xl, 2xl, full

class ComponentVariant(BaseModel):
    name: str
    props: Dict[str, Any]
    css: str
    preview: str

class Component(BaseModel):
    id: str
    name: str
    category: str
    description: str
    variants: List[ComponentVariant]
    defaultVariant: str

class DesignSystem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    colors: ColorPalette
    typography: TypographyScale
    spacing: SpacingScale
    components: List[Component]
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class DesignSystemRequest(BaseModel):
    prompt: str
    name: Optional[str] = None
    style: Optional[str] = "modern"  # modern, minimal, vibrant, professional
    customColors: Optional[Dict[str, str]] = None
    industry: Optional[str] = "general"

# Color generation utilities
def hex_to_hsl(hex_color):
    """Convert hex color to HSL"""
    hex_color = hex_color.lstrip('#')
    r, g, b = tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))
    r, g, b = r/255.0, g/255.0, b/255.0
    return colorsys.rgb_to_hls(r, g, b)

def hsl_to_hex(h, l, s):
    """Convert HLS to hex color"""
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return "#{:02x}{:02x}{:02x}".format(int(r*255), int(g*255), int(b*255))

def generate_color_palette(base_color, style="modern", custom_colors=None):
    """Generate a complete color palette from a base color"""
    if custom_colors:
        # Use custom colors if provided
        primary = custom_colors.get('primary', base_color)
        secondary = custom_colors.get('secondary', base_color)
        accent = custom_colors.get('accent', base_color)
    else:
        # Generate from base color
        h, l, s = hex_to_hsl(base_color)
        primary = base_color
        secondary = hsl_to_hex((h + 0.3) % 1.0, l, s * 0.8)
        accent = hsl_to_hex((h + 0.5) % 1.0, l * 1.1, s)
    
    palette = ColorPalette(
        primary=primary,
        secondary=secondary,
        accent=accent,
        neutral=[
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
        ],
        semantic={
            "success": "#10b981",
            "warning": "#f59e0b", 
            "error": "#ef4444",
            "info": "#3b82f6"
        }
    )
    
    return palette

def generate_typography_scale(style="modern"):
    """Generate typography scale based on style"""
    if style == "modern":
        return TypographyScale(
            fontFamily={
                "heading": "'Inter', system-ui, sans-serif",
                "body": "'Inter', system-ui, sans-serif", 
                "mono": "'JetBrains Mono', monospace"
            },
            fontSize={
                "xs": "0.75rem",
                "sm": "0.875rem",
                "base": "1rem",
                "lg": "1.125rem",
                "xl": "1.25rem",
                "2xl": "1.5rem",
                "3xl": "1.875rem",
                "4xl": "2.25rem",
                "5xl": "3rem",
                "6xl": "3.75rem"
            },
            fontWeight={
                "light": "300",
                "normal": "400",
                "medium": "500",
                "semibold": "600",
                "bold": "700"
            },
            lineHeight={
                "tight": "1.25",
                "normal": "1.5",
                "relaxed": "1.75"
            }
        )
    else:
        return TypographyScale(
            fontFamily={
                "heading": "'Poppins', system-ui, sans-serif",
                "body": "'Open Sans', system-ui, sans-serif",
                "mono": "'Source Code Pro', monospace"
            },
            fontSize={
                "xs": "0.75rem",
                "sm": "0.875rem", 
                "base": "1rem",
                "lg": "1.125rem",
                "xl": "1.25rem",
                "2xl": "1.5rem",
                "3xl": "1.875rem",
                "4xl": "2.25rem",
                "5xl": "3rem",
                "6xl": "3.75rem"
            },
            fontWeight={
                "light": "300",
                "normal": "400",
                "medium": "500",
                "semibold": "600", 
                "bold": "700"
            },
            lineHeight={
                "tight": "1.25",
                "normal": "1.5",
                "relaxed": "1.75"
            }
        )

def generate_spacing_scale(style="modern"):
    """Generate spacing and border radius scale"""
    return SpacingScale(
        spacing={
            "0": "0px",
            "1": "0.25rem",
            "2": "0.5rem", 
            "3": "0.75rem",
            "4": "1rem",
            "5": "1.25rem",
            "6": "1.5rem",
            "8": "2rem",
            "10": "2.5rem",
            "12": "3rem",
            "16": "4rem",
            "20": "5rem",
            "24": "6rem",
            "32": "8rem",
            "40": "10rem",
            "48": "12rem",
            "56": "14rem",
            "64": "16rem"
        },
        borderRadius={
            "none": "0px",
            "sm": "0.125rem",
            "base": "0.25rem", 
            "md": "0.375rem",
            "lg": "0.5rem",
            "xl": "0.75rem",
            "2xl": "1rem",
            "full": "9999px"
        }
    )

def generate_components(colors: ColorPalette, typography: TypographyScale, spacing: SpacingScale):
    """Generate component library"""
    components = []
    
    # Button Component
    button_variants = [
        ComponentVariant(
            name="primary",
            props={"variant": "primary", "size": "md"},
            css=f"""
                background-color: {colors.primary};
                color: white;
                font-family: {typography.fontFamily['body']};
                font-size: {typography.fontSize['base']};
                font-weight: {typography.fontWeight['medium']};
                padding: {spacing.spacing['3']} {spacing.spacing['6']};
                border-radius: {spacing.borderRadius['md']};
                border: none;
                cursor: pointer;
                transition: all 0.2s;
            """,
            preview=f"<button style='background-color: {colors.primary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer;'>Primary Button</button>"
        ),
        ComponentVariant(
            name="secondary", 
            props={"variant": "secondary", "size": "md"},
            css=f"""
                background-color: {colors.secondary};
                color: white;
                font-family: {typography.fontFamily['body']};
                font-size: {typography.fontSize['base']};
                font-weight: {typography.fontWeight['medium']};
                padding: {spacing.spacing['3']} {spacing.spacing['6']};
                border-radius: {spacing.borderRadius['md']};
                border: none;
                cursor: pointer;
                transition: all 0.2s;
            """,
            preview=f"<button style='background-color: {colors.secondary}; color: white; padding: 12px 24px; border-radius: 6px; border: none; font-weight: 500; cursor: pointer;'>Secondary Button</button>"
        ),
        ComponentVariant(
            name="outline",
            props={"variant": "outline", "size": "md"},
            css=f"""
                background-color: transparent;
                color: {colors.primary};
                font-family: {typography.fontFamily['body']};
                font-size: {typography.fontSize['base']};
                font-weight: {typography.fontWeight['medium']};
                padding: {spacing.spacing['3']} {spacing.spacing['6']};
                border-radius: {spacing.borderRadius['md']};
                border: 2px solid {colors.primary};
                cursor: pointer;
                transition: all 0.2s;
            """,
            preview=f"<button style='background-color: transparent; color: {colors.primary}; padding: 12px 24px; border-radius: 6px; border: 2px solid {colors.primary}; font-weight: 500; cursor: pointer;'>Outline Button</button>"
        )
    ]
    
    components.append(Component(
        id=str(uuid.uuid4()),
        name="Button",
        category="Forms",
        description="Interactive button component with multiple variants",
        variants=button_variants,
        defaultVariant="primary"
    ))
    
    # Input Component  
    input_variants = [
        ComponentVariant(
            name="default",
            props={"type": "text", "size": "md"},
            css=f"""
                font-family: {typography.fontFamily['body']};
                font-size: {typography.fontSize['base']};
                padding: {spacing.spacing['3']};
                border-radius: {spacing.borderRadius['md']};
                border: 1px solid {colors.neutral[3]};
                background-color: white;
                width: 100%;
                transition: all 0.2s;
            """,
            preview=f"<input type='text' placeholder='Enter text...' style='padding: 12px; border-radius: 6px; border: 1px solid {colors.neutral[3]}; width: 200px; font-size: 16px;'>"
        ),
        ComponentVariant(
            name="error",
            props={"type": "text", "state": "error"},
            css=f"""
                font-family: {typography.fontFamily['body']};
                font-size: {typography.fontSize['base']};
                padding: {spacing.spacing['3']};
                border-radius: {spacing.borderRadius['md']};
                border: 1px solid {colors.semantic['error']};
                background-color: white;
                width: 100%;
                transition: all 0.2s;
            """,
            preview=f"<input type='text' placeholder='Error state...' style='padding: 12px; border-radius: 6px; border: 1px solid {colors.semantic['error']}; width: 200px; font-size: 16px;'>"
        )
    ]
    
    components.append(Component(
        id=str(uuid.uuid4()),
        name="Input",
        category="Forms", 
        description="Text input field with validation states",
        variants=input_variants,
        defaultVariant="default"
    ))
    
    # Card Component
    card_variants = [
        ComponentVariant(
            name="default",
            props={"elevation": "md"},
            css=f"""
                background-color: white;
                border-radius: {spacing.borderRadius['lg']};
                padding: {spacing.spacing['6']};
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                border: 1px solid {colors.neutral[2]};
            """,
            preview=f"<div style='background-color: white; border-radius: 8px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid {colors.neutral[2]}; width: 300px;'><h3 style='margin: 0 0 12px 0; color: {colors.neutral[9]};'>Card Title</h3><p style='margin: 0; color: {colors.neutral[6]};'>Card content goes here...</p></div>"
        )
    ]
    
    components.append(Component(
        id=str(uuid.uuid4()),
        name="Card",
        category="Layout",
        description="Container component for grouping content",
        variants=card_variants,
        defaultVariant="default"
    ))
    
    return components

def parse_design_prompt(prompt: str, industry="general"):
    """Parse natural language prompt to extract design preferences"""
    prompt = prompt.lower()
    
    # Enhanced color keywords based on industry
    industry_colors = {
        'tech': '#3b82f6',
        'healthcare': '#10b981', 
        'finance': '#1e40af',
        'ecommerce': '#ec4899',
        'education': '#f59e0b',
        'creative': '#8b5cf6'
    }
    
    # Extract colors mentioned
    color_keywords = {
        'blue': '#3b82f6',
        'red': '#ef4444', 
        'green': '#10b981',
        'purple': '#8b5cf6',
        'pink': '#ec4899',
        'orange': '#f97316',
        'yellow': '#eab308',
        'teal': '#14b8a6',
        'indigo': '#6366f1',
        'gray': '#6b7280',
        'black': '#000000',
        'navy': '#1e40af',
        'emerald': '#059669',
        'cyan': '#06b6d4',
        'rose': '#f43f5e',
        'violet': '#7c3aed'
    }
    
    # Extract style preferences
    style_keywords = {
        'modern': 'modern',
        'minimal': 'minimal',
        'vibrant': 'vibrant', 
        'professional': 'professional',
        'playful': 'vibrant',
        'corporate': 'professional',
        'startup': 'modern',
        'clean': 'minimal',
        'bold': 'vibrant',
        'elegant': 'professional'
    }
    
    # Find colors in prompt
    base_color = industry_colors.get(industry, '#3b82f6')  # default based on industry
    for color, hex_val in color_keywords.items():
        if color in prompt:
            base_color = hex_val
            break
    
    # Find style in prompt
    style = 'modern'  # default
    for style_word, style_val in style_keywords.items():
        if style_word in prompt:
            style = style_val
            break
    
    return base_color, style

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Design System Generator API"}

@api_router.post("/design-system/generate", response_model=DesignSystem)
async def generate_design_system(request: DesignSystemRequest):
    """Generate a complete design system from a natural language prompt"""
    try:
        # Parse the prompt
        base_color, style = parse_design_prompt(request.prompt, request.industry or "general")
        
        # Override with custom colors if provided
        if request.customColors:
            custom_colors = request.customColors
        else:
            custom_colors = None
        
        # Generate design system components
        colors = generate_color_palette(base_color, style, custom_colors)
        typography = generate_typography_scale(style)
        spacing = generate_spacing_scale(style)
        components = generate_components(colors, typography, spacing)
        
        # Create design system
        design_system = DesignSystem(
            name=request.name or f"Generated {request.industry or 'Design'} System",
            description=f"Design system generated from: '{request.prompt}' with {style} style for {request.industry or 'general'} industry",
            colors=colors,
            typography=typography,
            spacing=spacing,
            components=components
        )
        
        # Save to database
        await db.design_systems.insert_one(design_system.dict())
        
        return design_system
        
    except Exception as e:
        logging.error(f"Error generating design system: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error generating design system: {str(e)}")

@api_router.get("/design-systems", response_model=List[DesignSystem])
async def get_design_systems():
    """Get all saved design systems"""
    try:
        systems = await db.design_systems.find().to_list(100)
        return [DesignSystem(**system) for system in systems]
    except Exception as e:
        logging.error(f"Error fetching design systems: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching design systems: {str(e)}")

@api_router.get("/design-systems/{system_id}", response_model=DesignSystem)
async def get_design_system(system_id: str):
    """Get a specific design system by ID"""
    try:
        system = await db.design_systems.find_one({"id": system_id})
        if not system:
            raise HTTPException(status_code=404, detail="Design system not found")
        return DesignSystem(**system)
    except Exception as e:
        logging.error(f"Error fetching design system: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching design system: {str(e)}")

@api_router.put("/design-systems/{system_id}", response_model=DesignSystem)
async def update_design_system(system_id: str, design_system: DesignSystem):
    """Update a design system"""
    try:
        design_system.updatedAt = datetime.utcnow()
        result = await db.design_systems.replace_one(
            {"id": system_id}, 
            design_system.dict()
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Design system not found")
        return design_system
    except Exception as e:
        logging.error(f"Error updating design system: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating design system: {str(e)}")

@api_router.delete("/design-systems/{system_id}")
async def delete_design_system(system_id: str):
    """Delete a design system"""
    try:
        result = await db.design_systems.delete_one({"id": system_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Design system not found")
        return {"message": "Design system deleted successfully"}
    except Exception as e:
        logging.error(f"Error deleting design system: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting design system: {str(e)}")

@api_router.post("/design-system/{system_id}/export/figma")
async def export_to_figma(system_id: str):
    """Export design system to Figma-compatible format"""
    try:
        system = await db.design_systems.find_one({"id": system_id})
        if not system:
            raise HTTPException(status_code=404, detail="Design system not found")
        
        design_system = DesignSystem(**system)
        
        # Create Figma-compatible export
        figma_export = {
            "name": design_system.name,
            "version": "1.0.0",
            "tokens": {
                "colors": {
                    "primary": {"value": design_system.colors.primary, "type": "color"},
                    "secondary": {"value": design_system.colors.secondary, "type": "color"},
                    "accent": {"value": design_system.colors.accent, "type": "color"},
                    **{f"neutral-{i}": {"value": color, "type": "color"} for i, color in enumerate(design_system.colors.neutral)},
                    **{name: {"value": color, "type": "color"} for name, color in design_system.colors.semantic.items()}
                },
                "typography": {
                    "fontFamily": {name: {"value": value, "type": "fontFamily"} for name, value in design_system.typography.fontFamily.items()},
                    "fontSize": {name: {"value": value, "type": "fontSize"} for name, value in design_system.typography.fontSize.items()},
                    "fontWeight": {name: {"value": value, "type": "fontWeight"} for name, value in design_system.typography.fontWeight.items()},
                    "lineHeight": {name: {"value": value, "type": "lineHeight"} for name, value in design_system.typography.lineHeight.items()}
                },
                "spacing": {
                    "space": {name: {"value": value, "type": "spacing"} for name, value in design_system.spacing.spacing.items()},
                    "borderRadius": {name: {"value": value, "type": "borderRadius"} for name, value in design_system.spacing.borderRadius.items()}
                }
            },
            "components": [
                {
                    "name": comp.name,
                    "category": comp.category,
                    "description": comp.description,
                    "variants": [{"name": var.name, "props": var.props, "css": var.css} for var in comp.variants]
                }
                for comp in design_system.components
            ]
        }
        
        return figma_export
        
    except Exception as e:
        logging.error(f"Error exporting to Figma: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error exporting to Figma: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()