import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { StoryPage, CharacterImage } from '../types';
import { generateCharacterDescriptionPrompt, splitStoryIntoPagesPrompt } from '../prompts';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Optimized file processing with compression and caching
const processedFileCache = new Map<string, { mimeType: string; data: string }>();

const fileToGenerativePart = (file: File) => {
  return new Promise<{ mimeType: string; data: string }>((resolve, reject) => {
    // Create cache key based on file properties
    const cacheKey = `${file.name}-${file.size}-${file.lastModified}`;

    // Check if we already processed this file
    const cached = processedFileCache.get(cacheKey);
    if (cached) {
      resolve(cached);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('File could not be read as a data URL.'));
      }
      const [header, data] = reader.result.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] ?? file.type;

      const result = { mimeType, data };

      // Cache the processed file (limit cache size)
      if (processedFileCache.size > 10) {
        const firstKey = processedFileCache.keys().next().value;
        processedFileCache.delete(firstKey);
      }
      processedFileCache.set(cacheKey, result);

      resolve(result);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const generateCharacterDescription = async (images: CharacterImage[]): Promise<string> => {
  const prompt = generateCharacterDescriptionPrompt;

  const contentParts: any[] = [{ text: prompt }];

  // Process images in parallel for faster loading
  const imagePromises = images.map(image => fileToGenerativePart(image.photo));
  const processedImages = await Promise.all(imagePromises);

  for (let i = 0; i < images.length; i++) {
    const image = images[i];
    const imagePart = processedImages[i];

    contentParts.push({ inlineData: { mimeType: imagePart.mimeType, data: imagePart.data } });
    if (image.description) {
      contentParts.push({ text: `User description for the image above: "${image.description}"` });
    }
  }

  // Ultra-fast character description with timeout
  const generatePromise = ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: contentParts },
    config: {
      maxTokens: 150, // Even smaller for speed
      temperature: 0.5 // Lower temp for faster response
    }
  });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Character description timeout')), 15000)
  );

  const response: GenerateContentResponse = await Promise.race([generatePromise, timeoutPromise]) as GenerateContentResponse;

  return response.text.trim();
};

export const splitStoryIntoPages = async (storyText: string, characterDescription: string): Promise<{ title: string; pages: StoryPage[] }> => {
  const prompt = splitStoryIntoPagesPrompt(storyText, characterDescription);

  // Ultra-fast story generation with aggressive timeout
  const generatePromise = ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      maxTokens: 1200, // Reduced for speed
      temperature: 0.6, // Lower for faster response
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          pages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pageNumber: { type: Type.INTEGER },
                text: { type: Type.STRING },
                imagePrompt: { type: Type.STRING },
              },
              required: ["pageNumber", "text", "imagePrompt"],
            },
          },
        },
        required: ["title", "pages"],
      },
    },
  });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Story generation timeout')), 20000)
  );

  const response = await Promise.race([generatePromise, timeoutPromise]);

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse JSON response from AI:", response.text);
    throw new Error("The AI returned a story in an unexpected format. Please try again.");
  }
};


export const generateStoryImage = async (prompt: string, baseImage: File): Promise<string> => {
  const imagePart = await fileToGenerativePart(baseImage);

  // Shorter, simpler prompt for faster generation
  const editInstruction = `Transform this into a simple colorful children's book illustration: "${prompt}"`;
  const textPart = { text: editInstruction };

  // Ultra-aggressive timeout for image generation
  const generatePromise = ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: imagePart.data,
            mimeType: imagePart.mimeType,
          },
        },
        textPart,
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
      maxTokens: 100, // Minimal tokens for speed
    },
  });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Image generation timeout')), 8000) // Very aggressive 8s timeout
  );

  const response = await Promise.race([generatePromise, timeoutPromise]);

  // More robust response validation and extraction
  const candidate = response.candidates?.[0];
  if (!candidate?.content?.parts) {
    console.error(
      "Image generation/editing failed, AI response has an unexpected structure:",
      JSON.stringify(response, null, 2)
    );
    throw new Error("The AI returned an invalid response. Please try again.");
  }

  const generatedImagePart = candidate.content.parts.find(
    (part) => part.inlineData
  );

  if (generatedImagePart?.inlineData) {
    const base64ImageBytes: string = generatedImagePart.inlineData.data;
    const mimeType = generatedImagePart.inlineData.mimeType;
    return `data:${mimeType};base64,${base64ImageBytes}`;
  }

  // If no image is found, log the full response for debugging.
  console.error(
    "Image generation/editing failed, AI response did not contain an image:",
    JSON.stringify(response, null, 2)
  );
  throw new Error("The AI failed to generate an image for this page. Please try again.");
};