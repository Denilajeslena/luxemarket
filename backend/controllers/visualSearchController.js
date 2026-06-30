const Product = require('../models/Product');
const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

const analyzeImageAndSearch = async (req, res, next) => {
  try {
    const { imagePath } = req.body;

    if (!imagePath) {
      res.status(400);
      throw new Error('Image path is required');
    }

    // Verify API key exists
    if (!process.env.GEMINI_API_KEY) {
      res.status(500);
      throw new Error('GEMINI_API_KEY is not configured');
    }

    // Strip leading slash to prevent path.join from treating it as root
    const normalizedPath = imagePath.replace(/^\//, '');
    const fullPath = path.join(__dirname, '..', normalizedPath);
    
    if (!fs.existsSync(fullPath)) {
      res.status(404);
      throw new Error('Image file not found on server');
    }

    // Initialize Gemini API
    console.log('[Visual Search] Initializing SDK');
    console.log('[Visual Search] API Key exists:', !!process.env.GEMINI_API_KEY);
    console.log('[Visual Search] API Key length:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);
    const allGoogleKeys = Object.keys(process.env).filter(k => k.toLowerCase().includes('google') || k.toLowerCase().includes('auth') || k.toLowerCase().includes('gemini'));
    console.log('[Visual Search] Google/Auth env vars:', allGoogleKeys);
    
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // Read image and encode as base64
    const imageBase64 = fs.readFileSync(fullPath).toString('base64');
    const mimeType = imagePath.endsWith('.png') ? 'image/png' : 
                     imagePath.endsWith('.webp') ? 'image/webp' : 'image/jpeg';

    // Call Gemini to analyze the image
    const prompt = `You are an AI visual assistant for an e-commerce marketplace. 
Analyze the provided product image and extract the following attributes in JSON format.
Only return valid JSON, no markdown formatting.
{
  "productType": "Type of product (e.g. Tote Bag, Necklace, Sofa)",
  "category": "Broad category (e.g. Bags, Jewelry, Furniture)",
  "dominantColor": "Main color",
  "material": "Estimated material (e.g. Leather, Gold, Wood)",
  "style": "Overall style (e.g. Minimalist, Vintage, Modern)",
  "tags": ["tag1", "tag2", "tag3"]
}`;

    console.log('[Visual Search] Starting Gemini request');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        prompt,
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType,
          }
        }
      ],
      config: {
          responseMimeType: 'application/json',
      }
    });
    console.log('[Visual Search] Gemini request successful');

    let aiData;
    try {
      const textResponse = response.text;
      // Strip out markdown code blocks if any (though we requested JSON mimeType)
      const cleaned = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      aiData = JSON.parse(cleaned);
    } catch (parseError) {
      console.error('[Visual Search] Failed to parse Gemini response:', parseError);
      res.status(500);
      throw new Error('Failed to parse AI response');
    }

    // Construct the search query
    // 1. Exact match attempt using $or on name, category, tags/description
    const searchTerms = [
      aiData.productType, 
      aiData.category, 
      aiData.dominantColor, 
      aiData.material, 
      aiData.style, 
      ...(aiData.tags || [])
    ].filter(Boolean);

    let query = {
      $or: searchTerms.map(term => ({
        $or: [
          { name: { $regex: term, $options: 'i' } },
          { description: { $regex: term, $options: 'i' } },
          { category: { $regex: term, $options: 'i' } }
        ]
      }))
    };

    let products = await Product.find(query).populate('vendor', 'name');

    // 2. Fallback if few or no exact matches
    if (products.length < 3) {
      // Broader fallback search using just Category or Product Type
      const fallbackTerms = [aiData.category, aiData.productType].filter(Boolean);
      if (fallbackTerms.length > 0) {
        const fallbackQuery = {
          $or: fallbackTerms.map(term => ({
            $or: [
              { name: { $regex: term, $options: 'i' } },
              { category: { $regex: term, $options: 'i' } }
            ]
          }))
        };
        const fallbackProducts = await Product.find(fallbackQuery).populate('vendor', 'name');
        
        // Merge without duplicates
        const existingIds = new Set(products.map(p => p._id.toString()));
        for (const p of fallbackProducts) {
          if (!existingIds.has(p._id.toString())) {
            products.push(p);
            existingIds.add(p._id.toString());
          }
        }
      }
    }

    res.json({
      aiAnalysis: aiData,
      products: products
    });

  } catch (error) {
    console.error('[Visual Search] Error in request:', error.message || error);
    next(error);
  }
};

module.exports = {
  analyzeImageAndSearch
};
