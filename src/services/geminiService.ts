import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { StoryPage, CharacterImage } from '../types';
import { generateCharacterDescriptionPrompt, splitStoryIntoPagesPrompt } from '../prompts';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (file: File) => {
  return new Promise<{ mimeType: string; data: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('File could not be read as a data URL.'));
      }
      const [header, data] = reader.result.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] ?? file.type;
      resolve({ mimeType, data });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const generateCharacterDescription = async (images: CharacterImage[]): Promise<string> => {
  const prompt = generateCharacterDescriptionPrompt;

  const contentParts: any[] = [{ text: prompt }];

  for (const image of images) {
    const imagePart = await fileToGenerativePart(image.photo);
    contentParts.push({ inlineData: { mimeType: imagePart.mimeType, data: imagePart.data } });
    if (image.description) {
      contentParts.push({ text: `User description for the image above: "${image.description}"` });
    }
  }

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: contentParts },
  });

  return response.text.trim();
};

export const splitStoryIntoPages = async (storyText: string, characterDescription: string): Promise<{ title: string; pages: StoryPage[] }> => {
  const prompt = splitStoryIntoPagesPrompt(storyText, characterDescription);

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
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

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse JSON response from AI:", response.text);
    throw new Error("The AI returned a story in an unexpected format. Please try again.");
  }
};


export const generateStoryImage = async (prompt: string, baseImage: File): Promise<string> => {
  const imagePart = await fileToGenerativePart(baseImage);

  // Create a more explicit instruction for the image editing model
  const editInstruction = `Using the provided image as a base for the main character, transform it into a whimsical and colorful digital painting that illustrates the following scene for a children's storybook: "${prompt}"`;
  const textPart = { text: editInstruction };

  const response = await ai.models.generateContent({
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
    },
  });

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